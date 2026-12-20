// Engine principal de Super Marina World: A Chegada do Bruno
(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Ajuste exato de escala 16:9 (impede qualquer distorção ao girar o celular ou entrar em tela cheia!)
  function fitCanvasAspect() {
    const frame = document.getElementById('crtFrame');
    const viewport = frame?.parentElement;
    if (!frame || !viewport) return;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    if (vw <= 0 || vh <= 0) return;

    const targetRatio = 16 / 9;
    let fw = vw;
    let fh = vw / targetRatio;
    if (fh > vh) {
      fh = vh;
      fw = vh * targetRatio;
    }
    frame.style.width = `${Math.floor(fw)}px`;
    frame.style.height = `${Math.floor(fh)}px`;
  }

  window.addEventListener('resize', fitCanvasAspect);
  window.addEventListener('orientationchange', () => setTimeout(fitCanvasAspect, 120));
  document.addEventListener('fullscreenchange', () => setTimeout(fitCanvasAspect, 120));
  if (typeof ResizeObserver !== 'undefined') {
    const vp = document.getElementById('crtFrame')?.parentElement;
    if (vp) new ResizeObserver(fitCanvasAspect).observe(vp);
  }
  requestAnimationFrame(fitCanvasAspect);

  // Offscreen buffer para o efeito de tela ondulada (Nuvem de Enjoo)
  const fxCanvas = document.createElement('canvas');
  fxCanvas.width = canvas.width;
  fxCanvas.height = canvas.height;
  const fxCtx = fxCanvas.getContext('2d');
  fxCtx.imageSmoothingEnabled = false;

  const W = canvas.width;  // 512
  const H = canvas.height; // 288
  const TILE = window.GameLevels.TILE; // 16
  const FIXED_DT = 1 / 60;

  const Audio = window.GameAudio;
  const Sprites = window.GameSprites;
  const Levels = window.GameLevels;

  // === INPUT (Teclado + Touch + Mouse no Canvas) ===
  const keys = { left: false, right: false, jump: false };
  let jumpJustPressed = false;
  let confirmJustPressed = false;

  function setJumpPressed(down) {
    if (down && !keys.jump) {
      jumpJustPressed = true;
      confirmJustPressed = true;
    }
    keys.jump = down;
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      e.preventDefault();
    }
    Audio.init();

    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = true;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      setJumpPressed(true);
    }
    if (code === 'Enter') {
      confirmJustPressed = true;
    }
    if (code === 'KeyP' || code === 'Escape') {
      togglePause();
    }
    if (code === 'KeyM') {
      toggleMuteUI();
    }
    if (code === 'KeyF') {
      toggleFullscreen();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      setJumpPressed(false);
    }
  });

  // Controles Touch
  function bindTouchButton(id, onState) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      Audio.init();
      el.classList.add('pressed');
      onState(true);
    };
    const release = (e) => {
      e.preventDefault();
      el.classList.remove('pressed');
      onState(false);
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  bindTouchButton('touch-left', (v) => (keys.left = v));
  bindTouchButton('touch-right', (v) => (keys.right = v));
  bindTouchButton('touch-jump', (v) => setJumpPressed(v));

  // Botões da barra superior
  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnTouchToggle = document.getElementById('btn-touch-toggle');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const touchControlsEl = document.getElementById('touch-controls');

  function toggleMuteUI() {
    Audio.init();
    const muted = Audio.toggleMute();
    if (btnMute) {
      btnMute.textContent = muted ? '🔇 MUDO' : '🔊 SOM';
      btnMute.classList.toggle('active', muted);
    }
  }

  function togglePause() {
    if (game.state === 'PLAYING') {
      game.state = 'PAUSED';
      if (btnPause) btnPause.classList.add('active');
    } else if (game.state === 'PAUSED') {
      game.state = 'PLAYING';
      if (btnPause) btnPause.classList.remove('active');
    }
  }

  function toggleFullscreen() {
    const el = document.getElementById('app');
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  btnMute?.addEventListener('click', toggleMuteUI);
  btnPause?.addEventListener('click', togglePause);
  btnFullscreen?.addEventListener('click', toggleFullscreen);
  btnTouchToggle?.addEventListener('click', () => {
    const isCoarse = window.matchMedia('(pointer: coarse), (max-width: 820px)').matches;
    if (isCoarse) {
      touchControlsEl.classList.toggle('hidden-force');
    } else {
      touchControlsEl.classList.toggle('visible');
    }
    btnTouchToggle.classList.toggle('active');
  });

  // Botões clicáveis no Canvas (Tela Inicial / Tela Final / Pausa)
  let uiButtons = [];
  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    Audio.init();
    const pt = getCanvasCoords(e.clientX, e.clientY);
    for (const btn of uiButtons) {
      if (pt.x >= btn.x && pt.x <= btn.x + btn.w && pt.y >= btn.y && pt.y <= btn.y + btn.h) {
        btn.onClick();
        return;
      }
    }
    if (game.state === 'ULTRASOUND' && game.ultrasoundTimer > 0.45) {
      closeUltrasound();
    } else if (game.state === 'DELIVERY_ROOM') {
      if (game.deliveryPhase === 'PUSHING' || (game.deliveryPhase === 'INTRO' && game.stateTimer > 1.2)) {
        triggerDeliveryPush();
      } else if (game.deliveryPhase === 'BORN' && game.deliveryBornTimer > 5.0) {
        enterHospitalRoomVictory();
      }
    } else if (game.state === 'STAGE_INTRO' && game.stateTimer > 0.35) {
      Audio.playSelect();
      game.state = 'PLAYING';
    } else if (game.state === 'PAUSED') {
      togglePause();
    }
  });

  // === ESTADO GLOBAL DO JOGO ===
  const game = {
    state: 'TITLE', // 'TITLE' | 'STAGE_INTRO' | 'PLAYING' | 'ULTRASOUND' | 'STAGE_CLEAR' | 'DELIVERY_ROOM' | 'VICTORY' | 'PAUSED'
    time: 0,
    stateTimer: 0,
    deliveryPhase: 'INTRO', // 'INTRO' | 'PUSHING' | 'BORN'
    deliveryPushPower: 0,
    deliveryBornTimer: 0,
    deliveryFlashTimer: 0,
    stageIndex: 0,
    level: null,
    cameraX: 0,
    shakeTimer: 0,
    shakeMag: 0,

    // Progresso da gravidez
    weeksFloat: 4.0,
    lastBellyStage: 0,
    itemsCollected: 0,
    ultrasoundsDone: 0,
    maxHearts: 5,
    hearts: 5,

    // Checkpoint atual
    checkpoint: { x: 40, y: 192 },

    // Pop-up de Ultrassom
    activeUltrasound: null,
    ultrasoundTimer: 0,

    // Efeitos visuais
    particles: [],
    floatingTexts: [],
    fireworks: [],
    fireworkCooldown: 0,

    // Jogadora Marina
    player: {
      x: 40,
      y: 192,
      w: 12,
      h: 20,
      vx: 0,
      vy: 0,
      dir: 'R',
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      animTimer: 0,
      invulnTimer: 0,
      nauseaTimer: 0,
      nauseaCooldown: 0,
      vomitTimer: 0,
      sleepyTimer: 0,
      sleepLayTimer: 0,
      sleepCooldown: 0,
      backPainTimer: 0,
      starTimer: 0,
      happyTimer: 0,
      speechTimer: 0,
      speechText: ''
    }
  };

  function getBellyStage(weeks) {
    if (weeks < 9) return 0;   // Início
    if (weeks < 14) return 1;  // 1º Trimestre
    if (weeks < 28) return 2;  // 2º Trimestre
    return 3;                  // 3º Trimestre
  }

  function getTrimester(weeks) {
    if (weeks < 14) return 1;
    if (weeks < 28) return 2;
    return 3;
  }

  // === SISTEMA DE PARTÍCULAS E TEXTOS FLUTUANTES ===
  function spawnParticles(x, y, count, colors, speed = 70, gravity = 180, life = 0.6) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = speed * (0.45 + Math.random() * 0.75);
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        color: colors[i % colors.length],
        size: Math.random() < 0.5 ? 2 : 3,
        gravity,
        life: life * (0.7 + Math.random() * 0.5),
        maxLife: life
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#ffe66d') {
    game.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.25,
      maxLife: 1.25
    });
  }

  function triggerShake(duration = 0.22, mag = 3) {
    game.shakeTimer = Math.max(game.shakeTimer, duration);
    game.shakeMag = Math.max(game.shakeMag, mag);
  }

  // === CARREGAMENTO DE FASE E TRANSIÇÕES ===
  function startNewGame(startStageIndex = 0) {
    Audio.init();
    Audio.playStart();
    game.itemsCollected = 0;
    game.ultrasoundsDone = 0;
    game.hearts = game.maxHearts;
    const initialWeeks = startStageIndex === 0 ? 4 : startStageIndex === 1 ? 14 : 28;
    game.weeksFloat = initialWeeks;
    game.lastBellyStage = getBellyStage(initialWeeks);
    loadStage(startStageIndex);
  }

  function loadStage(index) {
    game.stageIndex = index;
    game.level = Levels.createStage(index);
    game.particles = [];
    game.floatingTexts = [];
    game.fireworks = [];

    // Garante progresso mínimo de semanas coerente com a fase
    if (game.weeksFloat < game.level.minWeeks) {
      game.weeksFloat = game.level.minWeeks;
      game.lastBellyStage = getBellyStage(game.weeksFloat);
    }

    game.checkpoint = { x: game.level.spawn.x, y: game.level.spawn.y };
    resetPlayerToCheckpoint(false, null);
    game.cameraX = 0;
    game.state = 'STAGE_INTRO';
    game.stateTimer = 0;
    Audio.init();
    Audio.playMusic(game.level.music);
  }

  function resetPlayerToCheckpoint(restoreHearts = true, customMsg = null) {
    const p = game.player;
    p.x = game.checkpoint.x;
    p.y = game.checkpoint.y;
    p.vx = 0;
    p.vy = 0;
    p.dir = 'R';
    p.onGround = false;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
    p.invulnTimer = 1.8;
    p.nauseaTimer = 0;
    p.nauseaCooldown = 0;
    p.vomitTimer = 0;
    p.sleepyTimer = 0;
    p.sleepLayTimer = 0;
    p.sleepCooldown = 0;
    p.backPainTimer = 0;
    p.starTimer = 0;
    p.happyTimer = 0;
    p.speechTimer = 0;
    p.speechText = '';
    if (restoreHearts) {
      game.hearts = game.maxHearts;
    }
    if (customMsg) {
      spawnFloatingText(p.x + 6, p.y - 12, customMsg, '#ff6b81');
      Audio.playMusic(game.level.music);
    }
  }

  function addWeeks(amount) {
    const cap = game.level ? game.level.targetWeeks : 40;
    const prevWhole = Math.floor(game.weeksFloat);
    game.weeksFloat = Math.min(cap, game.weeksFloat + amount);
    const newWhole = Math.floor(game.weeksFloat);
    const newStage = getBellyStage(game.weeksFloat);

    if (newStage > game.lastBellyStage) {
      game.lastBellyStage = newStage;
      Audio.playWeekGrow();
      spawnParticles(game.player.x + 6, game.player.y + 10, 14, ['#ff6b81', '#ffe66d', '#ffffff', '#ff9ebb'], 80, 90, 0.9);
      spawnFloatingText(game.player.x + 6, game.player.y - 18, 'A BARRIGA CRESCEU! 💕', '#ff9ebb');
    } else if (newWhole > prevWhole) {
      spawnFloatingText(game.player.x + 6, game.player.y - 10, `${newWhole} SEMANAS!`, '#ffe66d');
    }
  }

  function triggerDeliveryPush() {
    if (game.state !== 'DELIVERY_ROOM' || game.deliveryPhase === 'BORN') return;
    game.deliveryPhase = 'PUSHING';
    game.deliveryPushPower = Math.min(100, game.deliveryPushPower + 10.5);
    game.deliveryFlashTimer = 0.14;
    Audio.playPushEffort(game.deliveryPushPower);
    triggerShake(0.08, 1.5);
    spawnParticles(206, 126, 4, ['#ffe66d', '#48dbfb', '#ff9ebb', '#ffffff'], 55, 60, 0.35);

    if (game.deliveryPushPower >= 100) {
      game.deliveryPushPower = 100;
      game.deliveryPhase = 'BORN';
      game.deliveryBornTimer = 0;
      Audio.playBabyCry();
      triggerShake(0.25, 3);
      spawnParticles(280, 120, 26, ['#ffe66d', '#ff6b81', '#48dbfb', '#ffffff', '#7bed9f'], 110, 60, 1.1);
      setTimeout(() => {
        if (game.state === 'DELIVERY_ROOM') Audio.playStageClear();
      }, 780);
    }
  }

  function enterHospitalRoomVictory() {
    if (game.state === 'VICTORY') return;
    game.state = 'VICTORY';
    game.stateTimer = 0;
    game.fireworks = [];
    game.fireworkCooldown = 0.2;
    Audio.stopMusic();
    Audio.playVictoryFanfare();
    setTimeout(() => {
      if (game.state === 'VICTORY') Audio.playDogBark();
    }, 850);
    setTimeout(() => {
      if (game.state === 'VICTORY') Audio.playMusic('victory');
    }, 1300);
  }

  function closeUltrasound() {
    game.activeUltrasound = null;
    game.state = 'PLAYING';
    game.player.happyTimer = 0.6;
    Audio.playMusic(game.player.starTimer > 0 ? 'star' : game.level.music);
  }

  // === COLISÃO COM TILES ===
  function tileAt(col, row) {
    const L = game.level;
    if (col < 0 || col >= L.COLS) return 1; // parede invisível nas bordas da fase
    if (row < 0) return 0;
    if (row >= L.ROWS) return 0;
    return L.grid[row][col];
  }

  function isSolid(t) {
    return t === 1 || t === 2 || t === 3 || t === 5;
  }

  function hitQBlock(col, row) {
    const key = `${col},${row}`;
    const qb = game.level.qblocks[key];
    if (!qb || qb.used) {
      Audio.playBump();
      return;
    }
    qb.used = true;
    qb.bumpOffset = -5;
    Audio.playBump();

    // Soltar o item acima do bloco ?
    const ix = col * TILE;
    const iy = (row - 1) * TILE - 2;
    if (qb.content === 'coin') {
      Audio.playCoin();
      game.itemsCollected++;
      addWeeks(0.45);
      spawnParticles(ix + 8, iy + 8, 8, ['#ffd32a', '#fff7b2', '#ffffff'], 60, 140, 0.5);
      spawnFloatingText(ix + 8, iy, '+1 MOEDA', '#ffe66d');
    } else {
      // Spawna o power-up ou item coletável sobre o bloco!
      Audio.playWeekGrow();
      game.level.collectibles.push({
        x: ix,
        y: iy,
        baseY: iy,
        type: qb.content,
        collected: false,
        phase: 0,
        popVelY: -95
      });
    }
  }

  function aabbOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // === ATUALIZAÇÃO (FIXED 60 FPS) ===
  function update(dt) {
    game.time += dt;
    game.stateTimer += dt;

    if (game.shakeTimer > 0) {
      game.shakeTimer = Math.max(0, game.shakeTimer - dt);
    }

    if (game.state === 'TITLE') {
      if (confirmJustPressed) {
        startNewGame(0);
      }
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'STAGE_INTRO') {
      // Aguarda o jogador apertar ESPAÇO (ou Enter / clique / toque) para começar a fase!
      if (confirmJustPressed && game.stateTimer >= 0.35) {
        Audio.playSelect();
        game.state = 'PLAYING';
      }
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'PAUSED') {
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'ULTRASOUND') {
      game.ultrasoundTimer += dt;
      // Aguarda o jogador apertar ESPAÇO (ou Enter / clique / toque) para dar tempo de ler!
      if (confirmJustPressed && game.ultrasoundTimer >= 0.45) {
        closeUltrasound();
      }
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'STAGE_CLEAR') {
      updateParticlesAndTexts(dt);
      game.player.happyTimer = 1;
      if (game.stateTimer >= 2.3) {
        loadStage(game.stageIndex + 1);
      }
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'DELIVERY_ROOM') {
      updateParticlesAndTexts(dt);
      if (game.deliveryFlashTimer > 0) {
        game.deliveryFlashTimer = Math.max(0, game.deliveryFlashTimer - dt);
      }

      if (game.deliveryPhase === 'INTRO') {
        if (game.stateTimer >= 3.0) {
          game.deliveryPhase = 'PUSHING';
        } else if (jumpJustPressed && game.stateTimer >= 1.2) {
          triggerDeliveryPush();
        }
      } else if (game.deliveryPhase === 'PUSHING') {
        // Barra cai suavemente se não apertar rápido!
        game.deliveryPushPower = Math.max(0, game.deliveryPushPower - 17 * dt);
        if (jumpJustPressed) {
          triggerDeliveryPush();
        }
      } else if (game.deliveryPhase === 'BORN') {
        game.deliveryBornTimer += dt;
        if (game.deliveryBornTimer >= 8.4 || (confirmJustPressed && game.deliveryBornTimer >= 5.0)) {
          enterHospitalRoomVictory();
        }
      }

      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    if (game.state === 'VICTORY') {
      updateVictoryFireworks(dt);
      updateParticlesAndTexts(dt);
      if (confirmJustPressed && game.stateTimer > 2.2) {
        startNewGame(0);
      }
      jumpJustPressed = false;
      confirmJustPressed = false;
      return;
    }

    // === GAMEPLAY PRINCIPAL ('PLAYING') ===
    updatePlayer(dt);
    updateWorldEntities(dt);
    updateParticlesAndTexts(dt);
    updateCamera(dt);

    jumpJustPressed = false;
    confirmJustPressed = false;
  }

  function updatePlayer(dt) {
    const p = game.player;
    const L = game.level;
    const belly = getBellyStage(game.weeksFloat);

    // Temporizadores de status
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.nauseaTimer > 0) p.nauseaTimer = Math.max(0, p.nauseaTimer - dt);
    if (p.nauseaCooldown > 0) p.nauseaCooldown = Math.max(0, p.nauseaCooldown - dt);
    if (p.vomitTimer > 0) p.vomitTimer = Math.max(0, p.vomitTimer - dt);
    if (p.sleepyTimer > 0) p.sleepyTimer = Math.max(0, p.sleepyTimer - dt);
    if (p.sleepLayTimer > 0) p.sleepLayTimer = Math.max(0, p.sleepLayTimer - dt);
    if (p.sleepCooldown > 0) p.sleepCooldown = Math.max(0, p.sleepCooldown - dt);
    if (p.happyTimer > 0) p.happyTimer = Math.max(0, p.happyTimer - dt);
    if (p.speechTimer > 0) p.speechTimer = Math.max(0, p.speechTimer - dt);

    if (p.starTimer > 0) {
      p.starTimer -= dt;
      // Rastro de estrelinhas durante o Desejo de Grávida!
      if (Math.random() < 0.45) {
        game.particles.push({
          x: p.x + Math.random() * p.w,
          y: p.y + Math.random() * p.h,
          vx: (Math.random() - 0.5) * 35,
          vy: -20 - Math.random() * 25,
          color: ['#ffe66d', '#48dbfb', '#ff6b81', '#55efc4'][Math.floor(Math.random() * 4)],
          size: 2,
          gravity: 30,
          life: 0.35,
          maxLife: 0.35
        });
      }
      if (p.starTimer <= 0) {
        p.starTimer = 0;
        Audio.playMusic(L.music);
      }
    }

    // Jato animado de vômito enquanto Marina está vomitando!
    if (p.vomitTimer > 0) {
      const mouthX = p.dir === 'R' ? p.x + p.w + 2 : p.x - 2;
      const mouthY = p.y + 8;
      const dirSign = p.dir === 'R' ? 1 : -1;
      for (let i = 0; i < 2; i++) {
        game.particles.push({
          x: mouthX,
          y: mouthY + (Math.random() - 0.5) * 2,
          vx: dirSign * (45 + Math.random() * 55),
          vy: -12 + Math.random() * 35,
          color: ['#7bed9f', '#2ed573', '#c8ff66', '#a3cb38'][Math.floor(Math.random() * 4)],
          size: Math.random() < 0.5 ? 2 : 3,
          gravity: 260,
          life: 0.38 + Math.random() * 0.2,
          maxLife: 0.55
        });
      }
    }

    // Partículas sutis de status negativos
    if (p.nauseaTimer > 0 && p.vomitTimer <= 0 && Math.random() < 0.18) {
      game.particles.push({
        x: p.x + 2 + Math.random() * 8,
        y: p.y,
        vx: (Math.random() - 0.5) * 18,
        vy: -24,
        color: '#7bed9f',
        size: 2,
        gravity: -10,
        life: 0.45,
        maxLife: 0.45
      });
    }

    if (p.sleepLayTimer > 0 && Math.random() < 0.14) {
      game.particles.push({
        x: p.x + 6 + (Math.random() - 0.5) * 8,
        y: p.y + 4,
        vx: (Math.random() - 0.5) * 12,
        vy: -22,
        color: '#dcd6ff',
        size: 2,
        gravity: -8,
        life: 0.65,
        maxLife: 0.65
      });
    }

    // Estados que pausam o movimento: dormindo deitada (3s), vomitando (1.45s) ou dor na lombar!
    if (p.sleepLayTimer > 0) {
      p.vx *= 0.72;
      p.jumpBuffer = 0;
    } else if (p.vomitTimer > 0) {
      p.vx *= 0.75;
      p.jumpBuffer = 0;
    } else if (p.backPainTimer > 0) {
      p.backPainTimer = Math.max(0, p.backPainTimer - dt);
      p.vx *= 0.8;
    } else {
      // Parâmetros de física (SNES-like — pulo mais alto e confortável!)
      const isThirdTrim = belly === 3 || L.trimester === 3;
      let maxSpeed = 132;
      let accel = 780;
      let friction = 820;

      if (p.starTimer > 0) {
        maxSpeed = 168;
        accel = 980;
      } else if (p.nauseaTimer > 0) {
        maxSpeed = 78;
        accel = 540;
      } else if (isThirdTrim) {
        maxSpeed = 122;
      }

      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (moveDir !== 0) {
        p.dir = moveDir > 0 ? 'R' : 'L';
        p.vx += moveDir * accel * dt;
        if (Math.abs(p.vx) > maxSpeed) {
          p.vx = Math.sign(p.vx) * maxSpeed;
        }
      } else {
        const drop = friction * dt;
        if (Math.abs(p.vx) <= drop) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * drop;
      }

      // Coyote time & Jump buffer
      if (p.onGround) p.coyoteTimer = 0.12;
      else p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);

      if (jumpJustPressed) p.jumpBuffer = 0.13;
      else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

      // Executar Pulo (mais alto para alcançar qualquer plataforma com folga!)
      if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
        let jumpVel = -348;
        if (p.starTimer > 0) {
          jumpVel = -368; // Desejo de Grávida dá pulo turbinado!
        } else if (p.sleepyTimer > 0) {
          jumpVel = -290;
        } else if (isThirdTrim) {
          jumpVel = -326; // 3º Trimestre: levemente mais pesado, mas alcança tudo!
        }
        p.vy = jumpVel;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        Audio.playJump(isThirdTrim && p.starTimer <= 0);
        spawnParticles(p.x + p.w / 2, p.y + p.h, 4, ['#ffffff', '#e8e8e8'], 35, 80, 0.25);
      }

      // Pulo variável estilo Super Mario World (soltar botão corta subida)
      if (!keys.jump && p.vy < -130) {
        p.vy *= 0.65;
      }
    }

    // Gravidade suavizada para arcos de pulo mais altos e gostosos
    const isThirdTrim = belly === 3 || L.trimester === 3;
    const gravity = p.starTimer > 0 ? 680 : isThirdTrim ? 730 : 700;
    p.vy = Math.min(390, p.vy + gravity * dt);

    // === RESOLUÇÃO DE COLISÃO EIXO X ===
    p.x += p.vx * dt;
    if (p.x < 2) {
      p.x = 2;
      p.vx = 0;
    }
    const topRow = Math.floor((p.y + 1) / TILE);
    const botRow = Math.floor((p.y + p.h - 1) / TILE);
    if (p.vx > 0) {
      const rightCol = Math.floor((p.x + p.w) / TILE);
      for (let r = topRow; r <= botRow; r++) {
        if (isSolid(tileAt(rightCol, r))) {
          p.x = rightCol * TILE - p.w - 0.01;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const leftCol = Math.floor(p.x / TILE);
      for (let r = topRow; r <= botRow; r++) {
        if (isSolid(tileAt(leftCol, r))) {
          p.x = (leftCol + 1) * TILE + 0.01;
          p.vx = 0;
          break;
        }
      }
    }

    // === RESOLUÇÃO DE COLISÃO EIXO Y ===
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    const leftCol = Math.floor((p.x + 1) / TILE);
    const rightCol = Math.floor((p.x + p.w - 1) / TILE);

    if (p.vy >= 0) {
      const footRow = Math.floor((p.y + p.h) / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        const t = tileAt(c, footRow);
        const tileTop = footRow * TILE;
        if (isSolid(t)) {
          p.y = tileTop - p.h;
          p.vy = 0;
          p.onGround = true;
          break;
        } else if (t === 4 && prevBottom <= tileTop + 4) {
          // Plataforma one-way estilo SMW!
          p.y = tileTop - p.h;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }
    } else if (p.vy < 0) {
      const headRow = Math.floor(p.y / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        const t = tileAt(c, headRow);
        if (isSolid(t)) {
          p.y = (headRow + 1) * TILE + 0.01;
          p.vy = 18;
          if (t === 5) {
            hitQBlock(c, headRow);
          } else {
            Audio.playBump();
          }
          break;
        }
      }
    }

    // Animação de caminhada
    if (p.onGround && Math.abs(p.vx) > 8) {
      p.animTimer += dt * (Math.abs(p.vx) / 14);
    } else {
      p.animTimer = 0;
    }

    // Caiu em buraco -> perde 1 vida (coração) e volta ao último checkpoint!
    if (p.y > H + 28) {
      Audio.playBackPain();
      triggerShake(0.24, 3);
      game.hearts = Math.max(0, game.hearts - 1);
      if (game.hearts <= 0) {
        resetPlayerToCheckpoint(true, 'Sem corações! Voltando ao checkpoint 💕');
      } else {
        resetPlayerToCheckpoint(false, 'OPS! -1 ♥');
      }
    }
  }

  function updateWorldEntities(dt) {
    const L = game.level;
    const p = game.player;
    const pBox = { x: p.x, y: p.y, w: p.w, h: p.h };

    // Animação de bump dos blocos ?
    for (const key in L.qblocks) {
      const qb = L.qblocks[key];
      if (qb.bumpOffset < 0) {
        qb.bumpOffset = Math.min(0, qb.bumpOffset + 45 * dt);
      }
    }

    // 1) Itens coletáveis
    for (const it of L.collectibles) {
      if (it.collected) continue;
      it.phase += dt * 4;
      if (it.popVelY !== undefined) {
        it.y += it.popVelY * dt;
        it.popVelY += 320 * dt;
        if (it.y >= it.baseY) {
          it.y = it.baseY;
          delete it.popVelY;
        }
      } else {
        it.y = it.baseY + Math.sin(it.phase) * 2.5;
      }

      if (aabbOverlap(pBox, { x: it.x + 2, y: it.y + 2, w: 12, h: 12 })) {
        it.collected = true;
        if (it.type === 'coin' || it.type === 'pacifier' || it.type === 'bottle') {
          Audio.playCoin();
          game.itemsCollected++;
          const gain = it.type === 'coin' ? 0.35 : 0.55;
          addWeeks(gain);
          spawnParticles(it.x + 8, it.y + 8, 7, ['#ffd32a', '#fff7b2', '#4bcffa'], 55, 110, 0.45);
        } else if (it.type === 'icecream' || it.type === 'pizza') {
          // Desejo de Grávida -> Estrela / Invencibilidade!
          Audio.playPowerup();
          Audio.playMusic('star');
          p.starTimer = 7.2;
          p.nauseaTimer = 0;
          p.vomitTimer = 0;
          p.sleepyTimer = 0;
          p.sleepLayTimer = 0;
          p.backPainTimer = 0;
          p.speechTimer = 0;
          p.happyTimer = 0.8;
          game.itemsCollected++;
          addWeeks(0.5);
          const label = it.type === 'icecream' ? 'DESEJO: SORVETE! ★' : 'DESEJO: PIZZA! ★';
          spawnFloatingText(p.x + 6, p.y - 16, label, '#ffe66d');
          spawnParticles(it.x + 8, it.y + 8, 16, ['#ffe66d', '#ff6b81', '#48dbfb', '#55efc4'], 95, 70, 0.75);
        } else if (it.type === 'massage') {
          // Item Massagem -> restaura conforto e remove dores/debuffs!
          Audio.playDaniloHeal();
          game.hearts = Math.min(game.maxHearts, game.hearts + 2);
          p.nauseaTimer = 0;
          p.vomitTimer = 0;
          p.sleepyTimer = 0;
          p.sleepLayTimer = 0;
          p.backPainTimer = 0;
          p.speechTimer = 0;
          p.happyTimer = 0.7;
          spawnFloatingText(p.x + 6, p.y - 14, 'MASSAGEM! +CONFORTO ❤️', '#ff9ebb');
          spawnParticles(it.x + 8, it.y + 8, 12, ['#ff4d6d', '#ff9ebb', '#ffffff'], 75, 50, 0.65);
        }
      }
    }

    // 2) Obstáculos / Inimigos (Nuvens de Enjoo, Dor na Lombar, Bocejos/Sono)
    for (const en of L.enemies) {
      if (en.defeated) continue;
      en.phase += dt * 3.5;
      en.x += en.vx * dt;
      if (en.x < en.minX) {
        en.x = en.minX;
        en.vx = Math.abs(en.speed);
      } else if (en.x > en.maxX) {
        en.x = en.maxX;
        en.vx = -Math.abs(en.speed);
      }
      en.y = en.startY + Math.sin(en.phase) * 4.5;

      const enBox = { x: en.x + 3, y: en.y + 3, w: 13, h: 12 };
      if (aabbOverlap(pBox, enBox)) {
        if (p.starTimer > 0) {
          // Invencibilidade do Desejo elimina o obstáculo com estilo!
          en.defeated = true;
          Audio.playCoin();
          spawnParticles(en.x + 10, en.y + 8, 14, ['#ffe66d', '#ffffff', '#ff6b81', '#48dbfb'], 100, 120, 0.65);
          spawnFloatingText(en.x + 8, en.y - 4, 'XÔ DESCONFORTO! ★', '#ffe66d');
          continue;
        }

        if (en.type === 'nausea') {
          if (p.nauseaCooldown <= 0 && p.sleepLayTimer <= 0) {
            p.vomitTimer = 1.45;
            p.nauseaTimer = 3.0;
            p.nauseaCooldown = 3.6;
            p.vx = 0;
            p.speechText = 'Bleeegh! Que enjoo! 🤢';
            p.speechTimer = 1.6;
            Audio.playNausea();
            spawnParticles(en.x + 10, en.y + 8, 12, ['#7bed9f', '#2ed573', '#c8ff66'], 70, 90, 0.6);
          }
        } else if (en.type === 'sleepy') {
          if (p.sleepCooldown <= 0 && p.sleepLayTimer <= 0) {
            p.sleepLayTimer = 3.0;
            p.sleepCooldown = 5.0;
            p.vomitTimer = 0;
            p.vx = 0;
            p.speechText = 'Zzz... que soninho... 😴';
            p.speechTimer = 3.0;
            Audio.playSleepy();
            spawnParticles(en.x + 10, en.y + 8, 10, ['#a29bfe', '#ffeaa7', '#ffffff'], 55, 20, 0.65);
          }
        } else if (en.type === 'backpain') {
          if (p.invulnTimer <= 0) {
            game.hearts = Math.max(0, game.hearts - 1);
            p.backPainTimer = 0.85;
            p.invulnTimer = 2.2;
            p.vomitTimer = 0;
            p.sleepLayTimer = 0;
            p.vx = p.dir === 'R' ? -55 : 55;
            p.vy = -90;
            p.speechText = 'Ai! Tá doendo muito! Quero massagem!';
            p.speechTimer = 3.4;
            Audio.playBackPain();
            triggerShake(0.28, 3.5);
            spawnParticles(p.x + 6, p.y + 10, 12, ['#ff3b30', '#ffd32a', '#ffffff'], 85, 130, 0.55);

            if (game.hearts <= 0) {
              resetPlayerToCheckpoint(true, 'Respira fundo! Voltando ao checkpoint 💕');
            }
          }
        }
      }
    }

    // 3) Danilo (NPC de Apoio no mapa)
    for (const d of L.danilos) {
      if (d.talkTimer > 0) d.talkTimer = Math.max(0, d.talkTimer - dt);
      const dBox = { x: d.x - 6, y: d.y, w: 30, h: 24 };
      if (aabbOverlap(pBox, dBox)) {
        if (!d.used) {
          d.used = true;
          d.talkTimer = 4.0;
          game.hearts = game.maxHearts;
          p.nauseaTimer = 0;
          p.vomitTimer = 0;
          p.sleepyTimer = 0;
          p.sleepLayTimer = 0;
          p.backPainTimer = 0;
          p.speechTimer = 0;
          p.happyTimer = 0.9;
          Audio.playDaniloHeal();
          setTimeout(() => Audio.playDogBark(), 220);
          const tag = d.mode === 'massage' ? 'MASSAGEM DO DANILO! ❤️' : 'ÁGUA DO DANILO! 💙';
          spawnFloatingText(d.x + 10, d.y - 16, tag, '#74b9ff');
          spawnParticles(d.x + 10, d.y + 8, 16, ['#ff6b81', '#74b9ff', '#ffffff', '#ffe66d'], 85, 40, 0.85);
        } else if (d.talkTimer <= 0.1) {
          d.talkTimer = 2.0;
        }
      }
    }

    // 4) Exames de Ultrassom (Checkpoints com Danilo ao lado!)
    for (const us of L.ultrasounds) {
      if (us.activated) continue;
      const usBox = { x: us.x - 4, y: us.y, w: 40, h: 36 };
      if (aabbOverlap(pBox, usBox)) {
        us.activated = true;
        game.ultrasoundsDone++;
        game.checkpoint = { x: us.x, y: us.y + 12 };
        game.hearts = Math.min(game.maxHearts, game.hearts + 1);
        p.nauseaTimer = 0;
        p.sleepyTimer = 0;

        // Sincroniza semanas se estiver abaixo da semana do exame
        if (game.weeksFloat < us.weekLabel) {
          addWeeks(us.weekLabel - game.weeksFloat);
        }

        Audio.playUltrasound();
        spawnParticles(us.x + 16, us.y + 10, 18, ['#00f5d4', '#48dbfb', '#ff6b81', '#ffe66d'], 90, 55, 0.9);
        game.activeUltrasound = us;
        game.ultrasoundTimer = 0;
        game.state = 'ULTRASOUND';
        return;
      }
    }

    // 5) Chegada da Fase (Portal nas Fases 1 e 2, Maternidade na Fase 3!)
    if (L.goalType === 'arch') {
      const goalBox = { x: L.goalX + 8, y: L.goalY, w: 32, h: 64 };
      if (aabbOverlap(pBox, goalBox)) {
        Audio.playStageClear();
        p.vx = 0;
        p.happyTimer = 3;
        if (game.weeksFloat < L.targetWeeks) {
          game.weeksFloat = L.targetWeeks;
          game.lastBellyStage = getBellyStage(game.weeksFloat);
        }
        spawnParticles(L.goalX + 24, L.goalY + 20, 26, ['#ffd32a', '#ff6b81', '#48dbfb', '#7bed9f'], 110, 120, 1.1);
        game.state = 'STAGE_CLEAR';
        game.stateTimer = 0;
      }
    } else if (L.goalType === 'maternity') {
      // Porta dupla da Maternidade (x = goalX + 42..70)
      const doorBox = { x: L.goalX + 32, y: L.goalY + 50, w: 48, h: 48 };
      if (aabbOverlap(pBox, doorBox)) {
        game.weeksFloat = 40;
        game.lastBellyStage = 3;
        p.vx = 0;
        p.starTimer = 0;
        p.nauseaTimer = 0;
        p.vomitTimer = 0;
        p.sleepyTimer = 0;
        p.sleepLayTimer = 0;
        p.speechTimer = 0;
        Audio.stopMusic();
        Audio.playUltrasound();
        game.state = 'DELIVERY_ROOM';
        game.stateTimer = 0;
        game.deliveryPhase = 'INTRO';
        game.deliveryPushPower = 0;
        game.deliveryBornTimer = 0;
        game.deliveryFlashTimer = 0;
        game.particles = [];
      }
    }
  }

  function updateParticlesAndTexts(dt) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
      const ft = game.floatingTexts[i];
      ft.y -= 24 * dt;
      ft.life -= dt;
      if (ft.life <= 0) game.floatingTexts.splice(i, 1);
    }
  }

  function updateCamera(dt) {
    const p = game.player;
    const L = game.level;
    const lookAhead = p.dir === 'R' ? 42 : -28;
    const targetX = p.x - W * 0.38 + lookAhead;
    const clamped = Math.max(0, Math.min(L.widthPx - W, targetX));
    game.cameraX += (clamped - game.cameraX) * Math.min(1, dt * 7.5);
  }

  function updateVictoryFireworks(dt) {
    game.fireworkCooldown -= dt;
    if (game.fireworkCooldown <= 0) {
      game.fireworkCooldown = 0.48 + Math.random() * 0.45;
      // Explode no céu estrelado do janelão panorâmico do quarto do hospital!
      const fx = 86 + Math.random() * 340;
      const fy = 40 + Math.random() * 68;
      const palettes = [
        ['#ff6b81', '#ffe66d', '#ffffff'],
        ['#48dbfb', '#a8f0ff', '#ffffff'],
        ['#7bed9f', '#ffeaa7', '#ffffff'],
        ['#ff9ff3', '#ffd32a', '#ffffff']
      ];
      const pal = palettes[Math.floor(Math.random() * palettes.length)];
      Audio.playFirework();
      const count = 24;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count;
        const spd = 38 + Math.random() * 58;
        game.fireworks.push({
          x: fx,
          y: fy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: pal[i % pal.length],
          life: 0.85 + Math.random() * 0.45,
          maxLife: 1.25
        });
      }
    }

    for (let i = game.fireworks.length - 1; i >= 0; i--) {
      const fw = game.fireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vx *= 0.96;
      fw.vy = fw.vy * 0.96 + 38 * dt;
      fw.life -= dt;
      if (fw.life <= 0) game.fireworks.splice(i, 1);
    }
  }

  // === AUXILIARES DE DESENHO RETRÔ ===
  function drawPixelText(targetCtx, text, x, y, size = 10, color = '#ffffff', align = 'left', shadowColor = '#141024') {
    targetCtx.font = `bold ${size}px "Courier New", monospace`;
    targetCtx.textAlign = align;
    targetCtx.textBaseline = 'top';
    targetCtx.fillStyle = shadowColor;
    targetCtx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
    targetCtx.fillText(text, Math.round(x) + 2, Math.round(y) + 2);
    targetCtx.fillStyle = color;
    targetCtx.fillText(text, Math.round(x), Math.round(y));
  }

  function drawRetroBox(targetCtx, x, y, w, h, bg = '#1a1833', border = '#ffffff') {
    targetCtx.fillStyle = '#0a0814';
    targetCtx.fillRect(x - 2, y - 2, w + 4, h + 4);
    targetCtx.fillStyle = border;
    targetCtx.fillRect(x, y, w, h);
    targetCtx.fillStyle = bg;
    targetCtx.fillRect(x + 2, y + 2, w - 4, h - 4);
    // Detalhe cantos estilo SNES
    targetCtx.fillStyle = '#ffd32a';
    targetCtx.fillRect(x + 3, y + 3, 2, 2);
    targetCtx.fillRect(x + w - 5, y + 3, 2, 2);
    targetCtx.fillRect(x + 3, y + h - 5, 2, 2);
    targetCtx.fillRect(x + w - 5, y + h - 5, 2, 2);
  }

  // === CENÁRIOS PARALLAX 16-BIT: COSTA AMALFITANA & SALVADOR/BA ===
  function drawParallaxBackground(targetCtx, theme, camX, time) {
    // 1) Céu gradiente por fase
    const skyGrad = targetCtx.createLinearGradient(0, 0, 0, H);
    if (theme === 1) {
      // Fase 1: Costa Amalfitana, Itália (Céu Mediterrâneo ensolarado!)
      skyGrad.addColorStop(0, '#1e88e5');
      skyGrad.addColorStop(0.55, '#64c8ff');
      skyGrad.addColorStop(1, '#d6f5ff');
    } else if (theme === 2) {
      // Fase 2: Salvador/BA (Céu azul tropical da Bahia!)
      skyGrad.addColorStop(0, '#0077d4');
      skyGrad.addColorStop(0.58, '#4fc3ff');
      skyGrad.addColorStop(1, '#c9f2ff');
    } else {
      // Fase 3: Salvador/BA — Pôr do Sol no Farol da Barra!
      skyGrad.addColorStop(0, '#2c1e5c');
      skyGrad.addColorStop(0.32, '#8e3b6e');
      skyGrad.addColorStop(0.65, '#f06d4f');
      skyGrad.addColorStop(0.88, '#ffc048');
      skyGrad.addColorStop(1, '#ffeaa7');
    }
    targetCtx.fillStyle = skyGrad;
    targetCtx.fillRect(0, 0, W, H);

    // Sol / Estrelas
    if (theme === 1 || theme === 2) {
      const sx = 436 - ((camX * 0.025) % 90);
      targetCtx.fillStyle = 'rgba(255, 245, 160, 0.28)';
      targetCtx.fillRect(sx - 18, 22, 36, 36);
      targetCtx.fillStyle = '#ffe66d';
      targetCtx.fillRect(sx - 12, 28, 24, 24);
      targetCtx.fillStyle = '#fff9c4';
      targetCtx.fillRect(sx - 8, 32, 16, 16);
    } else {
      // Estrelinhas no alto do pôr do sol de Salvador
      for (let i = 0; i < 24; i++) {
        const sx = (i * 53 + 17) % W;
        const sy = 16 + (i * 29) % 66;
        if (Math.floor(time * 2 + i) % 3 !== 0) {
          targetCtx.fillStyle = '#fff7d6';
          targetCtx.fillRect(sx, sy, 2, 2);
        }
      }
      // Sol grande se pondo na Baía de Todos-os-Santos!
      const sunX = 340 - camX * 0.015;
      targetCtx.fillStyle = 'rgba(255, 210, 100, 0.26)';
      targetCtx.fillRect(sunX - 30, 134, 60, 60);
      targetCtx.fillStyle = '#ff9f43';
      targetCtx.fillRect(sunX - 22, 142, 44, 44);
      targetCtx.fillStyle = '#ffeaa7';
      targetCtx.fillRect(sunX - 15, 149, 30, 30);
    }

    // 2) Nuvens fofas em parallax (0.12x)
    const cloudOffset = -(camX * 0.12 + time * 5) % 190;
    for (let cx = cloudOffset - 190; cx < W + 190; cx += 190) {
      const drawCloud = (x, y, w) => {
        targetCtx.fillStyle = theme === 3 ? '#ffd0b3' : '#ffffff';
        targetCtx.fillRect(x, y + 6, w, 11);
        targetCtx.fillRect(x + 8, y, w - 16, 10);
        targetCtx.fillStyle = theme === 3 ? '#f09375' : '#d6f1ff';
        targetCtx.fillRect(x + 2, y + 14, w - 4, 3);
        if (theme === 1) {
          targetCtx.fillStyle = '#2d4a6b';
          targetCtx.fillRect(x + w / 2 - 4, y + 7, 2, 3);
          targetCtx.fillRect(x + w / 2 + 2, y + 7, 2, 3);
        }
      };
      drawCloud(Math.floor(cx + 18), 40, 48);
      drawCloud(Math.floor(cx + 110), 58, 36);
    }

    // 3) CENÁRIO ESPECÍFICO DE CADA FASE!
    if (theme === 1) {
      // ==========================================================
      // FASE 1: COSTA AMALFITANA, ITÁLIA (Positano / Amalfi) 🇮🇹🍋
      // ==========================================================
      // Mar Tirreno azul-turquesa cintilante ao fundo
      targetCtx.fillStyle = '#0984e3';
      targetCtx.fillRect(0, 186, W, 62);
      targetCtx.fillStyle = '#00a8cc';
      targetCtx.fillRect(0, 186, W, 16);
      // Ondinhas brancas animadas no mar mediterrâneo
      targetCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let wy = 192; wy < 236; wy += 10) {
        const wOff = Math.floor((time * 14 + wy * 3) % 44);
        for (let wx = -wOff; wx < W + 44; wx += 44) {
          targetCtx.fillRect(wx, wy, 12, 2);
        }
      }

      // Veleiros brancos deslizando no mar (0.16x)
      const boatOff = -(camX * 0.16 - time * 6) % 240;
      for (let bx = boatOff - 240; bx < W + 240; bx += 240) {
        const x = Math.floor(bx + 70);
        const y = 194 + Math.round(Math.sin(time * 3 + x) * 1);
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(x + 6, y - 12, 2, 12); // mastro
        targetCtx.fillRect(x + 8, y - 11, 7, 8);  // vela
        targetCtx.fillRect(x + 2, y - 8, 4, 5);   // vela menor
        targetCtx.fillStyle = '#d63031';
        targetCtx.fillRect(x + 1, y, 16, 4);      // casco
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(x + 2, y + 1, 14, 1);
      }

      // Falésias da Costa Amalfitana com casinhas coloridas empilhadas (Positano) em parallax (0.25x)!
      const cliffOff = -(camX * 0.25) % 260;
      for (let fx = cliffOff - 260; fx < W + 260; fx += 260) {
        const x = Math.floor(fx);
        // Montanha rochosa verde-bege descendo até o mar
        targetCtx.fillStyle = '#5c7c48';
        targetCtx.fillRect(x + 18, 92, 132, 98);
        targetCtx.fillRect(x + 36, 74, 92, 24);
        targetCtx.fillRect(x + 56, 62, 48, 16);
        targetCtx.fillStyle = '#7c9a5e';
        targetCtx.fillRect(x + 24, 98, 118, 86);
        // Pedras claras da falésia na base junto ao mar
        targetCtx.fillStyle = '#c9b394';
        targetCtx.fillRect(x + 12, 162, 148, 28);
        targetCtx.fillStyle = '#a89274';
        targetCtx.fillRect(x + 12, 178, 148, 12);

        // Casinhas italianas empilhadas nas encostas (terracota, amarelo, coral, creme)!
        const houses = [
          { dx: 54, dy: 82, w: 22, h: 18, c: '#ffbe76', r: '#d35400' },
          { dx: 78, dy: 86, w: 24, h: 20, c: '#ff7979', r: '#c0392b' },
          { dx: 36, dy: 102, w: 26, h: 20, c: '#fff3d6', r: '#e67e22' },
          { dx: 64, dy: 106, w: 28, h: 22, c: '#f6e58d', r: '#d35400' },
          { dx: 94, dy: 108, w: 26, h: 20, c: '#ff9f89', r: '#c0392b' },
          { dx: 24, dy: 126, w: 28, h: 22, c: '#fab1a0', r: '#d35400' },
          { dx: 56, dy: 130, w: 30, h: 24, c: '#ffffff', r: '#e67e22' },
          { dx: 90, dy: 128, w: 28, h: 24, c: '#ffeaa7', r: '#c0392b' },
          { dx: 120, dy: 134, w: 24, h: 20, c: '#ffbe76', r: '#d35400' },
          { dx: 34, dy: 148, w: 26, h: 20, c: '#ffe0b5', r: '#c0392b' },
          { dx: 104, dy: 150, w: 26, h: 20, c: '#ff8a80', r: '#d35400' }
        ];
        for (const h of houses) {
          targetCtx.fillStyle = '#42281c';
          targetCtx.fillRect(x + h.dx - 1, h.dy - 3, h.w + 2, h.h + 4);
          targetCtx.fillStyle = h.r; // telhado italiano
          targetCtx.fillRect(x + h.dx - 1, h.dy - 2, h.w + 2, 4);
          targetCtx.fillStyle = h.c; // fachada colorida
          targetCtx.fillRect(x + h.dx, h.dy + 2, h.w, h.h - 2);
          // Janelinhas
          targetCtx.fillStyle = '#3b2e2a';
          targetCtx.fillRect(x + h.dx + 4, h.dy + 6, 4, 6);
          targetCtx.fillRect(x + h.dx + h.w - 8, h.dy + 6, 4, 6);
        }

        // Cúpula icônica de majólica (amarela e verde) da Igreja de Positano!
        targetCtx.fillStyle = '#2d3436';
        targetCtx.fillRect(x + 65, 118, 16, 12);
        targetCtx.fillStyle = '#ffd32a';
        targetCtx.fillRect(x + 66, 120, 14, 10);
        targetCtx.fillStyle = '#2ecc71';
        targetCtx.fillRect(x + 68, 121, 10, 3);
        targetCtx.fillRect(x + 67, 126, 12, 2);
        targetCtx.fillStyle = '#ffe66d';
        targetCtx.fillRect(x + 72, 114, 2, 5); // cruz no topo
      }

      // Ciprestes italianos e Limoeiros Sicilianos em parallax intermediário (0.44x)!
      const treeOff = -(camX * 0.44) % 150;
      for (let tx = treeOff - 150; tx < W + 150; tx += 150) {
        const x = Math.floor(tx + 24);
        // Cipreste alto italiano (igual às fotos da viagem deles!)
        targetCtx.fillStyle = '#2d5a27';
        targetCtx.fillRect(x + 4, 152, 8, 90);
        targetCtx.fillRect(x + 2, 170, 12, 70);
        targetCtx.fillRect(x + 6, 140, 4, 14);
        targetCtx.fillStyle = '#407a36';
        targetCtx.fillRect(x + 4, 164, 4, 52);

        // Limoeiro carregado de limões amarelos da Costa Amalfitana!
        const lx = x + 68;
        targetCtx.fillStyle = '#784e2e';
        targetCtx.fillRect(lx + 11, 206, 6, 36);
        targetCtx.fillStyle = '#27ae60';
        targetCtx.fillRect(lx, 182, 28, 26);
        targetCtx.fillRect(lx + 4, 176, 20, 10);
        targetCtx.fillStyle = '#55efc4';
        targetCtx.fillRect(lx + 3, 184, 8, 6);
        // Limões sicilianos amarelos brilhantes!
        targetCtx.fillStyle = '#ffe66d';
        targetCtx.fillRect(lx + 5, 190, 4, 4);
        targetCtx.fillRect(lx + 16, 184, 4, 4);
        targetCtx.fillRect(lx + 20, 196, 4, 4);
        targetCtx.fillRect(lx + 10, 199, 4, 4);
      }
    } else if (theme === 2) {
      // ==========================================================
      // FASE 2: ROMA, ITÁLIA — Coliseu, Basílica de São Pedro & Fontana di Trevi! 🇮🇹🏛️
      // ==========================================================
      // Colinas suaves romanas ao horizonte (Sete Colinas de Roma!)
      targetCtx.fillStyle = '#8cc48e';
      targetCtx.fillRect(0, 198, W, 46);
      targetCtx.fillStyle = '#a8d5a2';
      for (let hx = -Math.floor((camX * 0.14) % 140) - 140; hx < W + 140; hx += 140) {
        targetCtx.fillRect(hx + 16, 186, 108, 16);
        targetCtx.fillRect(hx + 34, 178, 72, 10);
      }

      // Pontos turísticos icônicos de Roma em parallax (0.25x, ciclo de 340px)!
      const romaOff = -(camX * 0.25) % 340;
      for (let rx = romaOff - 340; rx < W + 340; rx += 340) {
        const x = Math.floor(rx);

        // 1) COLISEU DE ROMA (Colosseo) — pedra travertino, 3 andares de arcos + topo em ruína clássico!
        const cx = x + 16;
        // Base e corpo principal (lado esquerdo mais alto, lado direito quebrado em degrau clássico!)
        targetCtx.fillStyle = '#5c462e';
        targetCtx.fillRect(cx - 2, 134, 62, 108); // parte alta intacta (esquerda)
        targetCtx.fillRect(cx + 58, 154, 42, 88); // parte em ruína (direita)
        targetCtx.fillRect(cx + 98, 174, 18, 68); // extremo direito mais baixo
        // Pedra travertino dourada-bege
        targetCtx.fillStyle = '#ebd4a7';
        targetCtx.fillRect(cx, 136, 58, 104);
        targetCtx.fillRect(cx + 58, 156, 40, 84);
        targetCtx.fillRect(cx + 98, 176, 16, 64);
        // Sombra na curvatura direita do anfiteatro
        targetCtx.fillStyle = '#cbb082';
        targetCtx.fillRect(cx + 76, 156, 22, 84);
        targetCtx.fillRect(cx + 98, 176, 16, 64);
        // Cornijas horizontais separando os andares
        targetCtx.fillStyle = '#a88c5e';
        targetCtx.fillRect(cx, 154, 58, 3);
        targetCtx.fillRect(cx, 174, 98, 3);
        targetCtx.fillRect(cx, 194, 114, 3);
        targetCtx.fillRect(cx, 214, 114, 3);
        // 3 andares de arcos romanos escuros inconfundíveis!
        const drawArchRow = (startX, count, ay) => {
          for (let a = 0; a < count; a++) {
            const ax = startX + a * 12;
            targetCtx.fillStyle = '#473624';
            targetCtx.fillRect(ax + 1, ay, 6, 2);
            targetCtx.fillRect(ax, ay + 2, 8, 11);
            targetCtx.fillStyle = '#735a3e';
            targetCtx.fillRect(ax + 2, ay + 4, 4, 9);
          }
        };
        drawArchRow(cx + 5, 4, 159);  // 3º andar (só lado intacto)
        drawArchRow(cx + 5, 7, 179);  // 2º andar
        drawArchRow(cx + 5, 8, 199);  // 1º andar
        drawArchRow(cx + 5, 8, 219);  // térreo

        // 2) BASÍLICA DE SÃO PEDRO (Vaticano — Cúpula de Michelangelo + Fachada com Colunas!)
        const vx = x + 150;
        // Cúpula icônica (Cupolone) azul-acinzentada com nervuras brancas + lanterna dourada
        targetCtx.fillStyle = '#4b5c6b';
        targetCtx.fillRect(vx + 22, 108, 36, 26);
        targetCtx.fillRect(vx + 26, 98, 28, 12);
        targetCtx.fillRect(vx + 32, 92, 16, 8);
        targetCtx.fillStyle = '#6c8094';
        targetCtx.fillRect(vx + 24, 110, 32, 22);
        targetCtx.fillRect(vx + 28, 100, 24, 12);
        // Nervuras brancas da cúpula
        targetCtx.fillStyle = '#dfe6e9';
        targetCtx.fillRect(vx + 31, 98, 2, 30);
        targetCtx.fillRect(vx + 39, 94, 2, 34);
        targetCtx.fillRect(vx + 47, 98, 2, 30);
        // Lanterna e cruz dourada no topo!
        targetCtx.fillStyle = '#f5e6ca';
        targetCtx.fillRect(vx + 36, 82, 8, 10);
        targetCtx.fillStyle = '#ffd32a';
        targetCtx.fillRect(vx + 39, 74, 2, 9);
        targetCtx.fillRect(vx + 36, 77, 8, 2);
        // Tambor com janelinhas sob a cúpula
        targetCtx.fillStyle = '#f2e2c4';
        targetCtx.fillRect(vx + 20, 132, 40, 14);
        targetCtx.fillStyle = '#473624';
        for (let wx = 24; wx <= 52; wx += 8) {
          targetCtx.fillRect(vx + wx, 136, 4, 7);
        }
        // Fachada barroca principal + frontão triangular + colunas romanas
        targetCtx.fillStyle = '#5c462e';
        targetCtx.fillRect(vx - 1, 150, 82, 92);
        targetCtx.fillStyle = '#f5e6ca';
        targetCtx.fillRect(vx, 152, 80, 88);
        // Frontão triangular central
        targetCtx.fillStyle = '#e3cea8';
        targetCtx.fillRect(vx + 18, 144, 44, 10);
        targetCtx.fillRect(vx + 28, 139, 24, 6);
        // Colunas verticais clássicas
        for (let col = 4; col <= 72; col += 10) {
          targetCtx.fillStyle = '#ffffff';
          targetCtx.fillRect(vx + col, 158, 4, 72);
          targetCtx.fillStyle = '#c9b38c';
          targetCtx.fillRect(vx + col + 4, 158, 2, 72);
        }

        // 3) FONTANA DI TREVI (Palácio branco + arco central + água azul-turquesa cintilante!)
        const fx = x + 248;
        targetCtx.fillStyle = '#5c5852';
        targetCtx.fillRect(fx - 1, 158, 72, 84);
        targetCtx.fillStyle = '#f7f4ed';
        targetCtx.fillRect(fx, 160, 70, 80);
        // Arco triunfal central da Fontana di Trevi
        targetCtx.fillStyle = '#d8d2c5';
        targetCtx.fillRect(fx + 22, 168, 26, 36);
        targetCtx.fillStyle = '#74b9ff';
        targetCtx.fillRect(fx + 26, 174, 18, 28); // nicho azulado
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(fx + 32, 178, 6, 16);  // estátua de Netuno!
        // Nichos laterais
        targetCtx.fillStyle = '#cfc8ba';
        targetCtx.fillRect(fx + 6, 174, 10, 22);
        targetCtx.fillRect(fx + 54, 174, 10, 22);
        // Bacia com água azul-turquesa brilhante e jatos animados!
        targetCtx.fillStyle = '#00cec9';
        targetCtx.fillRect(fx + 2, 206, 66, 34);
        targetCtx.fillStyle = '#81ecec';
        const splash = Math.floor(time * 8) % 2;
        targetCtx.fillRect(fx + 10, 210 + splash, 14, 4);
        targetCtx.fillRect(fx + 28, 208 - splash, 16, 5);
        targetCtx.fillRect(fx + 46, 211 + splash, 14, 4);
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(fx + 31, 200, 3, 12); // cascata central
        targetCtx.fillRect(fx + 37, 202, 3, 10);
      }

      // Pinheiros Mansos Romanos (formato guarda-chuva clássico de Roma!) + Ciprestes em parallax (0.45x)!
      const pineOff = -(camX * 0.45) % 165;
      for (let px = pineOff - 165; px < W + 165; px += 165) {
        const x = Math.floor(px + 22);
        // Pinheiro guarda-chuva romano (Pinus pinea)
        targetCtx.fillStyle = '#784e2e';
        targetCtx.fillRect(x + 17, 178, 6, 64);
        targetCtx.fillRect(x + 12, 172, 6, 8);
        targetCtx.fillRect(x + 22, 172, 6, 8);
        targetCtx.fillStyle = '#246b3b';
        targetCtx.fillRect(x, 158, 40, 16);
        targetCtx.fillRect(x + 5, 150, 30, 10);
        targetCtx.fillStyle = '#389452';
        targetCtx.fillRect(x + 4, 154, 18, 6);
        targetCtx.fillRect(x + 14, 150, 14, 4);

        // Cipreste esguio romano + pequena coluna antiga em ruína!
        const cx = x + 86;
        targetCtx.fillStyle = '#2d5a27';
        targetCtx.fillRect(cx + 4, 166, 7, 76);
        targetCtx.fillRect(cx + 2, 182, 11, 60);
        targetCtx.fillRect(cx + 6, 154, 3, 14);
        // Mini coluna romana de mármore
        targetCtx.fillStyle = '#e8dec8';
        targetCtx.fillRect(cx + 24, 210, 8, 32);
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(cx + 22, 208, 12, 4);
      }
    } else {
      // ==========================================================
      // FASE 3: SALVADOR/BA AO PÔR DO SOL — Farol da Barra, Cristo & Forte de São Marcelo! 🌅🗼
      // ==========================================================
      // Mar da Barra com reflexo dourado do pôr do sol!
      targetCtx.fillStyle = '#2d2459';
      targetCtx.fillRect(0, 188, W, 56);
      targetCtx.fillStyle = '#5c3366';
      targetCtx.fillRect(0, 188, W, 16);
      // Reflexo dourado cintilante do sol na água
      const reflX = Math.floor(340 - camX * 0.015);
      for (let ry = 190; ry < 236; ry += 5) {
        const rw = Math.max(8, 36 - (ry - 190) * 0.4 + Math.sin(time * 6 + ry) * 6);
        targetCtx.fillStyle = ry < 208 ? '#ffeaa7' : '#ff9f43';
        targetCtx.fillRect(Math.floor(reflX - rw / 2), ry, Math.floor(rw), 2);
      }

      // Pontos turísticos da Orla de Salvador em parallax (0.24x, bloco de 320px)!
      const barraOff = -(camX * 0.24) % 320;
      for (let bx = barraOff - 320; bx < W + 320; bx += 320) {
        const x = Math.floor(bx);

        // 1) FAROL DA BARRA (Forte de Santo Antônio da Barra + Torre Listrada Preto & Branco + Feixe de Luz!)
        const fx = x + 36;
        // Pedras da Ponta do Padrão
        targetCtx.fillStyle = '#3d2638';
        targetCtx.fillRect(fx - 18, 174, 96, 22);
        // Fortaleza de Santo Antônio (muralha bege-dourada sob o pôr do sol)
        targetCtx.fillStyle = '#4a2b36';
        targetCtx.fillRect(fx - 8, 148, 76, 30);
        targetCtx.fillStyle = '#d9b99b';
        targetCtx.fillRect(fx - 6, 150, 72, 26);
        targetCtx.fillStyle = '#b38d6d';
        targetCtx.fillRect(fx + 44, 150, 22, 26);
        // Guaritas laterais do Forte
        targetCtx.fillStyle = '#f2dec9';
        targetCtx.fillRect(fx - 8, 140, 10, 12);
        targetCtx.fillRect(fx + 58, 140, 10, 12);
        // Torre icônica listrada PRETO E BRANCO do Farol da Barra!
        const tx = fx + 22;
        targetCtx.fillStyle = '#14121f';
        targetCtx.fillRect(tx - 1, 78, 18, 74);
        for (let band = 0; band < 7; band++) {
          targetCtx.fillStyle = band % 2 === 0 ? '#ffffff' : '#1e1c2b';
          targetCtx.fillRect(tx, 84 + band * 9, 16, 9);
        }
        // Lanterna no topo do farol + cúpula vermelha!
        targetCtx.fillStyle = '#ffe66d';
        targetCtx.fillRect(tx + 2, 74, 12, 10);
        targetCtx.fillStyle = '#d63031';
        targetCtx.fillRect(tx + 1, 68, 14, 6);
        targetCtx.fillRect(tx + 5, 64, 6, 4);
        // FEIXE DE LUZ GIRATÓRIO DO FAROL DA BARRA!
        const beamDir = Math.sin(time * 2.2);
        targetCtx.fillStyle = 'rgba(255, 240, 140, 0.24)';
        targetCtx.beginPath();
        targetCtx.moveTo(tx + 8, 79);
        targetCtx.lineTo(tx + 8 + beamDir * 115, 42);
        targetCtx.lineTo(tx + 8 + beamDir * 115, 96);
        targetCtx.closePath();
        targetCtx.fill();

        // 2) FORTE DE SÃO MARCELO (fortinho circular no meio do mar!)
        const smx = x + 152;
        targetCtx.fillStyle = '#5c3c4c';
        targetCtx.fillRect(smx, 180, 44, 14);
        targetCtx.fillStyle = '#c99b7d';
        targetCtx.fillRect(smx + 2, 182, 40, 10);
        targetCtx.fillStyle = '#f2dec9';
        targetCtx.fillRect(smx + 12, 174, 20, 8);

        // 3) MORRO DO CRISTO DA BARRA (silhueta com o Cristo de braços abertos!)
        const crx = x + 230;
        targetCtx.fillStyle = '#47284a';
        targetCtx.fillRect(crx, 152, 76, 44);
        targetCtx.fillRect(crx + 14, 138, 48, 18);
        // Pedestal + Estátua branca do Cristo da Barra!
        targetCtx.fillStyle = '#e8d6cb';
        targetCtx.fillRect(crx + 33, 122, 10, 16);
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(crx + 36, 104, 4, 18); // corpo
        targetCtx.fillRect(crx + 28, 108, 20, 3); // braços abertos!
      }

      // Coqueiros da Orla da Barra em silhueta contra o pôr do sol (0.42x)!
      const palmOff = -(camX * 0.42) % 170;
      for (let px = palmOff - 170; px < W + 170; px += 170) {
        const x = Math.floor(px + 34);
        targetCtx.fillStyle = '#2d1936';
        targetCtx.fillRect(x + 8, 202, 6, 40);
        targetCtx.fillRect(x + 10, 180, 5, 24);
        targetCtx.fillRect(x + 12, 162, 5, 20);
        targetCtx.fillRect(x - 6, 158, 22, 5);
        targetCtx.fillRect(x + 14, 156, 22, 5);
        targetCtx.fillRect(x + 2, 150, 24, 5);
        targetCtx.fillRect(x - 10, 163, 10, 4);
        targetCtx.fillRect(x + 28, 161, 10, 4);
      }
    }
  }

  function drawSMWHill(targetCtx, x, y, w, h, main, light, dark) {
    // Colina arredondada com topo em arco e manchas/olhinhos estilo Super Mario World!
    targetCtx.fillStyle = '#1d3625';
    targetCtx.fillRect(x + 8, y - 2, w - 16, h + 2);
    targetCtx.fillRect(x + 2, y + 6, w - 4, h - 6);
    targetCtx.fillRect(x, y + 16, w, h - 16);

    targetCtx.fillStyle = main;
    targetCtx.fillRect(x + 9, y, w - 18, h);
    targetCtx.fillRect(x + 4, y + 7, w - 8, h - 7);
    targetCtx.fillRect(x + 2, y + 16, w - 4, h - 16);

    targetCtx.fillStyle = light;
    targetCtx.fillRect(x + 12, y + 4, 12, h - 14);
    targetCtx.fillStyle = dark;
    targetCtx.fillRect(x + w - 14, y + 10, 8, h - 12);
    // Detalhes ovais SMW
    targetCtx.fillStyle = light;
    targetCtx.fillRect(x + Math.floor(w * 0.45), y + 18, 6, 12);
    targetCtx.fillRect(x + Math.floor(w * 0.65), y + 32, 6, 12);
  }

  // === RENDERIZAÇÃO DO MUNDO DE JOGO ===
  function renderWorld(targetCtx) {
    const L = game.level;
    const p = game.player;
    const camX = Math.floor(game.cameraX);

    const shakeX = game.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 2 * game.shakeMag) : 0;
    const shakeY = game.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 2 * game.shakeMag) : 0;

    targetCtx.save();
    targetCtx.translate(shakeX, shakeY);

    drawParallaxBackground(targetCtx, L.theme, camX, game.time);

    targetCtx.save();
    targetCtx.translate(-camX, 0);

    // 1) Decorações de fundo no plano do chão
    for (const d of L.decorations) {
      if (d.x < camX - 48 || d.x > camX + W + 48) continue;
      if (d.type === 'bush') {
        targetCtx.fillStyle = '#1b5e20';
        targetCtx.fillRect(d.x, d.y + 4, 28, 12);
        targetCtx.fillStyle = '#2ecc71';
        targetCtx.fillRect(d.x + 2, d.y + 5, 24, 10);
        targetCtx.fillRect(d.x + 6, d.y + 1, 16, 6);
        targetCtx.fillStyle = '#7bed9f';
        targetCtx.fillRect(d.x + 7, d.y + 3, 6, 3);
      } else if (d.type === 'flower') {
        targetCtx.fillStyle = '#2ecc71';
        targetCtx.fillRect(d.x + 6, d.y + 9, 2, 7);
        targetCtx.fillStyle = '#ff6b81';
        targetCtx.fillRect(d.x + 4, d.y + 5, 6, 5);
        targetCtx.fillStyle = '#ffe66d';
        targetCtx.fillRect(d.x + 6, d.y + 7, 2, 2);
      } else if (d.type === 'bench') {
        targetCtx.fillStyle = '#2f1e14';
        targetCtx.fillRect(d.x, d.y + 4, 28, 12);
        targetCtx.fillStyle = '#b5651d';
        targetCtx.fillRect(d.x + 1, d.y + 5, 26, 3);
        targetCtx.fillRect(d.x + 1, d.y + 10, 26, 3);
        targetCtx.fillStyle = '#4a4e69';
        targetCtx.fillRect(d.x + 3, d.y + 13, 3, 3);
        targetCtx.fillRect(d.x + 22, d.y + 13, 3, 3);
      } else if (d.type === 'lamp') {
        targetCtx.fillStyle = '#2d2942';
        targetCtx.fillRect(d.x + 6, d.y + 4, 4, 28);
        targetCtx.fillRect(d.x + 2, d.y + 2, 12, 4);
        // Halo dourado quente de fim de tarde
        targetCtx.fillStyle = 'rgba(255, 230, 109, 0.25)';
        targetCtx.fillRect(d.x - 4, d.y - 6, 24, 18);
        targetCtx.fillStyle = '#ffe66d';
        targetCtx.fillRect(d.x + 4, d.y - 2, 8, 5);
      }
    }

    // 2) Tiles visíveis
    const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
    const endCol = Math.min(L.COLS - 1, Math.ceil((camX + W) / TILE) + 1);
    const themeTiles = Sprites.tiles[L.theme];
    const qFrame = Math.floor(game.time * 6) % 4;

    for (let r = 0; r < L.ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const t = L.grid[r][c];
        if (t === 0) continue;
        const tx = c * TILE;
        const ty = r * TILE;
        if (t === 1) targetCtx.drawImage(themeTiles.groundTop, tx, ty);
        else if (t === 2) targetCtx.drawImage(themeTiles.groundFill, tx, ty);
        else if (t === 3) targetCtx.drawImage(themeTiles.brick, tx, ty);
        else if (t === 4) targetCtx.drawImage(themeTiles.platform, tx, ty);
        else if (t === 5) {
          const qb = L.qblocks[`${c},${r}`];
          const by = qb ? Math.round(qb.bumpOffset) : 0;
          const img = qb && qb.used ? Sprites.qblockUsed : Sprites.qblock[qFrame];
          targetCtx.drawImage(img, tx, ty + by);
        }
      }
    }

    // 3) Portal de fim de fase ou Prédio da MATERNIDADE
    if (L.goalType === 'arch') {
      targetCtx.drawImage(Sprites.goalArch, L.goalX, L.goalY);
      drawPixelText(targetCtx, 'PRÓXIMA', L.goalX + 24, L.goalY - 12, 8, '#ffe66d', 'center');
    } else if (L.goalType === 'maternity') {
      if (L.goalX < camX + W + 64) {
        targetCtx.drawImage(Sprites.maternity, L.goalX, L.goalY);
        drawPixelText(targetCtx, 'MATERNIDADE', L.goalX + 56, L.goalY + 25, 8, '#ffffff', 'center', '#102a4c');
        // Danilo esperando ansioso na porta da Maternidade + Luna ao lado!
        const wavePose = Math.floor(game.time * 4) % 2 === 0 ? 'wave' : 'idle';
        targetCtx.drawImage(Sprites.danilo[wavePose].L, L.goalX + 18, L.goalY + 72);
        Sprites.drawOrangeSpitz(targetCtx, L.goalX + 1, L.goalY + 81, game.time, 1);
        // Coraçãozinho + fala do Danilo só quando a Maternidade estiver visível na tela!
        if (L.goalX < camX + W - 16) {
          const bob = Math.round(Math.sin(game.time * 4) * 2);
          drawSpeechBubble(targetCtx, L.goalX + 26, L.goalY + 52 + bob, 'Vem, amor! O Bruno vai nascer! ❤️');
        }
      }
    }

    // 4) Checkpoints de Ultrassom (com Danilo ao lado!)
    const usFrame = Math.floor(game.time * 3) % 2;
    for (const us of L.ultrasounds) {
      if (us.x < camX - 64 || us.x > camX + W + 64) continue;
      targetCtx.drawImage(Sprites.ultrasound[usFrame], us.x, us.y);
      // Danilo e Luna acompanham nos exames de ultrassom!
      const dPose = us.activated ? 'wave' : Math.floor(game.time * 2) % 2 === 0 ? 'wave' : 'idle';
      targetCtx.drawImage(Sprites.danilo[dPose].L, us.x + 30, us.y + 10);
      Sprites.drawOrangeSpitz(targetCtx, us.x + 50, us.y + 19, game.time, 1);

      // Plaquinha acima do checkpoint
      const label = us.activated ? '✓ SALVO!' : 'ULTRASSOM';
      const col = us.activated ? '#7bed9f' : '#48dbfb';
      drawPixelText(targetCtx, label, us.x + 18, us.y - 11, 8, col, 'center');
    }

    // 5) Danilo (NPC de Apoio no mapa) + Luna (Spitz Alemão laranja) ao lado!
    for (const d of L.danilos) {
      if (d.x < camX - 64 || d.x > camX + W + 64) continue;
      const pose = d.used ? 'wave' : d.mode;
      targetCtx.drawImage(Sprites.danilo[pose].L, d.x, d.y);
      Sprites.drawOrangeSpitz(targetCtx, d.x + 20, d.y + 9, game.time, 1);
      // Coraçãozinho flutuando se ainda não interagiu
      if (!d.used) {
        const hy = d.y - 10 + Math.round(Math.sin(game.time * 5) * 2);
        targetCtx.drawImage(Sprites.heartFull, d.x + 4, hy);
      }
      if (d.talkTimer > 0) {
        drawSpeechBubble(targetCtx, d.x + 10, d.y - 16, d.message);
      }
    }

    // 6) Coletáveis
    const coinFrame = Math.floor(game.time * 8) % 4;
    for (const it of L.collectibles) {
      if (it.collected || it.x < camX - 24 || it.x > camX + W + 24) continue;
      let sprite = Sprites.coin[coinFrame];
      if (it.type === 'pacifier') sprite = Sprites.pacifier;
      else if (it.type === 'bottle') sprite = Sprites.bottle;
      else if (it.type === 'icecream') sprite = Sprites.icecream;
      else if (it.type === 'pizza') sprite = Sprites.pizza;
      else if (it.type === 'massage') sprite = Sprites.massage;
      targetCtx.drawImage(sprite, Math.round(it.x), Math.round(it.y));
    }

    // 7) Obstáculos / Inimigos
    const enFrame = Math.floor(game.time * 5) % 2;
    for (const en of L.enemies) {
      if (en.defeated || en.x < camX - 32 || en.x > camX + W + 32) continue;
      let sprite = Sprites.nausea[enFrame];
      if (en.type === 'backpain') sprite = Sprites.backpain[enFrame];
      else if (en.type === 'sleepy') sprite = Sprites.sleepy[enFrame];
      targetCtx.drawImage(sprite, Math.round(en.x), Math.round(en.y));
    }

    // 8) Marina (Protagonista com 4 estágios de barriga!)
    drawMarina(targetCtx);

    // 9) Partículas e textos flutuantes
    for (const pt of game.particles) {
      targetCtx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      targetCtx.fillStyle = pt.color;
      targetCtx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    targetCtx.globalAlpha = 1;

    for (const ft of game.floatingTexts) {
      targetCtx.globalAlpha = Math.min(1, ft.life * 1.4);
      drawPixelText(targetCtx, ft.text, ft.x, ft.y, 9, ft.color, 'center');
    }
    targetCtx.globalAlpha = 1;

    targetCtx.restore();
    targetCtx.restore();
  }

  function drawMarina(targetCtx) {
    const p = game.player;
    // Piscar durante i-frames (exceto no modo estrela)
    if (p.invulnTimer > 0 && p.starTimer <= 0 && Math.floor(game.time * 18) % 2 === 0) {
      return;
    }

    const stage = getBellyStage(game.weeksFloat);
    let pose = 'idle';
    if (p.sleepLayTimer > 0) pose = 'sleep';
    else if (p.vomitTimer > 0) pose = 'vomit';
    else if (p.backPainTimer > 0) pose = 'backpain';
    else if (p.happyTimer > 0) pose = 'happy';
    else if (!p.onGround) pose = p.vy < 0 ? 'jump' : 'fall';
    else if (Math.abs(p.vx) > 8) pose = Math.floor(p.animTimer) % 2 === 0 ? 'walk1' : 'walk2';

    let sprite;
    if (p.starTimer > 0) {
      const cIdx = Math.floor(game.time * 14) % 4;
      sprite = Sprites.marinaStar[cIdx][stage][pose][p.dir];
    } else {
      sprite = Sprites.marina[stage][pose][p.dir];
    }

    // Alinha o sprite 20x24 com a hitbox 12x20
    const drawX = Math.round(p.x - 4);
    const drawY = Math.round(p.y - 4);
    targetCtx.drawImage(sprite, drawX, drawY);

    // Ícone Zzz flutuando quando dormindo deitada
    if (p.sleepLayTimer > 0 || p.sleepyTimer > 0) {
      const zy = drawY + (p.sleepLayTimer > 0 ? 2 : -8) + Math.round(Math.sin(game.time * 5) * 2);
      drawPixelText(targetCtx, 'Zzz', drawX + 12, zy, 9, '#dcd6ff', 'center');
    }
    // Sinalzinho de dor quando com a mão nas costas
    if (p.backPainTimer > 0) {
      drawPixelText(targetCtx, '⚡', drawX + 10, drawY - 10, 9, '#ff3b30', 'center');
    }
    // Pop-up / Balão de fala da Marina (dor na lombar, vômito ou sono!)
    if (p.speechTimer > 0 && p.speechText) {
      const bubbleY = p.sleepLayTimer > 0 ? drawY - 4 : drawY - 12;
      const isPain = p.speechText.includes('massagem');
      drawSpeechBubble(targetCtx, p.x + p.w / 2, bubbleY, p.speechText, isPain);
    }
  }

  function drawSpeechBubble(targetCtx, cx, y, text, urgent = false) {
    targetCtx.font = 'bold 8px "Courier New", monospace';
    // Quebra em até 2 linhas se a fala for mais longa (ex: "Ai! Tá doendo muito! Quero massagem!")
    const maxChars = 24;
    const lines = [];
    if (text.length > maxChars) {
      const words = text.split(' ');
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > maxChars && cur) {
          lines.push(cur.trim());
          cur = w;
        } else {
          cur += ' ' + w;
        }
      }
      if (cur.trim()) lines.push(cur.trim());
    } else {
      lines.push(text);
    }

    let maxW = 0;
    for (const ln of lines) {
      maxW = Math.max(maxW, Math.ceil(targetCtx.measureText(ln).width));
    }
    const bw = maxW + 12;
    const bh = lines.length * 10 + 7;
    // Garante que o balão não corte nas bordas da câmera!
    const camMin = Math.floor(game.cameraX) + 6;
    const camMax = Math.floor(game.cameraX) + W - bw - 6;
    const bx = Math.max(camMin, Math.min(camMax, Math.round(cx - bw / 2)));
    const by = Math.max(34, Math.round(y - bh));

    const borderCol = urgent ? '#d63031' : '#141024';
    const fillCol = urgent ? '#fff3f3' : '#ffffff';
    targetCtx.fillStyle = borderCol;
    targetCtx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    targetCtx.fillStyle = fillCol;
    targetCtx.fillRect(bx, by, bw, bh);
    // Pontinha do balão apontando para o personagem
    const tipX = Math.max(bx + 6, Math.min(bx + bw - 10, Math.round(cx) - 2));
    targetCtx.fillStyle = borderCol;
    targetCtx.fillRect(tipX - 1, by + bh, 6, 4);
    targetCtx.fillStyle = fillCol;
    targetCtx.fillRect(tipX, by + bh, 4, 3);

    targetCtx.fillStyle = urgent ? '#991111' : '#1a1833';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'top';
    lines.forEach((ln, idx) => {
      targetCtx.fillText(ln, bx + bw / 2, by + 4 + idx * 10);
    });
  }

  // === HUD ESTILO SUPER MARIO WORLD ===
  function drawHUD() {
    const p = game.player;
    const weeks = Math.floor(game.weeksFloat);
    const trim = getTrimester(game.weeksFloat);

    // Faixa superior estilizada estilo SMW
    ctx.fillStyle = 'rgba(14, 12, 28, 0.72)';
    ctx.fillRect(0, 0, W, 30);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, 30, W, 1);

    // Esquerda: MARINA + Corações de Conforto
    drawPixelText(ctx, 'MARINA', 10, 4, 10, '#ff8fb1', 'left');
    for (let i = 0; i < game.maxHearts; i++) {
      const img = i < game.hearts ? Sprites.heartFull : Sprites.heartEmpty;
      ctx.drawImage(img, 10 + i * 14, 16);
    }

    // Status ativo (Desejo / Dormindo / Vomitando / Enjoo) ao lado dos corações
    if (p.starTimer > 0) {
      const col = Math.floor(game.time * 10) % 2 === 0 ? '#ffe66d' : '#55efc4';
      drawPixelText(ctx, `★ DESEJO ${Math.ceil(p.starTimer)}s`, 92, 16, 9, col, 'left');
    } else if (p.sleepLayTimer > 0) {
      drawPixelText(ctx, `DORMINDO ${Math.ceil(p.sleepLayTimer)}s`, 92, 16, 9, '#dcd6ff', 'left');
    } else if (p.vomitTimer > 0) {
      drawPixelText(ctx, `VOMITANDO!`, 92, 16, 9, '#7bed9f', 'left');
    } else if (p.nauseaTimer > 0) {
      drawPixelText(ctx, `ENJOO ${Math.ceil(p.nauseaTimer)}s`, 92, 16, 9, '#7bed9f', 'left');
    } else if (trim === 3) {
      drawPixelText(ctx, 'BARRIGÃO ♥', 92, 16, 8, '#ffd166', 'left');
    }

    // Centro: TRIMESTRE
    drawPixelText(ctx, 'TRIMESTRE', W / 2, 4, 9, '#48dbfb', 'center');
    drawPixelText(ctx, `${trim}º TRI`, W / 2, 16, 11, '#ffffff', 'center');

    // Direita: SEMANAS (4 -> 40) + Coletáveis
    const weekStr = String(weeks).padStart(2, '0');
    drawPixelText(ctx, 'SEMANAS', W - 12, 4, 9, '#ffe66d', 'right');
    drawPixelText(ctx, `${weekStr}/40`, W - 12, 15, 12, '#ffffff', 'right');

    // Mini contador de itens
    ctx.drawImage(Sprites.pacifier, W - 118, 8, 14, 14);
    drawPixelText(ctx, `×${String(game.itemsCollected).padStart(2, '0')}`, W - 102, 11, 10, '#fff7b2', 'left');
  }

  // === POP-UP DE ULTRASSOM ESTILO SNES ===
  function drawUltrasoundPopup() {
    const us = game.activeUltrasound;
    if (!us) return;

    ctx.fillStyle = 'rgba(8, 6, 18, 0.65)';
    ctx.fillRect(0, 0, W, H);

    const bw = 340;
    const bh = 166;
    const bx = Math.floor((W - bw) / 2);
    const by = Math.floor((H - bh) / 2);

    drawRetroBox(ctx, bx, by, bw, bh, '#161b33', '#48dbfb');

    // Título estilo SNES
    drawPixelText(ctx, us.title, W / 2, by + 10, 12, '#ffe66d', 'center');
    drawPixelText(ctx, '★ CHECKPOINT SALVO ★', W / 2, by + 25, 8, '#7bed9f', 'center');

    // Monitor do Ultrassom do Bruno (à esquerda)
    Sprites.drawBrunoUltrasound(ctx, bx + 16, by + 40, 118, 88, us.stageIcon, game.time);
    drawPixelText(ctx, 'ULTRASSOM DO BRUNO', bx + 75, by + 132, 7, '#48dbfb', 'center');

    // Lado direito: Marina + Danilo + Luna + Mensagem fofa da semana!
    ctx.drawImage(Sprites.marina[getBellyStage(game.weeksFloat)].happy.R, bx + 158, by + 44, 26, 31);
    ctx.drawImage(Sprites.danilo.wave.L, bx + 194, by + 44, 26, 31);
    Sprites.drawOrangeSpitz(ctx, bx + 224, by + 56, game.time, 1.25);
    ctx.drawImage(Sprites.heartFull, bx + 183, by + 36);

    // Quebra de linha simples para a mensagem
    const words = us.message.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > 22) {
        lines.push(current.trim());
        current = w;
      } else {
        current += ' ' + w;
      }
    }
    if (current.trim()) lines.push(current.trim());

    lines.forEach((line, idx) => {
      drawPixelText(ctx, line, bx + 236, by + 84 + idx * 13, 9, '#ffffff', 'center');
    });

    const blinkHint = Math.floor(game.time * 3) % 2 === 0;
    const hint =
      game.ultrasoundTimer >= 0.45
        ? '▶ APERTE [ESPAÇO] OU TOQUE PARA CONTINUAR'
        : 'Ouvindo o coraçãozinho... ♥';
    drawPixelText(ctx, hint, W / 2, by + bh - 16, 8, blinkHint ? '#ffe66d' : '#ffffff', 'center');
  }

  // === TELA INICIAL ESTILIZADA ===
  function drawTitleScreen() {
    uiButtons = [];
    drawParallaxBackground(ctx, 1, game.time * 24, game.time);

    // Chão clássico SMW no rodapé da tela inicial
    const tiles1 = Sprites.tiles[1];
    for (let c = 0; c < Math.ceil(W / TILE); c++) {
      ctx.drawImage(tiles1.groundTop, c * TILE, 15 * TILE);
      ctx.drawImage(tiles1.groundFill, c * TILE, 16 * TILE);
      ctx.drawImage(tiles1.groundFill, c * TILE, 17 * TILE);
    }

    // Marina, Danilo e Luna animados na tela inicial!
    const walkFrame = Math.floor(game.time * 4) % 2 === 0 ? 'walk1' : 'walk2';
    const previewStage = Math.floor(game.time * 0.6) % 4; // Mostra sutilmente a evolução!
    ctx.drawImage(Sprites.marina[previewStage][walkFrame].R, 68, 210, 30, 36);
    const dPose = Math.floor(game.time * 2) % 2 === 0 ? 'wave' : 'water';
    ctx.drawImage(Sprites.danilo[dPose].L, 404, 210, 30, 36);
    Sprites.drawOrangeSpitz(ctx, 438, 223, game.time, 1.5);

    // Itens decorativos flutuando
    const bob = Math.round(Math.sin(game.time * 4) * 3);
    ctx.drawImage(Sprites.pacifier, 42, 165 + bob);
    ctx.drawImage(Sprites.icecream, 108, 172 - bob);
    ctx.drawImage(Sprites.pizza, 386, 170 + bob);
    ctx.drawImage(Sprites.bottle, 454, 165 - bob);

    // Placa principal estilo Super Mario World!
    drawRetroBox(ctx, 64, 18, 384, 86, '#1f2347', '#ffd32a');

    // Letras coloridas estilo SMW
    const titleLetters = [
      ['S', '#ff5c8a'], ['U', '#48dbfb'], ['P', '#ffe66d'], ['E', '#7bed9f'], ['R', '#ff9ff3'],
      [' ', '#fff'],
      ['M', '#ff6b6b'], ['A', '#ffe66d'], ['R', '#48dbfb'], ['I', '#7bed9f'], ['N', '#ff9ff3'], ['A', '#ffe66d'],
      [' ', '#fff'],
      ['W', '#48dbfb'], ['O', '#ff6b6b'], ['R', '#7bed9f'], ['L', '#ffe66d'], ['D', '#ff9ff3']
    ];
    const startX = W / 2 - (titleLetters.length * 14) / 2 + 4;
    titleLetters.forEach(([ch, col], idx) => {
      const ly = 32 + Math.round(Math.sin(game.time * 4 + idx * 0.45) * 2.5);
      drawPixelText(ctx, ch, startX + idx * 14, ly, 20, col, 'left', '#0b0817');
    });

    drawPixelText(ctx, 'A CHEGADA DO BRUNO', W / 2, 64, 13, '#ffffff', 'center');
    drawPixelText(ctx, 'Com Marina, Danilo, Luna e o bebê Bruno ♥', W / 2, 83, 9, '#ffccd5', 'center');

    // Botão START principal
    const startBtn = { x: W / 2 - 74, y: 120, w: 148, h: 34 };
    const pulse = Math.floor(game.time * 3) % 2 === 0;
    drawRetroBox(ctx, startBtn.x, startBtn.y, startBtn.w, startBtn.h, pulse ? '#ff4d6d' : '#e83e5d', '#ffffff');
    drawPixelText(ctx, '▶  START', W / 2, startBtn.y + 10, 14, '#ffffff', 'center');
    uiButtons.push({ ...startBtn, onClick: () => startNewGame(0) });

    // Seletor rápido das 3 fases (contínuas ou selecionáveis!)
    drawPixelText(ctx, 'OU ESCOLHA O TRIMESTRE:', W / 2, 165, 8, '#fff7b2', 'center');
    const labels = ['1º TRI', '2º TRI', '3º TRI'];
    labels.forEach((lbl, i) => {
      const bx = W / 2 - 114 + i * 80;
      const by = 180;
      const bw = 68;
      const bh = 24;
      drawRetroBox(ctx, bx, by, bw, bh, '#2b3161', '#74b9ff');
      drawPixelText(ctx, lbl, bx + bw / 2, by + 7, 10, '#ffffff', 'center');
      uiButtons.push({ x: bx, y: by, w: bw, h: bh, onClick: () => startNewGame(i) });
    });

    // Dica rápida no rodapé
    drawPixelText(ctx, 'Pegue chupetas, mamadeiras e desejos • Faça os ultrassons!', W / 2, 258, 9, '#ffffff', 'center');
    drawPixelText(ctx, 'Pressione ESPAÇO ou clique em START', W / 2, 272, 8, '#ffeaa7', 'center');
  }

  // === CARTÃO DE INTRODUÇÃO DE FASE / TRANSIÇÃO ===
  function drawStageIntro() {
    const L = game.level;
    ctx.fillStyle = '#121024';
    ctx.fillRect(0, 0, W, H);

    drawRetroBox(ctx, 50, 60, 412, 168, '#1e2145', '#ffe66d');
    drawPixelText(ctx, L.name, W / 2, 76, 14, '#ffe66d', 'center');
    drawPixelText(ctx, L.subtitle, W / 2, 98, 9, '#a8e6ff', 'center');

    // Mostra Marina no estágio atual da barriga + Danilo e Luna!
    const stage = getBellyStage(game.weeksFloat);
    ctx.drawImage(Sprites.marina[stage].happy.R, W / 2 - 48, 118, 30, 36);
    ctx.drawImage(Sprites.danilo.wave.L, W / 2 + 6, 118, 30, 36);
    Sprites.drawOrangeSpitz(ctx, W / 2 + 40, 131, game.time, 1.5);
    ctx.drawImage(Sprites.heartFull, W / 2 - 12, 122);

    const tip =
      L.index === 0
        ? 'Dica: Evite nuvens verdes de enjoo e nuvens de sono!'
        : L.index === 1
        ? 'Dica: Pegue Sorvete ou Pizza para invencibilidade!'
        : 'Dica: No 3º Tri o pulo é mais pesado — use os Desejos!';
    drawPixelText(ctx, tip, W / 2, 168, 8, '#ffccd5', 'center');

    const blink = Math.floor(game.time * 3) % 2 === 0;
    drawPixelText(
      ctx,
      '▶ APERTE [ESPAÇO] OU TOQUE PARA COMEÇAR',
      W / 2,
      194,
      9,
      blink ? '#ffe66d' : '#ffffff',
      'center'
    );
  }

  // === CENA 1 DA CUTSCENE FINAL: SALA DE PARTO INTERATIVA (BARRA DE FORÇA + EQUIPE MÉDICA) ===
  function drawDeliveryRoomCutscene() {
    uiButtons = [];
    const born = game.deliveryPhase === 'BORN';
    const shakeX = game.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 2 * game.shakeMag) : 0;
    const shakeY = game.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 2 * game.shakeMag) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    Sprites.drawDeliveryRoomScene(ctx, W, H, game.stateTimer, born, game.deliveryBornTimer, game.deliveryPushPower);

    // Partículas de energia / celebração na sala de parto
    for (const pt of game.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Faixa superior estilo cutscene clássica SNES
    ctx.fillStyle = 'rgba(14, 18, 36, 0.8)';
    ctx.fillRect(0, 0, W, 20);
    drawPixelText(ctx, 'SALA DE PARTO • MATERNIDADE (40 SEMANAS)', W / 2, 5, 9, '#ffe66d', 'center');

    // === BARRA DE FORÇA INTERATIVA ESTILO SNES (na lateral esquerda, sem cobrir a equipe!) ===
    if (game.deliveryPhase === 'PUSHING' || (born && game.deliveryBornTimer < 1.6)) {
      const bx = 14;
      const by = 48;
      const bw = 28;
      const bh = 144;
      const pct = Math.min(100, Math.max(0, game.deliveryPushPower));

      // Banner pulsante no topo pedindo para apertar ESPAÇO rápido!
      if (game.deliveryPhase === 'PUSHING') {
        const blink = Math.floor(game.time * 8) % 2 === 0;
        drawRetroBox(ctx, W / 2 - 122, 24, 244, 22, blink ? '#d63031' : '#e84118', '#ffe66d');
        drawPixelText(ctx, '⚡ APERTE [ESPAÇO] RÁPIDO! ⚡', W / 2, 30, 10, '#ffffff', 'center');
      }

      // Título "FORÇA" acima da barra
      drawPixelText(ctx, 'FORÇA', bx + bw / 2, by - 13, 9, '#ffe66d', 'center');

      // Moldura da Barra Vertical
      const flashBorder = game.deliveryFlashTimer > 0 || born ? '#ffe66d' : '#ffffff';
      drawRetroBox(ctx, bx, by, bw, bh, '#101226', flashBorder);

      // Preenchimento subindo de baixo para cima!
      const innerH = bh - 8;
      const fillH = Math.round((pct / 100) * innerH);
      const fillY = by + 4 + (innerH - fillH);

      let barCol = '#48dbfb';
      let barHi = '#a8f0ff';
      if (pct >= 100) {
        barCol = '#2ecc71';
        barHi = '#7bed9f';
      } else if (pct >= 72) {
        barCol = '#ff4d6d';
        barHi = '#ff9ebb';
      } else if (pct >= 36) {
        barCol = '#ffd32a';
        barHi = '#fff7b2';
      }

      if (fillH > 0) {
        ctx.fillStyle = barCol;
        ctx.fillRect(bx + 4, fillY, bw - 8, fillH);
        ctx.fillStyle = barHi;
        ctx.fillRect(bx + 5, fillY, 5, fillH);
      }

      // Segmentos horizontais estilo barra SNES
      ctx.fillStyle = 'rgba(16, 18, 38, 0.45)';
      for (let sy = by + 12; sy < by + bh - 4; sy += 10) {
        ctx.fillRect(bx + 4, sy, bw - 8, 2);
      }

      // Porcentagem embaixo da barra
      const pctText = born ? '100%!' : `${Math.floor(pct)}%`;
      drawPixelText(ctx, pctText, bx + bw / 2, by + bh + 4, 8, '#ffffff', 'center');
    }

    // Caixa de diálogo narrativa estilo Super Mario World na parte inferior!
    drawRetroBox(ctx, 28, 212, W - 56, 66, 'rgba(18, 20, 44, 0.94)', '#74b9ff');

    let speaker = 'DRA. RAFAELA (OBSTETRA)';
    let speakerCol = '#55efc4';
    let line1 = 'Sala de parto pronta! Respira fundo, Marina!';
    let line2 = 'Eu sou a Dra. Rafa — vamos fazer um parto lindo!';

    if (game.deliveryPhase === 'PUSHING') {
      if (game.deliveryPushPower < 35) {
        speaker = 'DANILO';
        speakerCol = '#74b9ff';
        line1 = 'Força, amor! Aperte ESPAÇO bem rápido!';
        line2 = 'Tô segurando sua mão — encha a barra de força!';
      } else if (game.deliveryPushPower < 75) {
        speaker = 'DRA. RAFA (RAFAELA)';
        speakerCol = '#ff9ebb';
        line1 = 'Isso, Marina! Continua apertando ESPAÇO!';
        line2 = 'Já estou vendo a cabecinha do Bruninho!';
      } else {
        speaker = 'DRA. RAFA & EQUIPE';
        speakerCol = '#ffe66d';
        line1 = 'QUASE LÁ! SÓ MAIS UM POUQUINHO DE FORÇA!!';
        line2 = 'Continua apertando ESPAÇO até chegar no topo!';
      }
    } else if (game.deliveryPhase === 'BORN') {
      if (game.deliveryBornTimer < 4.2) {
        speaker = '★ NASCEU O BRUNINHO! ★';
        speakerCol = '#ffe66d';
        line1 = '"Buááá! Buááá!" — O bebê nasceu forte e saudável!';
        line2 = 'Parabéns, Marina e Danilo! Que momento mágico!';
      } else {
        speaker = 'MARINA & DANILO';
        speakerCol = '#ff9ebb';
        line1 = 'Oi, filho! Bem-vindo ao mundo, nosso Bruninho! ♥';
        line2 = 'Vamos pro quarto comemorar com a Luna...';
      }
    }

    drawPixelText(ctx, speaker, 44, 221, 10, speakerCol, 'left');
    drawPixelText(ctx, line1, 44, 237, 9, '#ffffff', 'left');
    drawPixelText(ctx, line2, 44, 251, 9, '#dff6ff', 'left');

    if (born && game.deliveryBornTimer >= 5.0) {
      drawPixelText(ctx, '▶ ESPAÇO', W - 40, 261, 8, '#ffeaa7', 'right');
    }

    // Fade-in no início e fade-out suave para o Quarto do Hospital!
    if (game.stateTimer < 0.5) {
      ctx.fillStyle = `rgba(255, 255, 255, ${1 - game.stateTimer / 0.5})`;
      ctx.fillRect(0, 0, W, H);
    } else if (born && game.deliveryBornTimer > 7.7) {
      const a = Math.min(1, (game.deliveryBornTimer - 7.7) / 0.7);
      ctx.fillStyle = `rgba(255, 252, 240, ${a})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // === CENA 2 DA CUTSCENE FINAL: QUARTO DO HOSPITAL + FAMÍLIA + SPITZ LARANJA + FOGOS! ===
  function drawVictoryScreen() {
    uiButtons = [];

    // Quarto aconchegante do hospital com fogos de artifício no janelão, Marina, Danilo, Bruno e a Spitz laranja!
    Sprites.drawHospitalRoomScene(ctx, W, H, game.time, game.fireworks);

    // Banner de Final Feliz estilo Super Mario World no topo!
    const pulseColor = Math.floor(game.time * 4) % 2 === 0 ? '#ffe66d' : '#ff9ebb';
    ctx.fillStyle = 'rgba(15, 14, 38, 0.72)';
    ctx.fillRect(88, 4, 336, 22);
    drawPixelText(ctx, '★  BEM-VINDO, BRUNINHO!  ★', W / 2, 7, 15, pulseColor, 'center');

    // Placa inferior discreta (sem tampar a cama nem a cachorrinha Luna!)
    drawRetroBox(ctx, 20, 224, W - 40, 56, 'rgba(20, 18, 46, 0.92)', '#ffe66d');
    drawPixelText(ctx, 'FINAL FELIZ ♥ Marina, Danilo, Bruno & Luna!', 34, 233, 10, '#ffeaa7', 'left');
    drawPixelText(
      ctx,
      `40 Semanas  •  Itens: ${game.itemsCollected}  •  Ultrassons: ${game.ultrasoundsDone}/6`,
      34,
      250,
      9,
      '#dff6ff',
      'left'
    );
    drawPixelText(ctx, 'Uma nova aventura em família começou!', 34, 264, 8, '#ffccd5', 'left');

    // Botão Jogar Novamente à direita na faixa inferior
    const replayBtn = { x: W - 166, y: 236, w: 136, h: 32 };
    drawRetroBox(ctx, replayBtn.x, replayBtn.y, replayBtn.w, replayBtn.h, '#2ecc71', '#ffffff');
    drawPixelText(ctx, '↺ JOGAR DE NOVO', replayBtn.x + replayBtn.w / 2, replayBtn.y + 11, 10, '#ffffff', 'center', '#144d2b');
    uiButtons.push({ ...replayBtn, onClick: () => startNewGame(0) });

    // Fade-in suave vindo da Sala de Parto!
    if (game.stateTimer < 0.5) {
      ctx.fillStyle = `rgba(255, 252, 240, ${1 - game.stateTimer / 0.5})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // === RENDERIZAÇÃO GERAL ===
  function render() {
    ctx.clearRect(0, 0, W, H);

    if (game.state === 'TITLE') {
      drawTitleScreen();
      return;
    }

    if (game.state === 'STAGE_INTRO') {
      drawStageIntro();
      return;
    }

    if (game.state === 'DELIVERY_ROOM') {
      drawDeliveryRoomCutscene();
      return;
    }

    if (game.state === 'VICTORY') {
      drawVictoryScreen();
      return;
    }

    // Mundo de jogo (com efeito ondulado quando afetada por Nuvem de Enjoo!)
    if (game.player.nauseaTimer > 0 && game.state === 'PLAYING') {
      renderWorld(fxCtx);
      // Copia fatias horizontais onduladas (efeito SNES Mode/HDMA wave!)
      const amp = Math.min(3.2, game.player.nauseaTimer * 1.4);
      for (let y = 0; y < H; y += 2) {
        const dx = Math.round(Math.sin(y * 0.09 + game.time * 10) * amp);
        ctx.drawImage(fxCanvas, 0, y, W, 2, dx, y, W, 2);
      }
      // Leve tint esverdeado de enjoo
      ctx.fillStyle = 'rgba(80, 230, 120, 0.12)';
      ctx.fillRect(0, 0, W, H);
    } else {
      renderWorld(ctx);
    }

    drawHUD();

    if (game.state === 'ULTRASOUND') {
      drawUltrasoundPopup();
    } else if (game.state === 'STAGE_CLEAR') {
      drawRetroBox(ctx, W / 2 - 135, H / 2 - 36, 270, 72, '#1c2042', '#7bed9f');
      drawPixelText(ctx, 'TRIMESTRE CONCLUÍDO! ★', W / 2, H / 2 - 22, 13, '#ffe66d', 'center');
      drawPixelText(ctx, 'Preparando a próxima fase...', W / 2, H / 2 + 4, 9, '#ffffff', 'center');
    } else if (game.state === 'PAUSED') {
      ctx.fillStyle = 'rgba(10, 8, 22, 0.6)';
      ctx.fillRect(0, 0, W, H);
      drawRetroBox(ctx, W / 2 - 90, H / 2 - 32, 180, 64, '#1b1d3d', '#ffffff');
      drawPixelText(ctx, 'PAUSADO', W / 2, H / 2 - 18, 14, '#ffe66d', 'center');
      drawPixelText(ctx, 'P ou clique para voltar', W / 2, H / 2 + 6, 9, '#ffffff', 'center');
    }
  }

  // === LOOP PRINCIPAL 60 FPS ESTÁVEL ===
  let lastTs = performance.now();
  let accumulator = 0;

  function loop(ts) {
    const rawDt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    accumulator += rawDt;

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render();
    requestAnimationFrame(loop);
  }

  // Expor para debug opcional (se necessário) e iniciar loop
  window.SuperMarinaGame = { game, startNewGame, loadStage };
  requestAnimationFrame(loop);
})();
