// Definição das 3 Fases de Super Marina World: A Chegada do Bruno
(function () {
  const TILE = 16;
  const ROWS = 18; // 288px de altura

  function createEmptyLevel(config) {
    const cols = config.cols;
    // Grid de tiles: 0=vazio, 1=chão topo, 2=chão preenchimento, 3=tijolo, 4=plataforma one-way, 5=bloco ?
    const grid = Array.from({ length: ROWS }, () => Array(cols).fill(0));
    const qblocks = {}; // key "x,y" -> { content: 'coin'|'pacifier'|'bottle'|'icecream'|'pizza'|'massage', used: false, bumpY: 0 }
    const collectibles = [];
    const enemies = [];
    const danilos = [];
    const ultrasounds = [];
    const decorations = [];

    const api = {
      ...config,
      TILE,
      ROWS,
      COLS: cols,
      widthPx: cols * TILE,
      heightPx: ROWS * TILE,
      grid,
      qblocks,
      collectibles,
      enemies,
      danilos,
      ultrasounds,
      decorations,

      ground(xStart, xEnd, topRow = 15) {
        for (let x = xStart; x <= xEnd; x++) {
          if (x < 0 || x >= cols) continue;
          grid[topRow][x] = 1;
          for (let y = topRow + 1; y < ROWS; y++) {
            grid[y][x] = 2;
          }
        }
      },

      brick(xStart, xEnd, row) {
        for (let x = xStart; x <= xEnd; x++) {
          if (x >= 0 && x < cols && row >= 0 && row < ROWS) {
            grid[row][x] = 3;
          }
        }
      },

      platform(xStart, xEnd, row) {
        for (let x = xStart; x <= xEnd; x++) {
          if (x >= 0 && x < cols && row >= 0 && row < ROWS) {
            grid[row][x] = 4;
          }
        }
      },

      qblock(x, y, content = 'coin') {
        if (x >= 0 && x < cols && y >= 0 && y < ROWS) {
          grid[y][x] = 5;
          qblocks[`${x},${y}`] = { x, y, content, used: false, bumpOffset: 0 };
        }
      },

      item(x, y, type = 'coin') {
        collectibles.push({
          x: x * TILE,
          y: y * TILE,
          baseY: y * TILE,
          type,
          collected: false,
          phase: (x * 0.6 + y) % 6.28
        });
      },

      itemRow(xStart, count, y, type = 'coin', step = 1.5) {
        for (let i = 0; i < count; i++) {
          api.item(xStart + i * step, y, type);
        }
      },

      itemArc(xCenter, yBase, count, type = 'coin') {
        for (let i = 0; i < count; i++) {
          const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1 a 1
          const x = xCenter + t * 2.2;
          const y = yBase - (1 - t * t) * 1.6;
          api.item(x, y, type);
        }
      },

      enemy(type, x, y, rangeTiles = 3, speed = 34) {
        enemies.push({
          type, // 'nausea' | 'backpain' | 'sleepy'
          x: x * TILE,
          y: y * TILE,
          startX: x * TILE,
          startY: y * TILE,
          minX: (x - rangeTiles) * TILE,
          maxX: (x + rangeTiles) * TILE,
          vx: speed,
          speed,
          phase: (x * 0.7) % 6.28,
          defeated: false
        });
      },

      danilo(x, y, mode = 'water', message = 'Toma água, amor!') {
        danilos.push({
          x: x * TILE,
          y: y * TILE - 8, // 24px de altura apoiado no topo do tile y+1
          mode, // 'water' | 'massage' | 'wave'
          message,
          used: false,
          talkTimer: 0
        });
      },

      ultrasound(x, y, weekLabel, title, message, stageIcon) {
        ultrasounds.push({
          x: x * TILE,
          y: y * TILE - 18, // 34px de altura apoiado no chão
          weekLabel,
          title,
          message,
          stageIcon,
          activated: false
        });
      },

      deco(type, x, y) {
        decorations.push({ type, x: x * TILE, y: y * TILE });
      }
    };

    return api;
  }

  // ========================================================
  // FASE 1 – 1º TRIMESTRE (Manhã Ensolarada, Semanas 4 -> 13)
  // ========================================================
  function buildStage1() {
    const L = createEmptyLevel({
      index: 0,
      theme: 1,
      trimester: 1,
      music: 'stage1',
      name: 'FASE 1 - 1º TRIMESTRE',
      subtitle: 'Costa Amalfitana, Itália • ♪ You Are My Sunshine',
      minWeeks: 4,
      targetWeeks: 13,
      cols: 148,
      spawn: { x: 2.5 * TILE, y: 12 * TILE },
      goalType: 'arch',
      goalX: 141 * TILE,
      goalY: 11 * TILE
    });

    // Terreno principal com buracos gentis e degraus divertidos
    L.ground(0, 26, 15);
    L.ground(29, 54, 15);
    L.ground(57, 82, 15);
    L.ground(85, 112, 15);
    L.ground(115, 147, 15);

    // Elevação suave no meio
    L.ground(42, 48, 13);
    L.ground(95, 102, 13);

    // Decorações de fundo
    [5, 18, 35, 62, 78, 108, 128].forEach((x) => L.deco('bush', x, 14));
    [9, 22, 40, 68, 90, 120, 136].forEach((x) => L.deco('flower', x, 14));

    // Início: tutorial gentil com moedas, chupetas e blocos ?
    L.itemRow(6, 4, 13.5, 'coin', 1.4);
    L.brick(12, 16, 11);
    L.qblock(13, 11, 'pacifier');
    L.qblock(15, 11, 'bottle');
    L.itemArc(14, 9.5, 3, 'coin');

    // Primeira Nuvem de Enjoo!
    L.enemy('nausea', 21, 13.5, 3, 30);
    L.platform(19, 23, 12);
    L.itemRow(19.5, 3, 10.5, 'pacifier', 1.4);

    // Pulo sobre o 1º buraco (cols 27-28)
    L.itemArc(27.5, 12.5, 3, 'coin');

    // Trecho de Bocejos/Sono + primeiro Desejo de Grávida (Sorvete)!
    L.enemy('sleepy', 34, 13, 3, 28);
    L.qblock(33, 11, 'icecream');
    L.platform(36, 40, 12);
    L.itemRow(36.5, 3, 10.5, 'bottle', 1.4);

    // Topo do morro (cols 42-48)
    L.itemRow(43, 4, 11.5, 'coin', 1.3);
    L.enemy('nausea', 45, 11.5, 2.5, 32);

    // Checkpoint 1: Ultrassom da Semana 8 (com Danilo ao lado!)
    L.ultrasound(
      51,
      14,
      8,
      'ULTRASSOM • 8 SEMANAS',
      'O Bruno já é do tamanho de uma framboesa!',
      1
    );

    // Pulo sobre o 2º buraco (cols 55-56)
    L.itemArc(55.5, 12.5, 3, 'pacifier');

    // Encontro de apoio com o Danilo (entregando água!)
    L.danilo(60, 14, 'water', 'Bebe água, amor! Eu e a Luna estamos aqui! 💙');

    // Sequência de plataformas com enjoos e sono
    L.platform(64, 68, 12);
    L.itemRow(64.5, 3, 10.5, 'coin', 1.4);
    L.enemy('nausea', 67, 13.5, 3.5, 36);

    L.platform(70, 74, 10);
    L.item(71, 8.5, 'bottle');
    L.item(72.5, 8.5, 'pacifier');
    L.enemy('sleepy', 75, 12.5, 3, 30);

    L.brick(77, 81, 11);
    L.qblock(79, 11, 'massage');

    // Pulo sobre o 3º buraco (cols 83-84)
    L.itemArc(83.5, 12, 3, 'coin');

    // Trecho divertido com Desejo de Pizza + vários obstáculos para atravessar brilhando!
    L.qblock(88, 11, 'pizza');
    L.enemy('nausea', 92, 13.5, 2.5, 35);
    L.itemRow(96, 5, 11.5, 'coin', 1.3);
    L.enemy('sleepy', 99, 11.5, 2.5, 34);
    L.enemy('nausea', 105, 13.5, 3, 38);
    L.item(107, 12, 'bottle');

    // Checkpoint 2: Ultrassom da Semana 12!
    L.ultrasound(
      110,
      14,
      12,
      'ULTRASSOM • 12 SEMANAS',
      'O coraçãozinho do Bruno bate forte! Tum-tum!',
      1
    );

    // Pulo sobre o 4º buraco (cols 113-114)
    L.itemArc(113.5, 12.5, 3, 'pacifier');

    // Reta final da Fase 1
    L.platform(118, 123, 12);
    L.itemRow(118.5, 4, 10.5, 'coin', 1.3);
    L.enemy('sleepy', 122, 13.5, 3, 32);
    L.enemy('nausea', 129, 13, 3, 36);
    L.platform(126, 131, 11);
    L.item(127.5, 9.5, 'bottle');
    L.item(129.5, 9.5, 'pacifier');
    L.danilo(135, 14, 'wave', 'Arrasou no 1º trimestre, amor! 💕');

    return L;
  }

  // ========================================================
  // FASE 2 – 2º TRIMESTRE (Parque e Cidade, Semanas 14 -> 27)
  // ========================================================
  function buildStage2() {
    const L = createEmptyLevel({
      index: 1,
      theme: 2,
      trimester: 2,
      music: 'stage2',
      name: 'FASE 2 - 2º TRIMESTRE',
      subtitle: 'Roma, Itália (Coliseu & Vaticano) • ♪ Sarà Perché Ti Amo',
      minWeeks: 14,
      targetWeeks: 27,
      cols: 154,
      spawn: { x: 2.5 * TILE, y: 12 * TILE },
      goalType: 'arch',
      goalX: 147 * TILE,
      goalY: 11 * TILE
    });

    // Terreno de parque e pontes urbanas
    L.ground(0, 23, 15);
    L.ground(26, 52, 15);
    L.ground(55, 83, 15);
    L.ground(86, 116, 15);
    L.ground(119, 153, 15);

    // Áreas elevadas (muretas de parque)
    L.ground(34, 41, 13);
    L.ground(94, 101, 13);

    [6, 19, 45, 70, 108, 134].forEach((x) => L.deco('bench', x, 14));
    [11, 29, 60, 80, 123, 140].forEach((x) => L.deco('bush', x, 14));

    // Início no parque: Desejo de Sorvete logo cedo!
    L.itemRow(6, 4, 13.5, 'pacifier', 1.4);
    L.brick(12, 16, 11);
    L.qblock(13, 11, 'icecream');
    L.qblock(15, 11, 'coin');
    L.enemy('nausea', 19, 13.5, 3, 38);

    // 1º buraco com plataforma ponte
    L.itemArc(24.5, 12.2, 3, 'coin');

    // Primeiro Raio de Dor na Lombar (com aviso visual fácil de pular)!
    L.enemy('backpain', 30, 13.5, 2.5, 34);
    L.platform(28, 32, 12);
    L.itemRow(28.5, 3, 10.5, 'bottle', 1.4);

    // Mureta do parque (34-41)
    L.itemRow(35, 5, 11.5, 'coin', 1.3);
    L.enemy('sleepy', 38, 11, 2.5, 32);

    // Apoio do Danilo fazendo massagem!
    L.danilo(45, 14, 'massage', 'Massagem na lombar da mamãe! ❤️');

    // Checkpoint 1: Ultrassom 18 semanas
    L.ultrasound(
      50,
      14,
      18,
      'ULTRASSOM • 18 SEMANAS',
      'O Bruno já mexe e dá chutinhos na barriga!',
      2
    );

    // 2º buraco
    L.itemArc(53.5, 12.2, 3, 'bottle');

    // Circuito aéreo de parque (plataformas + desejos)
    L.platform(58, 63, 12);
    L.itemRow(58.5, 4, 10.5, 'coin', 1.3);
    L.enemy('backpain', 62, 13.5, 3, 38);

    L.platform(65, 70, 10);
    L.item(67, 8.5, 'pizza'); // Desejo de Pizza no alto!
    L.enemy('nausea', 72, 13, 3, 40);
    L.enemy('backpain', 78, 13.5, 2.5, 40);
    L.itemRow(74, 4, 12.5, 'pacifier', 1.4);

    // 3º buraco
    L.itemArc(84.5, 12, 3, 'coin');

    // Trecho antes do Morfológico
    L.brick(88, 92, 11);
    L.qblock(89, 11, 'massage');
    L.qblock(91, 11, 'bottle');
    L.enemy('sleepy', 91, 13.5, 2.5, 34);

    L.itemRow(95, 5, 11.5, 'coin', 1.3);
    L.enemy('backpain', 98, 11.5, 2.5, 38);

    // Desejo de Sorvete
    L.qblock(104, 11, 'icecream');
    L.enemy('nausea', 107, 13.5, 3, 42);

    // Checkpoint 2: ULTRASSOM MORFOLÓGICO!
    L.ultrasound(
      113,
      14,
      22,
      'MORFOLÓGICO • 22 SEMANAS',
      'Olha o pezinho do Bruno! Ele acenou pra vocês!',
      2
    );

    // 4º buraco
    L.itemArc(117.5, 12.2, 3, 'pacifier');

    // Reta final da Fase 2
    L.danilo(122, 14, 'water', 'Hidratação garantida! Falta 1 fase! 💙');
    L.platform(126, 131, 12);
    L.itemRow(126.5, 4, 10.5, 'coin', 1.3);
    L.enemy('backpain', 130, 13.5, 3, 40);
    L.platform(133, 138, 10);
    L.item(134.5, 8.5, 'bottle');
    L.item(136.5, 8.5, 'pacifier');
    L.enemy('sleepy', 137, 13, 3, 35);
    L.itemRow(141, 3, 13.5, 'coin', 1.3);

    return L;
  }

  // ========================================================
  // FASE 3 – 3º TRIMESTRE (Fim de Tarde -> MATERNIDADE, 28 -> 40)
  // ========================================================
  function buildStage3() {
    const L = createEmptyLevel({
      index: 2,
      theme: 3,
      trimester: 3,
      music: 'stage3',
      name: 'FASE 3 - 3º TRIMESTRE',
      subtitle: 'Salvador/BA (Farol da Barra) • ♪ Roman Sky',
      minWeeks: 28,
      targetWeeks: 40,
      cols: 162,
      spawn: { x: 2.5 * TILE, y: 12 * TILE },
      goalType: 'maternity',
      goalX: 151 * TILE,
      goalY: 9 * TILE // Prédio 112x96 apoiado no chão y=15*16=240 -> topo em 144 (9*16)
    });

    // Terreno com buracos confortáveis (2 tiles) para o pulo mais pesado do 3º trimestre
    L.ground(0, 25, 15);
    L.ground(28, 55, 15);
    L.ground(58, 87, 15);
    L.ground(90, 119, 15);
    L.ground(122, 161, 15);

    // Elevações gentis (2 tiles de altura max)
    L.ground(38, 45, 13);
    L.ground(100, 107, 13);

    // Postes de luz de fim de tarde (em terreno plano)
    [8, 22, 36, 66, 84, 109, 128, 144].forEach((x) => L.deco('lamp', x, 13));
    [14, 50, 74, 114, 136].forEach((x) => L.deco('bench', x, 14));

    // Início do 3º Trimestre: itens + Desejo de Pizza compensando o pulo!
    L.itemRow(6, 4, 13.5, 'coin', 1.4);
    L.brick(11, 15, 11);
    L.qblock(12, 11, 'pizza');
    L.qblock(14, 11, 'pacifier');
    L.enemy('backpain', 19, 13.5, 3, 42);
    L.enemy('sleepy', 23, 13, 2, 34);

    // 1º buraco (cols 26-27)
    L.itemArc(26.5, 12.5, 3, 'bottle');

    // Desafios de lombar e cansaço + Massagem do Danilo
    L.enemy('backpain', 32, 13.5, 2.5, 42);
    L.platform(30, 35, 12);
    L.itemRow(30.5, 3, 10.5, 'coin', 1.5);

    L.itemRow(39, 5, 11.5, 'pacifier', 1.3);
    L.enemy('backpain', 42, 11.5, 2.5, 40);

    L.danilo(48, 14, 'massage', 'Respira fundo! Massagem na lombar! 💕');

    // Checkpoint 1: Ultrassom 32 semanas
    L.ultrasound(
      52,
      14,
      32,
      'ULTRASSOM • 32 SEMANAS',
      'O Bruno já ouve a voz da mamãe e do papai!',
      3
    );

    // 2º buraco (cols 56-57)
    L.itemArc(56.5, 12.5, 3, 'coin');

    // Trecho de fim de tarde com dor na lombar + Desejo de Sorvete
    L.platform(61, 66, 12);
    L.item(63, 10.5, 'icecream'); // Compensa o pulo e dá estrela!
    L.enemy('backpain', 67, 13.5, 3, 44);
    L.enemy('sleepy', 73, 13, 3, 38);
    L.enemy('backpain', 79, 13.5, 3, 44);
    L.itemRow(70, 5, 12.5, 'coin', 1.6);

    L.brick(82, 86, 11);
    L.qblock(83, 11, 'massage');
    L.qblock(85, 11, 'bottle');

    // 3º buraco (cols 88-89)
    L.itemArc(88.5, 12.5, 3, 'pacifier');

    // Trecho final emocionante com Danilo apoiando!
    L.danilo(93, 14, 'water', 'Falta pouquinho pra maternidade! 💙');
    L.enemy('sleepy', 97, 13, 2, 36);
    L.itemRow(101, 5, 11.5, 'coin', 1.3);
    L.enemy('backpain', 104, 11.5, 2.5, 42);

    L.platform(109, 114, 12);
    L.item(111, 10.5, 'pizza'); // Mais um Desejo de Grávida!

    // Checkpoint 2: Ultrassom 37 semanas
    L.ultrasound(
      116,
      14,
      37,
      'ULTRASSOM • 37 SEMANAS',
      'Tudo pronto! O Bruno está chegando! 👶✨',
      3
    );

    // 4º buraco (cols 120-121)
    L.itemArc(120.5, 12.5, 3, 'bottle');

    // Último trecho antes da Maternidade (Danilo ajudando no caminho e esperando na porta!)
    L.enemy('backpain', 126, 13.5, 2.5, 42);
    L.platform(124, 129, 12);
    L.itemRow(124.5, 4, 10.5, 'coin', 1.3);

    L.enemy('nausea', 133, 13, 2.5, 38);
    L.danilo(138, 14, 'massage', 'Última massagem! Eu e a Luna já vamos! ❤️');

    L.itemRow(141, 4, 13.5, 'pacifier', 1.3);
    L.item(146, 12.5, 'bottle');

    // Danilo esperando na porta da Maternidade (visual/interação especial desenhada junto com o prédio)
    return L;
  }

  window.GameLevels = {
    TILE,
    ROWS,
    createStage(index) {
      if (index === 0) return buildStage1();
      if (index === 1) return buildStage2();
      return buildStage3();
    },
    COUNT: 3
  };
})();
