// Biblioteca de Sprites 16-bit em Pixel Art (gerados 100% via matrizes/Canvas)
(function () {
  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function renderMatrix(rows, palette, flipX = false) {
    const h = rows.length;
    const w = rows[0].length;
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        const drawX = flipX ? w - 1 - x : x;
        ctx.fillRect(drawX, y, 1, 1);
      }
    }
    return c;
  }

  // Paletas estilo SNES 16-bit (baseadas nas fotos reais da Marina!)
  const MARINA_PALETTE = {
    'O': '#1e131c', // contorno escuro
    'H': '#472515', // cabelo castanho escuro longo ondulado
    'h': '#7c472b', // reflexo castanho/mel no cabelo
    'S': '#fbd0b6', // pele clara-dourada
    's': '#dfa486', // pele sombra
    'C': '#f58f9b', // bochecha rosada
    'E': '#1f1629', // olhos
    'G': '#201e2b', // óculos escuros estilosos
    'g': '#7b88a8', // brilho nas lentes
    'W': '#ffffff', // sorriso branco / tênis / detalhe
    'D': '#e8bca8', // blusa nude/rosê-bege claro (Foto 1)
    'd': '#c58f7a', // sombra da blusa
    'l': '#f8ddd0', // brilho da blusa
    'K': '#f7efd8', // saia longa creme / off-white (Foto 1)
    'k': '#d4c6a4', // sombra da saia creme
    'B': '#6e4527', // botõezinhos marrons da saia
    'P': '#f5d056', // relógio/colar dourado
    'R': '#d94c6a', // boca / sorriso
    'V': '#7bed9f', // vômito / rosto enjoado claro
    'v': '#2ed573', // vômito verde forte
    'Y': '#c8ff66'  // brilho do vômito
  };

  const MARINA_STAR_PALETTES = [
    { ...MARINA_PALETTE, D: '#ffe66d', d: '#f9a825', l: '#fff9c4', K: '#fff5b8', k: '#ffd32a' },
    { ...MARINA_PALETTE, D: '#4ecdc4', d: '#1a936f', l: '#a8f9f1', K: '#d0fff9', k: '#48dbfb' },
    { ...MARINA_PALETTE, D: '#a29bfe', d: '#6c5ce7', l: '#dfe6e9', K: '#eceaff', k: '#a29bfe' },
    { ...MARINA_PALETTE, D: '#ff7675', d: '#d63031', l: '#fab1a0', K: '#ffe0e0', k: '#ff9ebb' }
  ];

  // Gerador procedural de matriz da Marina (20x24) com cabelo longo ondulado, óculos escuros,
  // blusa nude + saia creme com botões marrons e 4 estágios nítidos de barriga!
  function buildMarinaMatrix(stage, pose) {
    // 20 colunas x 24 linhas (Marina olhando para a DIREITA)
    const g = Array.from({ length: 24 }, () => Array(20).fill('.'));
    const set = (x, y, ch) => {
      if (x >= 0 && x < 20 && y >= 0 && y < 24) g[y][x] = ch;
    };
    const fill = (x0, y0, x1, y1, ch) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) set(x, y, ch);
      }
    };

    // === POSE ESPECIAL: MARINA DORMINDO DEITADA NO CHÃO (por 3 segundos!) ===
    if (pose === 'sleep') {
      // Cabelo castanho longo espalhado atrás da cabeça no chão (esquerda)
      fill(1, 16, 4, 21, 'H');
      set(2, 17, 'h');
      set(2, 20, 'h');
      // Cabeça deitada de lado/barriga pra cima (x=3..7, y=16..21)
      fill(3, 16, 7, 21, 'S');
      fill(3, 15, 7, 16, 'H'); // topo do cabelo
      set(4, 15, 'h');
      // Olhinho fechado dormindo + bochecha rosada + boquinha tranquila
      set(5, 18, 'E');
      set(6, 18, 'E');
      set(5, 20, 'C');
      set(7, 19, 'R');
      // Blusa nude/rosê horizontal (x=8..11, y=17..21)
      fill(8, 17, 11, 21, 'D');
      fill(8, 20, 11, 21, 'd');
      fill(9, 17, 10, 18, 'l');
      // Saia longa creme horizontal (x=12..16, y=17..21) + botões marrons
      fill(12, 17, 16, 21, 'K');
      fill(12, 20, 16, 21, 'k');
      set(13, 18, 'B');
      set(15, 18, 'B');
      // Barriguinha subindo fofamente deitada conforme o estágio da gravidez!
      if (stage === 1) {
        fill(9, 16, 12, 16, 'D');
        set(10, 16, 'l');
      } else if (stage === 2) {
        fill(9, 15, 13, 16, 'D');
        fill(10, 15, 12, 15, 'l');
        set(12, 16, 'K');
      } else if (stage >= 3) {
        fill(9, 14, 13, 16, 'D');
        fill(10, 13, 12, 14, 'l');
        fill(12, 15, 14, 16, 'K');
      }
      // Braço descansando sobre a barriga + relógio dourado
      fill(9, 18, 11, 19, 'S');
      set(10, 18, 'P');
      // Pezinhos com tênis branco à direita (x=17..18)
      fill(17, 18, 18, 21, 'W');

      // Auto-contorno 16-bit
      const outS = g.map((r) => [...r]);
      const dirsS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (let y = 0; y < 24; y++) {
        for (let x = 0; x < 20; x++) {
          if (g[y][x] !== '.') continue;
          for (const [dx, dy] of dirsS) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < 20 && ny >= 0 && ny < 24 && g[ny][nx] !== '.') {
              outS[y][x] = 'O';
              break;
            }
          }
        }
      }
      return outS.map((r) => r.join(''));
    }

    const headShiftY = pose === 'walk1' || pose === 'walk2' ? 1 : pose === 'vomit' ? 3 : 0;
    const leanBack = pose === 'backpain' ? -1 : pose === 'vomit' ? 2 : 0;

    // 1) Cabelo longo ondulado castanho descendo pelas costas e ombros!
    const hx = 4 + leanBack;
    const hy = 1 + headShiftY;
    fill(hx - 2, hy + 3, hx + 1, hy + 13, 'H');
    fill(hx - 3, hy + 6, hx - 2, hy + 12, 'H'); // volume ondulado
    set(hx - 2, hy + 5, 'h');
    set(hx - 1, hy + 7, 'h');
    set(hx - 2, hy + 10, 'h');
    set(hx, hy + 12, 'h');

    // 2) Cabeça & Cabelo repartido de lado (topo arredondado)
    fill(hx + 1, hy, hx + 7, hy + 1, 'H');
    fill(hx, hy + 1, hx + 8, hy + 3, 'H');
    fill(hx + 2, hy + 1, hx + 6, hy + 1, 'h'); // brilho no topo
    fill(hx, hy + 2, hx + 3, hy + 6, 'H');     // mecha lateral longa

    // Rosto
    fill(hx + 3, hy + 3, hx + 8, hy + 8, 'S');
    fill(hx + 3, hy + 8, hx + 7, hy + 8, 's');
    // Franja lateral suave (deixando a testa natural como nas fotos)
    set(hx + 3, hy + 3, 'H');
    set(hx + 4, hy + 3, 'H');
    set(hx + 7, hy + 2, 'H');

    // Expressões faciais (sem óculos — olhos expressivos 16-bit!)
    if (pose === 'vomit') {
      // Rosto levemente esverdeado de enjoo, olho apertado > < e jato de vômito verde!
      fill(hx + 3, hy + 4, hx + 8, hy + 8, 'V');
      set(hx + 6, hy + 5, 'O');
      set(hx + 7, hy + 6, 'O');
      set(hx + 7, hy + 4, 'O');
      // Boca aberta vomitando jato verde para frente/baixo!
      set(hx + 8, hy + 7, 'v');
      fill(hx + 9, hy + 7, hx + 10, hy + 9, 'v');
      fill(hx + 10, hy + 9, hx + 11, hy + 12, 'V');
      set(hx + 9, hy + 8, 'Y');
      set(hx + 11, hy + 11, 'Y');
      set(hx + 12, hy + 12, 'v');
    } else if (pose === 'backpain') {
      // Expressão apertada de dor "> <" e boquinha de "ai!"
      set(hx + 6, hy + 5, 'O');
      set(hx + 7, hy + 6, 'O');
      set(hx + 7, hy + 4, 'O');
      set(hx + 5, hy + 7, 'C');
      set(hx + 7, hy + 7, 'R');
    } else if (pose === 'happy') {
      // Olhinho feliz curvado + sorrisão aberto branco!
      set(hx + 6, hy + 5, 'E');
      set(hx + 7, hy + 4, 'E');
      set(hx + 8, hy + 5, 'E');
      set(hx + 5, hy + 6, 'C');
      set(hx + 6, hy + 7, 'W');
      set(hx + 7, hy + 7, 'W');
      set(hx + 8, hy + 7, 'R');
    } else {
      // Olho grande expressivo 16-bit com brilho + sorriso largo luminoso!
      set(hx + 6, hy + 4, 'H'); // sobrancelha castanha
      set(hx + 7, hy + 4, 'H');
      set(hx + 6, hy + 5, 'E');
      set(hx + 7, hy + 5, 'W'); // brilho branco no olho
      set(hx + 6, hy + 6, 'E');
      set(hx + 7, hy + 6, 'E');
      set(hx + 5, hy + 6, 'C'); // bochecha rosada
      set(hx + 7, hy + 7, 'W'); // sorriso branco radiante
      set(hx + 8, hy + 7, 'R');
    }

    // Pescoço + colarzinho delicado
    fill(hx + 4, hy + 9, hx + 5, hy + 9, 's');
    set(hx + 6, hy + 9, 'W'); // detalhe colar

    // 3) Tronco: Blusa nude/rosê (parte superior) + Saia longa creme com botões marrons!
    // Evolução da barriga em 4 estágios super nítidos!
    const ty = 11 + (pose === 'jump' ? -1 : 0);

    // Parte superior: blusa nude/rosê (linhas ty .. ty+2)
    fill(5, ty, 10, ty + 2, 'D');
    fill(5, ty, 6, ty + 2, 'd');
    fill(7, ty, 9, ty + 1, 'l');

    // Parte inferior: saia longa off-white/creme (linhas ty+3 .. ty+7)
    fill(5, ty + 3, 10, ty + 7, 'K');
    fill(5, ty + 3, 6, ty + 7, 'k');

    // Proeminência da barriga (colunas 10..16, blusa em cima + saia creme com botões embaixo!)
    if (stage === 0) {
      // Início: silhueta normal
      fill(10, ty + 1, 10, ty + 2, 'D');
      fill(10, ty + 3, 10, ty + 7, 'K');
      set(10, ty + 4, 'B'); // botão marrom da saia
      set(10, ty + 6, 'B');
    } else if (stage === 1) {
      // 1º Trimestre: barriguinha discreta arredondada
      fill(10, ty + 1, 11, ty + 2, 'D');
      fill(11, ty + 2, 12, ty + 2, 'l');
      fill(10, ty + 3, 12, ty + 6, 'K');
      fill(10, ty + 7, 11, ty + 7, 'k');
      set(11, ty + 4, 'B');
      set(11, ty + 6, 'B');
    } else if (stage === 2) {
      // 2º Trimestre: barriga bem visível e redondinha!
      fill(10, ty + 1, 13, ty + 3, 'D');
      fill(11, ty + 1, 12, ty + 2, 'l');
      fill(13, ty + 2, 14, ty + 3, 'D');
      fill(10, ty + 4, 14, ty + 6, 'K');
      fill(10, ty + 7, 13, ty + 7, 'k');
      set(13, ty + 4, 'B');
      set(13, ty + 6, 'B');
    } else {
      // 3º Trimestre: barrigão lindo e inconfundível!
      fill(10, ty, 14, ty + 3, 'D');
      fill(14, ty + 1, 15, ty + 3, 'D');
      fill(15, ty + 2, 16, ty + 4, 'D');
      fill(11, ty + 1, 14, ty + 2, 'l');
      fill(10, ty + 4, 15, ty + 6, 'K');
      fill(15, ty + 4, 16, ty + 5, 'K');
      fill(10, ty + 7, 14, ty + 7, 'k');
      set(14, ty + 5, 'B');
      set(13, ty + 7, 'B');
    }

    // 4) Braços + detalhe relógio dourado no pulso
    if (pose === 'backpain') {
      fill(3, ty + 2, 5, ty + 4, 'S');
      set(4, ty + 4, 's');
      fill(9, ty + 3, 11, ty + 4, 'S');
      set(10, ty + 3, 'P');
    } else if (pose === 'happy') {
      fill(10, ty - 3, 11, ty + 1, 'S');
      set(11, ty - 4, 'S');
      set(10, ty - 1, 'P');
      fill(8, ty + 3, 10, ty + 4, 'S');
    } else if (pose === 'jump') {
      fill(11, ty - 3, 12, ty, 'S');
      set(11, ty - 1, 'P');
      fill(4, ty + 2, 5, ty + 4, 'S');
    } else if (pose === 'walk1') {
      fill(4, ty + 2, 5, ty + 4, 'S');
      fill(9, ty + 2, 11, ty + 3, 'S');
      set(10, ty + 2, 'P');
    } else if (pose === 'walk2') {
      fill(6, ty + 2, 7, ty + 4, 'S');
      if (stage >= 2) {
        fill(10, ty + 3, 12, ty + 4, 'S');
        set(10, ty + 3, 'P');
      } else {
        fill(8, ty + 3, 9, ty + 4, 'S');
      }
    } else {
      if (stage >= 2) {
        fill(7, ty + 2, 8, ty + 4, 'S');
        fill(9, ty + 3, 11, ty + 4, 'S');
        set(9, ty + 3, 'P');
      } else {
        fill(6, ty + 2, 7, ty + 5, 'S');
        set(7, ty + 4, 'P');
      }
    }

    // 5) Base da saia longa & Tênis brancos confortáveis
    const ly = 19;
    if (pose === 'jump') {
      fill(5, ly, 7, ly + 1, 'k');
      fill(4, ly + 1, 7, ly + 2, 'W');
      fill(9, ly - 1, 11, ly, 'K');
      fill(10, ly, 13, ly + 1, 'W');
    } else if (pose === 'fall') {
      fill(5, ly, 7, ly + 1, 'k');
      fill(5, ly + 1, 8, ly + 2, 'W');
      fill(9, ly, 11, ly + 1, 'K');
      fill(9, ly + 1, 12, ly + 2, 'W');
    } else if (pose === 'walk1') {
      fill(4, ly, 6, ly + 1, 'k');
      fill(3, ly + 2, 6, ly + 3, 'W');
      fill(9, ly, 11, ly + 1, 'K');
      fill(10, ly + 2, 13, ly + 3, 'W');
    } else if (pose === 'walk2') {
      fill(6, ly, 8, ly + 1, 'K');
      fill(6, ly + 2, 9, ly + 3, 'W');
      fill(8, ly, 10, ly + 1, 'k');
      fill(9, ly + 1, 11, ly + 2, 'W');
    } else {
      fill(6, ly, 7, ly + 1, 'k');
      fill(6, ly + 2, 8, ly + 3, 'W');
      fill(9, ly, 10, ly + 1, 'K');
      fill(9, ly + 2, 12, ly + 3, 'W');
    }

    // 6) Auto-contorno 16-bit (outline escuro em pixels adjacentes vazios)
    const out = g.map((r) => [...r]);
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 20; x++) {
        if (g[y][x] !== '.') continue;
        let adj = false;
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < 20 && ny >= 0 && ny < 24 && g[ny][nx] !== '.') {
            adj = true;
            break;
          }
        }
        if (adj) out[y][x] = 'O';
      }
    }

    return out.map((r) => r.join(''));
  }

  // Danilo (NPC de apoio, 20x24 — baseado nas fotos reais: cabelo preto com topete,
  // óculos escuros com haste marrom, bigode marcado + barba curta, camisa social branca e calça preta!)
  const DANILO_PALETTE = {
    'O': '#14151f',
    'H': '#171721', // cabelo preto volumoso
    'h': '#36374a', // brilho no topete
    'S': '#d6996e', // pele morena dourada
    's': '#b0744b', // sombra da pele
    'B': '#1a1820', // bigode escuro bem marcado!
    'b': '#523b2f', // barba curta / por fazer
    'G': '#2b1b33', // óculos escuros estilosos (lente escura arroxeada)
    'g': '#9c7eb3', // brilho na lente
    'M': '#6e452b', // haste marrom / pulseira do relógio
    'W': '#ffffff', // camisa branca / sorriso branco
    'T': '#f5f8fc', // camisa social branca
    't': '#c5d2e0', // sombra da camisa branca
    'J': '#232630', // calça preta
    'j': '#14161c', // sombra calça preta
    'A': '#48dbfb', // garrafa d'água
    'a': '#0abde3',
    'K': '#ff6b81'  // coração
  };

  function buildDaniloMatrix(pose) {
    const g = Array.from({ length: 24 }, () => Array(20).fill('.'));
    const set = (x, y, ch) => {
      if (x >= 0 && x < 20 && y >= 0 && y < 24) g[y][x] = ch;
    };
    const fill = (x0, y0, x1, y1, ch) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) set(x, y, ch);
      }
    };

    // Cabeça olhando para a ESQUERDA (recebendo a Marina!)
    // Cabelo preto volumoso com topete jogado para frente/lado!
    fill(5, 1, 13, 3, 'H');
    fill(6, 0, 12, 1, 'H');
    fill(7, 1, 11, 1, 'h'); // brilho do topete
    fill(11, 3, 13, 6, 'H'); // lateral do cabelo

    // Rosto bronzeado (sem óculos — sobrancelha e olho expressivo!)
    fill(6, 3, 11, 8, 'S');
    // Barba curta contornando mandíbula e queixo
    fill(6, 7, 11, 8, 'b');
    set(10, 6, 'b');
    // Sobrancelha e olho expressivo 16-bit
    set(7, 4, 'H');
    set(8, 4, 'H');
    set(7, 5, 'B');
    set(8, 5, 'W'); // brilho no olho
    // Bigode escuro marcado + sorriso branco!
    fill(6, 6, 8, 6, 'B');
    set(6, 7, 'W');
    set(7, 7, 'W');

    // Pescoço + gola aberta da camisa branca (Foto 2)
    fill(8, 9, 10, 9, 's');
    fill(6, 10, 13, 17, 'T');
    fill(11, 10, 13, 17, 't'); // sombra camisa branca
    fill(6, 16, 13, 17, 't');
    // Gola aberta em V mostrando o peito
    set(8, 10, 'S');
    set(9, 10, 'S');
    set(8, 11, 's');
    set(8, 13, 't'); // botõezinhos discretos
    set(8, 15, 't');

    // Braços de manga comprida branca + relógio marrom no pulso
    if (pose === 'wave') {
      fill(3, 6, 5, 10, 'S');
      fill(4, 9, 5, 9, 'M'); // relógio marrom
      fill(4, 10, 6, 12, 'T');
      fill(12, 12, 14, 15, 'T');
      set(13, 15, 'S');
    } else if (pose === 'water') {
      // Estendendo uma garrafinha d'água!
      fill(4, 12, 6, 13, 'T');
      set(4, 12, 'M'); // relógio
      fill(3, 12, 3, 13, 'S');
      fill(1, 9, 3, 14, 'A');
      fill(1, 12, 3, 14, 'a');
      set(2, 8, 'W'); // tampa
      fill(11, 12, 13, 15, 'T');
      set(12, 15, 'S');
    } else if (pose === 'massage') {
      // Mãos carinhosas estendidas com coração
      fill(4, 11, 6, 14, 'T');
      set(4, 12, 'M');
      fill(2, 11, 3, 12, 'S');
      fill(2, 13, 3, 14, 'S');
      set(2, 9, 'K');
      set(4, 9, 'K');
      set(3, 10, 'K');
    } else {
      fill(5, 12, 6, 15, 'T');
      set(5, 15, 'S');
      fill(12, 12, 13, 15, 'T');
      set(12, 15, 'S');
    }

    // Calça preta social/casual + sapatos escuros/brancos
    fill(6, 18, 8, 21, 'J');
    fill(10, 18, 12, 21, 'j');
    fill(5, 22, 8, 22, 'W');
    fill(10, 22, 13, 22, 'W');

    // Outline
    const out = g.map((r) => [...r]);
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 20; x++) {
        if (g[y][x] !== '.') continue;
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < 20 && ny >= 0 && ny < 24 && g[ny][nx] !== '.') {
            out[y][x] = 'O';
            break;
          }
        }
      }
    }
    return out.map((r) => r.join(''));
  }

  // === ITENS COLETÁVEIS (16x16) ===
  const COIN_PAL = {
    'O': '#3d2200',
    'Y': '#ffd32a',
    'y': '#f5a623',
    'W': '#fff7b2',
    'b': '#c97a00'
  };

  const COIN_FRAMES = [
    [
      '.....OOOOOO.....',
      '...OOYYYYYYOO...',
      '..OYYWWWWYYYYO..',
      '.OYYWWYYYYyyYYO.',
      '.OYYWYYbbYYyyYO.',
      'OYYWWYbbbbYyyYYO',
      'OYYWWYbWWbYyyYYO',
      'OYYWWYbWWbYyyYYO',
      'OYYWWYbWWbYyyYYO',
      'OYYWWYbbbbYyyYYO',
      '.OYYWYYbbYYyyYO.',
      '.OYYWWYYYYyyYYO.',
      '..OYYYYyyyyYYO..',
      '...OOyyyyyyOO...',
      '.....OOOOOO.....',
      '................'
    ],
    [
      '......OOOO......',
      '....OOYYYYOO....',
      '...OYWWYYYYYO...',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYWWYbbYyyYO..',
      '..OYYYYyyyyYYO..',
      '...OYYyyyyYYO...',
      '....OOyyyyOO....',
      '......OOOO......',
      '................'
    ],
    [
      '.......OO.......',
      '......OYYO......',
      '......OWYO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OWyO......',
      '......OYyO......',
      '......OyyO......',
      '......OyyO......',
      '.......OO.......',
      '................'
    ],
    [
      '......OOOO......',
      '....OOYYYYOO....',
      '...OYYYYWWYYO...',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyYbbWWYO..',
      '..OYYyyyyYYYYO..',
      '...OYYyyyyYYO...',
      '....OOyyyyOO....',
      '......OOOO......',
      '................'
    ]
  ];

  // Chupeta fofa (16x16)
  const PACIFIER_PAL = {
    'O': '#1d2b45',
    'B': '#4bcffa',
    'b': '#0fbcf9',
    'L': '#aef0ff',
    'Y': '#ffd32a',
    'y': '#f5a623',
    'W': '#ffffff'
  };
  const PACIFIER_MATRIX = [
    '.....OOOOOO.....',
    '....OYYYYYYO....',
    '...OYYWWWWYYO...',
    '...OYYyyyyYYO...',
    '....OYYYYYYO....',
    '..OOOBBBBBBOOO..',
    '.OBBLLLLLLBBBBO.',
    '.OBLBBBBBBBBBBO.',
    '.OBBBBBWWBBBBBO.',
    '..OOBBbbbbBBOO..',
    '....OOBBBBOO....',
    '....OBO..OBO....',
    '...OBO....OBO...',
    '...OBO....OBO...',
    '....OOBBBBOO....',
    '......OOOO......'
  ];

  // Mamadeira (16x16)
  const BOTTLE_PAL = {
    'O': '#1e272e',
    'Y': '#ffdd59',
    'B': '#4bcffa',
    'b': '#0fbcf9',
    'W': '#ffffff',
    'M': '#eef5ff',
    'm': '#c8d6e5',
    'G': '#8395a7'
  };
  const BOTTLE_MATRIX = [
    '......OOOO......',
    '.....OYYYYO.....',
    '.....OYYYYO.....',
    '....OOBBBBOO....',
    '...OBBBBBBBBO...',
    '...ObbbbbbbbO...',
    '....OWWWWWWO....',
    '....OWMMMMmO....',
    '....OWWMMGmO....',
    '....OWMMMMmO....',
    '....OWWMMGmO....',
    '....OWMMMMmO....',
    '....OWWMMGmO....',
    '....OWmmmmMO....',
    '.....OOOOOO.....',
    '................'
  ];

  // Desejo de Grávida 1: Sorvete (16x16)
  const ICECREAM_PAL = {
    'O': '#2c1623',
    'R': '#ff3f34',
    'P': '#ff7eb3',
    'p': '#e84393',
    'W': '#fff5e4',
    'C': '#ffeaa7',
    'N': '#e1a95f',
    'n': '#b57b34'
  };
  const ICECREAM_MATRIX = [
    '.......OO.......',
    '......ORRO......',
    '.....OORROO.....',
    '....OPPPPPPO....',
    '...OPPWWPPPPO...',
    '...OPPPPPpppO...',
    '..OOWWWWWWWWOO..',
    '..OWWCCCCCCWWO..',
    '...OCCCCCCCCO...',
    '....ONNNNNNO....',
    '....ONnNNnNO....',
    '.....ONNNnO.....',
    '.....ONnNNO.....',
    '......ONnO......',
    '.......OO.......',
    '................'
  ];

  // Desejo de Grávida 2: Pizza (16x16)
  const PIZZA_PAL = {
    'O': '#3b1e0a',
    'C': '#d98a3c',
    'c': '#a8601e',
    'Y': '#ffd32a',
    'y': '#f5a623',
    'R': '#e84118',
    'G': '#44bd32',
    'W': '#fff8cc'
  };
  const PIZZA_MATRIX = [
    '................',
    '..OOOOOOOOOOOO..',
    '.OCCCCCCCCCCCCO.',
    '.OCccccccccccCO.',
    '..OYYYYYYYYYYO..',
    '..OYWWYRRYGYYO..',
    '...OYRRYWYYyO...',
    '...OYYYYYRYyO...',
    '....OYGYYYYO....',
    '....OYYRRYyO....',
    '.....OYRRYO.....',
    '.....OYYYyO.....',
    '......OYYO......',
    '......OyyO......',
    '.......OO.......',
    '................'
  ];

  // Item Massagem / Coração de Apoio (16x16)
  const MASSAGE_PAL = {
    'O': '#4a0e2e',
    'R': '#ff4d6d',
    'r': '#c9184a',
    'L': '#ff9ebb',
    'W': '#ffffff',
    'Y': '#ffe66d'
  };
  const MASSAGE_MATRIX = [
    '................',
    '..Y...OOOO...Y..',
    '....OORRRROO....',
    '..OORRLLRRRRRO..',
    '.ORRLWWRRRRRRRO.',
    '.ORRLWRRRRRRrrO.',
    '.ORRRRRRRRRrrrO.',
    '..ORRRRRRRrrrO..',
    '...ORRRRRrrrO...',
    '....ORRRrrrO....',
    '.....ORrrrO.....',
    '......OrrO......',
    '.......OO.......',
    '..Y..........Y..',
    '................',
    '................'
  ];

  // === OBSTÁCULOS / INIMIGOS ===
  // 1) Nuvem de Enjoo (20x16, verde)
  const NAUSEA_PAL = {
    'O': '#183316',
    'G': '#7bed9f',
    'g': '#2ed573',
    'd': '#1e8449',
    'W': '#e8fff0',
    'E': '#1a2e1a',
    'P': '#c8ff66'
  };
  const NAUSEA_FRAMES = [
    [
      '......OOOOOO........',
      '....OOGGGGGGGOO.....',
      '...OGGWWGGGGGGGO....',
      '..OGGWWGGGGGGGggO...',
      '.OOGGGGGGGGGGgggOO..',
      'OGGGEEGGGGGGEEgggGO.',
      'OGGGEGGGGGGGEgggggO.',
      'OGGGGGGGEEGGGGggggO.',
      'OggGGGGEEEEGGGddddO.',
      '.OgggGGGGGGGGddddO..',
      '..OOddddddddddddO...',
      '....OOOOOOOOOOOO....',
      '...OPO........OPO...',
      '....O..........O....',
      '........OPO.........',
      '.........O..........'
    ],
    [
      '.......OOOOOO.......',
      '.....OOGGGGGGGOO....',
      '....OGGWWGGGGGGGO...',
      '...OGGWWGGGGGGGggO..',
      '..OOGGGGGGGGGGgggOO.',
      '.OGGGEEGGGGGGEEgggGO',
      '.OGGGEGGGGGGGEgggggO',
      '.OGGGGGGEEEEGGgggggO',
      '.OggGGGEGGGGEEddddO.',
      '..OgggGGGGGGGGddddO.',
      '...OOddddddddddddO..',
      '.....OOOOOOOOOOOO...',
      '......OPO....OPO....',
      '.......O......O.....',
      '..OPO...............',
      '...O................'
    ]
  ];

  // 2) Dor na Lombar (raio vermelho pulsante 16x18)
  const BACKPAIN_PAL = {
    'O': '#3b0909',
    'R': '#ff3b30',
    'r': '#c01818',
    'Y': '#ffd32a',
    'W': '#ffffff'
  };
  const BACKPAIN_FRAMES = [
    [
      '.......OOOOOO...',
      '......ORRRRRRO..',
      '.....ORRYWWYRO..',
      '....ORRYWWYRO...',
      '...ORRYWWYRO....',
      '..ORRYWWYRO.....',
      '.ORRYWWWWYOOOO..',
      '.ORRYYYYYYRRRRO.',
      '..OOOOOORRYWRO..',
      '.......ORRYWRO..',
      '......ORRYWRO...',
      '.....ORRYWRO....',
      '....ORRYWRO.....',
      '...ORRYrRO......',
      '..ORRrRO........',
      '..ORrRO.........',
      '...ORO..........',
      '....O...........'
    ],
    [
      '....Y..OOOOOO...',
      '......ORRRRRRO..',
      '.....ORRYYYYRO..',
      '....ORRYWWYRO...',
      '...ORRYWWYRO..Y.',
      '..ORRYWWYRO.....',
      '.ORRYWWWWYOOOO..',
      '.ORRWWWWWWYRRRO.',
      '..OOOOOORRYWRO..',
      '..Y....ORRYWRO..',
      '......ORRYWRO...',
      '.....ORRYWRO....',
      '....ORRYWRO..Y..',
      '...ORRYrRO......',
      '..ORRrRO........',
      '..ORrRO.........',
      '...ORO..........',
      '....O...........'
    ]
  ];

  // 3) Bocejo / Sono (nuvem lilás-azulada com Zzz 20x16)
  const SLEEPY_PAL = {
    'O': '#1e1a40',
    'P': '#a29bfe',
    'p': '#6c5ce7',
    'L': '#dcd6ff',
    'W': '#ffffff',
    'E': '#251e54',
    'Z': '#ffeaa7'
  };
  const SLEEPY_FRAMES = [
    [
      '.............ZZZ....',
      '......OOOOO....Z....',
      '....OOPPPPPO..Z.....',
      '...OPPLLPPPPOZZZ....',
      '..OPLPPPPPPPPpO.....',
      '.OOPPPPPPPPPppOO....',
      'OPPPEEEPPPEEEpppO...',
      'OPPPPPPPPPPPPpppO...',
      'OppPPPPOOOPPPpppO...',
      'OppPPPOEEEPPPpppO...',
      '.OppPPPOOOPPPppO....',
      '..OOppppppppppO.....',
      '....OOOOOOOOOO......',
      '................ZZ..',
      '.................Z..',
      '................ZZ..'
    ],
    [
      '..............ZZZ...',
      '......OOOOO.....Z...',
      '....OOPPPPPO...Z....',
      '...OPPLLPPPPO.ZZZ...',
      '..OPLPPPPPPPPpO.....',
      '.OOPPPPPPPPPppOO....',
      'OPPPEEEPPPEEEpppO...',
      'OPPPPPPPPPPPPpppO...',
      'OppPPPPPOOPPPpppO...',
      'OppPPPPOEEPpppppO...',
      '.OppPPPPOOPPPppO....',
      '..OOppppppppppO.....',
      '....OOOOOOOOOO......',
      '...............ZZ...',
      '................Z...',
      '...............ZZ...'
    ]
  ];

  // === CORAÇÕES HUD (12x11) ===
  const HEART_PAL = {
    'O': '#2a0814',
    'R': '#ff385c',
    'r': '#c81d45',
    'W': '#ffb3c1',
    'G': '#4a4663',
    'g': '#2e2b40'
  };
  const HEART_FULL = [
    '..OOO..OOO..',
    '.ORRRROORRO.',
    'ORRWWRRRRRRO',
    'ORWWRRRRRrrO',
    'ORRRRRRRRrrO',
    '.ORRRRRRrrO.',
    '..ORRRRrrO..',
    '...ORRrrO...',
    '....OrrO....',
    '.....OO.....',
    '............'
  ];
  const HEART_EMPTY = [
    '..OOO..OOO..',
    '.OGGGGOOGGO.',
    'OGGGGGGGGGGO',
    'OGGGGGGGGggO',
    'OGGGGGGGGggO',
    '.OGGGGGGggO.',
    '..OGGGGggO..',
    '...OGGggO...',
    '....OggO....',
    '.....OO.....',
    '............'
  ];

  // === TILES 16x16 ESTILO SUPER MARIO WORLD ===
  function buildGroundTile(theme, isTop) {
    const c = createCanvas(16, 16);
    const ctx = c.getContext('2d');
    const palettes = {
      1: {
        dirt: '#c97b3a', dirtDark: '#9e5722', dirtLight: '#e39a54',
        grass: '#38c74a', grassLight: '#7ef266', grassDark: '#1c8c33', outline: '#163b1e'
      },
      2: {
        dirt: '#8e96a8', dirtDark: '#636b7d', dirtLight: '#b3bac9',
        grass: '#2ecc71', grassLight: '#7bed9f', grassDark: '#1e8449', outline: '#1a2f2b'
      },
      3: {
        dirt: '#874c4c', dirtDark: '#5c2e38', dirtLight: '#b36b59',
        grass: '#d48b35', grassLight: '#f7c552', grassDark: '#94521e', outline: '#3b1c1c'
      }
    };
    const p = palettes[theme] || palettes[1];

    // Terra com padrão quadriculado/pedrinha SMW
    ctx.fillStyle = p.dirt;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = p.dirtDark;
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillRect(0, 0, 1, 8);
    ctx.fillRect(8, 8, 1, 8);
    ctx.fillStyle = p.dirtLight;
    ctx.fillRect(2, 2, 4, 2);
    ctx.fillRect(10, 10, 4, 2);
    ctx.fillRect(11, 3, 2, 2);
    ctx.fillRect(3, 11, 2, 2);

    if (isTop) {
      // Grama fofinha estilo Super Mario World com borda ondulada
      ctx.fillStyle = p.outline;
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillStyle = p.grassLight;
      ctx.fillRect(0, 1, 16, 2);
      ctx.fillStyle = p.grass;
      ctx.fillRect(0, 3, 16, 3);
      ctx.fillStyle = p.grassDark;
      ctx.fillRect(0, 5, 16, 1);
      // Ondinhas penduradas
      const drops = [1, 2, 5, 6, 7, 10, 11, 14, 15];
      drops.forEach((x) => {
        ctx.fillStyle = p.grass;
        ctx.fillRect(x, 6, 1, 1);
        ctx.fillStyle = p.outline;
        ctx.fillRect(x, 7, 1, 1);
      });
      // Pequena florzinha na fase 2
      if (theme === 2) {
        ctx.fillStyle = '#ff9ff3';
        ctx.fillRect(4, 2, 2, 2);
        ctx.fillStyle = '#ffeaa7';
        ctx.fillRect(12, 2, 2, 2);
      }
    }
    return c;
  }

  function buildQBlock(frame, used = false) {
    const c = createCanvas(16, 16);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d1a0a';
    ctx.fillRect(0, 0, 16, 16);

    if (used) {
      ctx.fillStyle = '#8c6239';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#a87c4f';
      ctx.fillRect(1, 1, 13, 1);
      ctx.fillRect(1, 1, 1, 13);
      ctx.fillStyle = '#634121';
      ctx.fillRect(1, 14, 14, 1);
      ctx.fillRect(14, 1, 1, 14);
      // Parafusos
      ctx.fillStyle = '#3d2511';
      ctx.fillRect(2, 2, 1, 1);
      ctx.fillRect(13, 2, 1, 1);
      ctx.fillRect(2, 13, 1, 1);
      ctx.fillRect(13, 13, 1, 1);
      return c;
    }

    const golds = ['#ffd32a', '#ffe36e', '#ffbe0b', '#ffd32a'];
    const bg = golds[frame % 4];
    ctx.fillStyle = bg;
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(1, 1, 13, 1);
    ctx.fillRect(1, 1, 1, 13);
    ctx.fillStyle = '#d4820a';
    ctx.fillRect(1, 14, 14, 1);
    ctx.fillRect(14, 1, 1, 14);
    // Parafusos
    ctx.fillStyle = '#6e3f05';
    ctx.fillRect(2, 2, 1, 1);
    ctx.fillRect(13, 2, 1, 1);
    ctx.fillRect(2, 13, 1, 1);
    ctx.fillRect(13, 13, 1, 1);

    // Símbolo "?" com sombra
    const qPixels = [
      [5, 3], [6, 3], [7, 3], [8, 3], [9, 3],
      [4, 4], [5, 4], [9, 4], [10, 4],
      [9, 5], [10, 5],
      [8, 6], [9, 6],
      [7, 7], [8, 7],
      [7, 8], [8, 8],
      [7, 10], [8, 10], [7, 11], [8, 11]
    ];
    ctx.fillStyle = '#8c4a00';
    qPixels.forEach(([x, y]) => ctx.fillRect(x + 1, y + 1, 1, 1));
    ctx.fillStyle = '#ffffff';
    qPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    return c;
  }

  function buildBrickTile(theme) {
    const c = createCanvas(16, 16);
    const ctx = c.getContext('2d');
    const col = theme === 1
      ? ['#d46a33', '#f09459', '#8c3914']
      : theme === 2
      ? ['#577590', '#83a5c2', '#354b5e']
      : ['#a64d5d', '#d17b88', '#662633'];

    ctx.fillStyle = '#241414';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = col[0];
    ctx.fillRect(1, 1, 6, 6);
    ctx.fillRect(8, 1, 7, 6);
    ctx.fillRect(1, 8, 3, 7);
    ctx.fillRect(5, 8, 7, 7);
    ctx.fillRect(13, 8, 2, 7);

    ctx.fillStyle = col[1];
    ctx.fillRect(1, 1, 6, 1);
    ctx.fillRect(8, 1, 7, 1);
    ctx.fillRect(5, 8, 7, 1);

    ctx.fillStyle = col[2];
    ctx.fillRect(1, 6, 6, 1);
    ctx.fillRect(8, 6, 7, 1);
    ctx.fillRect(5, 14, 7, 1);
    return c;
  }

  function buildPlatformTile(theme) {
    const c = createCanvas(16, 16);
    const ctx = c.getContext('2d');
    const col = theme === 1
      ? ['#ff7f50', '#ffb085', '#c44d25']
      : theme === 2
      ? ['#48dbfb', '#a8f0ff', '#0abde3']
      : ['#f7b731', '#ffe082', '#c77c02'];
    ctx.fillStyle = '#1e1624';
    ctx.fillRect(0, 0, 16, 8);
    ctx.fillStyle = col[0];
    ctx.fillRect(0, 1, 16, 6);
    ctx.fillStyle = col[1];
    ctx.fillRect(0, 1, 16, 2);
    ctx.fillStyle = col[2];
    ctx.fillRect(0, 5, 16, 2);
    // Detalhe de rebite SMW
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 3, 2, 1);
    ctx.fillRect(12, 3, 2, 1);
    return c;
  }

  // Máquina / Cabine de Ultrassom (32x34)
  function buildUltrasoundMachine(frame) {
    const c = createCanvas(32, 34);
    const ctx = c.getContext('2d');

    // Rodinhas e base
    ctx.fillStyle = '#1c2433';
    ctx.fillRect(6, 30, 5, 4);
    ctx.fillRect(21, 30, 5, 4);
    ctx.fillStyle = '#7f8fa6';
    ctx.fillRect(7, 31, 3, 2);
    ctx.fillRect(22, 31, 3, 2);

    // Corpo principal (carrinho clínico azul/branco fofo)
    ctx.fillStyle = '#1c2433';
    ctx.fillRect(4, 14, 24, 17);
    ctx.fillStyle = '#eef5ff';
    ctx.fillRect(5, 15, 22, 15);
    ctx.fillStyle = '#c8d6e5';
    ctx.fillRect(22, 15, 5, 15);
    ctx.fillRect(5, 26, 22, 4);

    // Teclado / painel de controle
    ctx.fillStyle = '#34495e';
    ctx.fillRect(6, 17, 15, 4);
    ctx.fillStyle = '#48dbfb';
    ctx.fillRect(7, 18, 3, 2);
    ctx.fillStyle = '#ff6b81';
    ctx.fillRect(12, 18, 2, 2);
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(16, 18, 3, 2);

    // Coraçãozinho no gabinete
    ctx.fillStyle = '#ff6b81';
    ctx.fillRect(11, 23, 2, 2);
    ctx.fillRect(14, 23, 2, 2);
    ctx.fillRect(12, 24, 3, 2);
    ctx.fillRect(13, 26, 1, 1);

    // Suporte e Monitor
    ctx.fillStyle = '#1c2433';
    ctx.fillRect(13, 11, 6, 4);
    ctx.fillRect(5, 1, 22, 12);
    ctx.fillStyle = '#dfe6e9';
    ctx.fillRect(6, 2, 20, 10);

    // Tela do monitor (preta com onda de ultrassom ciano/verde piscando!)
    ctx.fillStyle = '#071c21';
    ctx.fillRect(8, 3, 16, 8);
    ctx.fillStyle = frame === 0 ? '#00f5d4' : '#48dbfb';
    // Cone do ultrassom
    ctx.fillRect(14, 4, 4, 1);
    ctx.fillRect(12, 5, 8, 1);
    ctx.fillRect(11, 6, 10, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 6, 4, 2); // mini silhueta do Bruno!

    // LED indicador no topo
    ctx.fillStyle = frame === 0 ? '#2ecc71' : '#ffe66d';
    ctx.fillRect(22, 4, 2, 2);

    // Transdutor na lateral
    ctx.fillStyle = '#2f3640';
    ctx.fillRect(27, 16, 3, 5);
    ctx.fillStyle = '#48dbfb';
    ctx.fillRect(28, 15, 2, 2);

    return c;
  }

  // Portal de fim de fase (Fases 1 e 2) 48x64
  function buildGoalArch() {
    const c = createCanvas(48, 64);
    const ctx = c.getContext('2d');
    // Postes listrados estilo SMW
    const drawPost = (x) => {
      ctx.fillStyle = '#1d1c2e';
      ctx.fillRect(x, 8, 8, 56);
      for (let y = 9; y < 63; y += 6) {
        ctx.fillStyle = ((y - 9) / 6) % 2 === 0 ? '#ffffff' : '#ff5c8a';
        ctx.fillRect(x + 1, y, 6, 5);
      }
      // Bolinha dourada no topo
      ctx.fillStyle = '#2d1a0a';
      ctx.fillRect(x - 1, 2, 10, 7);
      ctx.fillStyle = '#ffd32a';
      ctx.fillRect(x, 3, 8, 5);
      ctx.fillStyle = '#fff9c4';
      ctx.fillRect(x + 1, 4, 3, 2);
    };
    drawPost(4);
    drawPost(36);

    // Faixa superior
    ctx.fillStyle = '#1d1c2e';
    ctx.fillRect(10, 12, 28, 11);
    ctx.fillStyle = '#48dbfb';
    ctx.fillRect(11, 13, 26, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(13, 16, 22, 3);

    // Bandeirinhas
    const colors = ['#ff6b81', '#ffe66d', '#7bed9f', '#70a1ff'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(13 + i * 6, 23, 4, 4);
      ctx.fillRect(14 + i * 6, 27, 2, 2);
    }
    return c;
  }

  // Prédio da MATERNIDADE (112x96)
  function buildMaternityBuilding() {
    const c = createCanvas(112, 96);
    const ctx = c.getContext('2d');

    // Contorno externo
    ctx.fillStyle = '#241a33';
    ctx.fillRect(6, 16, 100, 80);

    // Parede principal creme/rosa clarinho acolhedor
    ctx.fillStyle = '#fff4e6';
    ctx.fillRect(8, 18, 96, 76);
    ctx.fillStyle = '#f2dec9';
    ctx.fillRect(92, 18, 12, 76);
    ctx.fillRect(8, 86, 96, 8);

    // Telhado azul/coral charmoso
    ctx.fillStyle = '#241a33';
    ctx.fillRect(2, 10, 108, 10);
    ctx.fillStyle = '#ff6b81';
    ctx.fillRect(4, 12, 104, 6);
    ctx.fillStyle = '#ff9eb0';
    ctx.fillRect(4, 12, 104, 2);

    // Placa no topo com cruz vermelha + coração
    ctx.fillStyle = '#241a33';
    ctx.fillRect(28, 0, 56, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, 2, 52, 10);
    // Cruz vermelha à esquerda e à direita
    const drawCross = (cx, cy) => {
      ctx.fillStyle = '#ff3b30';
      ctx.fillRect(cx + 2, cy, 2, 6);
      ctx.fillRect(cx, cy + 2, 6, 2);
    };
    drawCross(33, 4);
    drawCross(73, 4);

    // Mini coração no centro da placa
    ctx.fillStyle = '#ff5c8a';
    ctx.fillRect(53, 4, 2, 2);
    ctx.fillRect(57, 4, 2, 2);
    ctx.fillRect(53, 5, 6, 2);
    ctx.fillRect(54, 7, 4, 2);
    ctx.fillRect(55, 9, 2, 1);

    // Faixa "MATERNIDADE" (desenhada no canvas principal em texto nítido, aqui fazemos a plaquinha)
    ctx.fillStyle = '#2e86de';
    ctx.fillRect(16, 23, 80, 13);
    ctx.fillStyle = '#1b4f8c';
    ctx.fillRect(16, 34, 80, 2);

    // Janelas iluminadas aconchegantes (2 andares)
    const drawWindow = (x, y) => {
      ctx.fillStyle = '#241a33';
      ctx.fillRect(x, y, 16, 16);
      ctx.fillStyle = '#ffeaa7';
      ctx.fillRect(x + 2, y + 2, 12, 12);
      ctx.fillStyle = '#fff9db';
      ctx.fillRect(x + 3, y + 3, 5, 5);
      // Divisórias
      ctx.fillStyle = '#241a33';
      ctx.fillRect(x + 7, y + 2, 2, 12);
      ctx.fillRect(x + 2, y + 7, 12, 2);
    };
    drawWindow(16, 42);
    drawWindow(80, 42);
    drawWindow(16, 64);
    drawWindow(80, 64);

    // Toldo da entrada
    ctx.fillStyle = '#241a33';
    ctx.fillRect(36, 54, 40, 8);
    for (let x = 38; x < 74; x += 6) {
      ctx.fillStyle = ((x - 38) / 6) % 2 === 0 ? '#48dbfb' : '#ffffff';
      ctx.fillRect(x, 56, 6, 4);
    }

    // Porta dupla acolhedora iluminada
    ctx.fillStyle = '#241a33';
    ctx.fillRect(42, 62, 28, 34);
    ctx.fillStyle = '#74b9ff';
    ctx.fillRect(44, 64, 11, 30);
    ctx.fillRect(57, 64, 11, 30);
    ctx.fillStyle = '#c7ecff';
    ctx.fillRect(46, 66, 4, 10);
    ctx.fillRect(59, 66, 4, 10);
    // Maçanetas douradas
    ctx.fillStyle = '#ffd32a';
    ctx.fillRect(53, 78, 2, 4);
    ctx.fillRect(57, 78, 2, 4);

    // Vasinhos com flores na entrada
    const drawPot = (x) => {
      ctx.fillStyle = '#c45b2d';
      ctx.fillRect(x, 86, 8, 8);
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(x + 1, 82, 6, 4);
      ctx.fillStyle = '#ff6b81';
      ctx.fillRect(x + 2, 80, 2, 2);
      ctx.fillStyle = '#ffe66d';
      ctx.fillRect(x + 5, 81, 2, 2);
    };
    drawPot(32);
    drawPot(72);

    return c;
  }

  // Pré-compilar todo o atlas de sprites
  const Sprites = {
    marina: {}, // marina[stage][pose][dir] ('R' | 'L')
    marinaStar: {}, // marinaStar[colorIdx][stage][pose][dir]
    danilo: {}, // danilo[pose][dir]
    coin: [],
    pacifier: null,
    bottle: null,
    icecream: null,
    pizza: null,
    massage: null,
    nausea: [],
    backpain: [],
    sleepy: [],
    heartFull: null,
    heartEmpty: null,
    tiles: {},
    qblock: [],
    qblockUsed: null,
    ultrasound: [],
    goalArch: null,
    maternity: null,

    init() {
      const poses = ['idle', 'walk1', 'walk2', 'jump', 'fall', 'backpain', 'happy', 'vomit', 'sleep'];
      for (let stage = 0; stage < 4; stage++) {
        this.marina[stage] = {};
        for (const pose of poses) {
          const mat = buildMarinaMatrix(stage, pose);
          this.marina[stage][pose] = {
            R: renderMatrix(mat, MARINA_PALETTE, false),
            L: renderMatrix(mat, MARINA_PALETTE, true)
          };
        }
      }

      // Paletas cintilantes para Desejo de Grávida (Invencibilidade)
      for (let c = 0; c < MARINA_STAR_PALETTES.length; c++) {
        this.marinaStar[c] = {};
        for (let stage = 0; stage < 4; stage++) {
          this.marinaStar[c][stage] = {};
          for (const pose of poses) {
            const mat = buildMarinaMatrix(stage, pose);
            this.marinaStar[c][stage][pose] = {
              R: renderMatrix(mat, MARINA_STAR_PALETTES[c], false),
              L: renderMatrix(mat, MARINA_STAR_PALETTES[c], true)
            };
          }
        }
      }

      const dPoses = ['idle', 'wave', 'water', 'massage'];
      for (const pose of dPoses) {
        const mat = buildDaniloMatrix(pose);
        this.danilo[pose] = {
          L: renderMatrix(mat, DANILO_PALETTE, false),
          R: renderMatrix(mat, DANILO_PALETTE, true)
        };
      }

      this.coin = COIN_FRAMES.map((m) => renderMatrix(m, COIN_PAL));
      this.pacifier = renderMatrix(PACIFIER_MATRIX, PACIFIER_PAL);
      this.bottle = renderMatrix(BOTTLE_MATRIX, BOTTLE_PAL);
      this.icecream = renderMatrix(ICECREAM_MATRIX, ICECREAM_PAL);
      this.pizza = renderMatrix(PIZZA_MATRIX, PIZZA_PAL);
      this.massage = renderMatrix(MASSAGE_MATRIX, MASSAGE_PAL);

      this.nausea = NAUSEA_FRAMES.map((m) => renderMatrix(m, NAUSEA_PAL));
      this.backpain = BACKPAIN_FRAMES.map((m) => renderMatrix(m, BACKPAIN_PAL));
      this.sleepy = SLEEPY_FRAMES.map((m) => renderMatrix(m, SLEEPY_PAL));

      this.heartFull = renderMatrix(HEART_FULL, HEART_PAL);
      this.heartEmpty = renderMatrix(HEART_EMPTY, HEART_PAL);

      for (let t = 1; t <= 3; t++) {
        this.tiles[t] = {
          groundTop: buildGroundTile(t, true),
          groundFill: buildGroundTile(t, false),
          brick: buildBrickTile(t),
          platform: buildPlatformTile(t)
        };
      }

      for (let f = 0; f < 4; f++) {
        this.qblock.push(buildQBlock(f, false));
      }
      this.qblockUsed = buildQBlock(0, true);
      this.ultrasound = [buildUltrasoundMachine(0), buildUltrasoundMachine(1)];
      this.goalArch = buildGoalArch();
      this.maternity = buildMaternityBuilding();
    },

    // Desenho pixel-art do Ultrassom do Bruno (no pop-up estilo SNES)
    drawBrunoUltrasound(ctx, x, y, w, h, stage, time) {
      // Fundo preto-azulado de monitor de ultrassom
      ctx.fillStyle = '#040d14';
      ctx.fillRect(x, y, w, h);

      // Leque / cone de ultrassom
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 4);
      ctx.lineTo(x + 8, y + h - 6);
      ctx.lineTo(x + w - 8, y + h - 6);
      ctx.closePath();
      ctx.clip();

      const grad = ctx.createRadialGradient(x + w / 2, y + 6, 4, x + w / 2, y + h / 2, h);
      grad.addColorStop(0, '#133b4a');
      grad.addColorStop(0.65, '#0a222d');
      grad.addColorStop(1, '#041017');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Ruído sutil de ultrassom (pixels cinza-ciano)
      ctx.fillStyle = 'rgba(130, 225, 245, 0.08)';
      for (let i = 0; i < 65; i++) {
        const px = x + ((i * 37 + Math.floor(time * 20)) % w);
        const py = y + ((i * 23 + Math.floor(time * 13)) % h);
        ctx.fillRect(px, py, 2, 1);
      }

      // Silhueta do bebê Bruno evoluindo conforme o estágio (1, 2, 3)!
      const cx = Math.floor(x + w / 2);
      const cy = Math.floor(y + h / 2 + 4 + Math.sin(time * 2.5) * 1.5);

      if (stage <= 1) {
        // 1º Trimestre: feijãozinho fofo com coração piscando!
        ctx.fillStyle = '#9be7f5';
        ctx.fillRect(cx - 10, cy - 7, 14, 12);
        ctx.fillRect(cx - 6, cy + 3, 14, 10);
        ctx.fillStyle = '#dffaff';
        ctx.fillRect(cx - 8, cy - 5, 10, 8);
        ctx.fillRect(cx - 2, cy + 4, 8, 6);
        // Coraçãozinho piscando
        if (Math.floor(time * 6) % 2 === 0) {
          ctx.fillStyle = '#ff6b81';
          ctx.fillRect(cx - 1, cy + 1, 4, 4);
        }
      } else if (stage === 2) {
        // 2º Trimestre (Morfológico): perfil do bebê com cabecinha, bracinho acenando e pezinho!
        ctx.fillStyle = '#8adcf0';
        // Cabeça
        ctx.fillRect(cx - 18, cy - 14, 18, 16);
        // Corpinho
        ctx.fillRect(cx - 4, cy - 4, 20, 14);
        // Bracinho acenando
        const wave = Math.floor(Math.sin(time * 5) * 2);
        ctx.fillRect(cx - 2, cy - 12 + wave, 6, 8);
        // Pezinho fofo!
        ctx.fillRect(cx + 14, cy + 2, 8, 6);
        ctx.fillRect(cx + 18, cy - 2, 5, 5);
        // Highlights brancos
        ctx.fillStyle = '#e5fbff';
        ctx.fillRect(cx - 15, cy - 11, 12, 10);
        ctx.fillRect(cx - 1, cy - 1, 13, 8);
        // Olhinho fechado fofo
        ctx.fillStyle = '#0d2b38';
        ctx.fillRect(cx - 13, cy - 6, 4, 2);
      } else {
        // 3º Trimestre: rostinho gordinho pronto para nascer!
        ctx.fillStyle = '#8adcf0';
        ctx.fillRect(cx - 18, cy - 18, 32, 28);
        ctx.fillRect(cx - 12, cy + 8, 24, 12);
        ctx.fillStyle = '#e8fcff';
        ctx.fillRect(cx - 14, cy - 14, 24, 20);
        ctx.fillRect(cx - 8, cy + 9, 16, 8);
        // Bochechas e sorriso
        ctx.fillStyle = '#0c2c3a';
        ctx.fillRect(cx - 9, cy - 6, 5, 2); // olho E
        ctx.fillRect(cx + 2, cy - 6, 5, 2); // olho D
        ctx.fillRect(cx - 3, cy - 1, 4, 2); // narizinho
        ctx.fillRect(cx - 5, cy + 3, 8, 2); // sorrisinho
        // Mãozinha perto do rosto
        ctx.fillStyle = '#b4effa';
        ctx.fillRect(cx + 10, cy - 2, 7, 8);
      }

      // Linha de varredura do ultrassom
      const scanY = y + ((Math.floor(time * 55)) % h);
      ctx.fillStyle = 'rgba(0, 245, 212, 0.28)';
      ctx.fillRect(x, scanY, w, 2);

      ctx.restore();

      // Moldura + linha ECG de batimento cardíaco no rodapé do monitor
      ctx.strokeStyle = '#3ad6e8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

      // Onda cardíaca (ECG)
      ctx.fillStyle = '#00f5d4';
      const ecgY = y + h - 8;
      for (let i = 0; i < w - 12; i += 2) {
        const phase = (i + Math.floor(time * 40)) % 36;
        let dy = 0;
        if (phase === 14) dy = -3;
        else if (phase === 16) dy = -8;
        else if (phase === 18) dy = 3;
        else if (phase === 20) dy = -2;
        ctx.fillRect(x + 6 + i, ecgY + dy, 2, 2);
      }
    },

    // Cena especial em pixel art: Marina + Danilo (baseados nas fotos reais!) segurando o bebê Bruno
    drawFamilyPortrait(ctx, cx, cy, time) {
      const bob = Math.round(Math.sin(time * 2.5));
      ctx.save();
      ctx.translate(Math.floor(cx), Math.floor(cy + bob));

      const px = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
      };

      // === DANILO (à direita: cabelo preto com topete, óculos escuros com haste marrom,
      // bigode marcado + barba rala, sorrisão branco e camisa social branca!) ===
      // Cabelo preto volumoso com topete jogado para o lado
      px(6, -20, 12, 3, '#171721');
      px(5, -18, 14, 5, '#171721');
      px(8, -19, 7, 2, '#383a50'); // brilho do topete
      px(17, -14, 2, 5, '#171721'); // lateral direita
      // Orelha com fonezinho/detalhe natural
      px(18, -11, 2, 3, '#c4865c');
      // Rosto bronzeado
      px(6, -13, 12, 10, '#d6996e');
      px(16, -13, 2, 9, '#b87c54');
      // Barba curta contornando mandíbula e queixo
      px(6, -6, 12, 3, '#523b2f');
      px(7, -4, 10, 2, '#36261e');
      // Sobrancelhas e olhos expressivos (sem óculos!)
      px(7, -12, 3, 1, '#171721'); // sobrancelha E
      px(13, -12, 3, 1, '#171721'); // sobrancelha D
      px(8, -10, 2, 2, '#1a1520');  // olho E
      px(13, -10, 2, 2, '#1a1520'); // olho D
      px(9, -10, 1, 1, '#ffffff');  // brilho olho E
      px(14, -10, 1, 1, '#ffffff'); // brilho olho D
      // Bigode bem marcado + sorrisão largo branco!
      px(8, -7, 7, 1, '#171721');
      px(7, -6, 2, 1, '#171721');
      px(14, -6, 2, 1, '#171721');
      px(9, -6, 5, 2, '#ffffff');
      px(9, -5, 5, 1, '#f2d9d0');
      // Pescoço e Camisa Social Branca com gola aberta em V!
      px(9, -3, 5, 2, '#c4865c');
      px(4, -2, 17, 17, '#f5f8fc');
      px(17, -2, 4, 17, '#c5d2e0'); // sombra camisa
      px(10, -2, 3, 4, '#d6996e');  // gola aberta V
      px(9, -2, 1, 3, '#c5d2e0');   // lapela E
      px(13, -2, 1, 3, '#c5d2e0');  // lapela D
      px(11, 4, 1, 1, '#b0bfd4');   // botão camisa
      px(11, 8, 1, 1, '#b0bfd4');
      // Braço abraçando + relógio marrom no pulso
      px(-2, 2, 9, 4, '#f5f8fc');
      px(-2, 5, 9, 1, '#c5d2e0');
      px(-3, 2, 1, 4, '#6e452b'); // relógio marrom
      px(-5, 3, 2, 3, '#d6996e');

      // === MARINA (à esquerda: cabelo castanho longo ondulado repartido de lado,
      // óculos escuros estilosos, sorrisão aberto, colar com pingente e blusa nude/clara!) ===
      // Cabelo longo ondulado descendo abundante pelos ombros (igual às fotos!)
      px(-23, -16, 17, 18, '#472515');
      px(-24, -10, 5, 16, '#472515'); // mechas longas onduladas à esquerda
      px(-22, -12, 2, 5, '#7c472b');  // reflexo mel nas ondas
      px(-23, -4, 2, 6, '#7c472b');
      px(-21, -18, 13, 4, '#472515'); // topo do cabelo
      px(-19, -17, 7, 2, '#7c472b');  // brilho no topo
      // Rosto claro-dourado (testa natural e cabelo repartido de lado)
      px(-18, -14, 11, 11, '#fbd0b6');
      px(-18, -14, 3, 2, '#472515');  // repartição lateral
      px(-8, -14, 2, 5, '#472515');   // mecha direita
      // Sobrancelhas e olhos expressivos (sem óculos!)
      px(-16, -12, 3, 1, '#472515'); // sobrancelha E
      px(-11, -12, 3, 1, '#472515'); // sobrancelha D
      px(-15, -10, 2, 2, '#241822'); // olho E
      px(-10, -10, 2, 2, '#241822'); // olho D
      px(-14, -10, 1, 1, '#ffffff'); // brilho olho E
      px(-9, -10, 1, 1, '#ffffff');  // brilho olho D
      // Bochechas rosadas e sorrisão aberto luminoso!
      px(-17, -7, 2, 1, '#f58f9b');
      px(-9, -7, 2, 1, '#f58f9b');
      px(-15, -6, 6, 2, '#ffffff');   // sorriso branco aberto
      px(-15, -7, 6, 1, '#d94c6a');   // lábio superior
      // Pescoço + colarzinho com pingente claro (Foto 3)
      px(-14, -3, 4, 2, '#dfa486');
      // Blusa nude/rosê-claro (Foto 1) com decote suave e pingente
      px(-20, -2, 16, 17, '#e8bca8');
      px(-20, -2, 4, 17, '#c58f7a');  // sombra blusa
      px(-16, -2, 7, 3, '#fbd0b6');   // colo
      px(-13, 0, 2, 2, '#ffffff');    // pingente perolado do colar!
      px(-19, 10, 15, 5, '#f7efd8');  // começo da saia creme!
      // Braço segurando o bebê + relógio dourado no pulso
      px(-15, 3, 13, 4, '#fbd0b6');
      px(-10, 3, 2, 4, '#f5d056');    // relógio dourado da Marina!

      // === BEBÊ BRUNO (no centro, no colo dos pais!) ===
      // Cueiro / mantinha azul-bebê e amarela clarinha
      px(-7, 0, 14, 12, '#74b9ff');
      px(-6, 1, 12, 10, '#a8e6ff');
      px(-5, 8, 10, 3, '#ffeaa7'); // dobrinha fofa
      // Cabecinha do Bruno
      px(-4, -5, 8, 7, '#ffe0c8');
      // Cabelinho escuro espetadinho fofo!
      px(-2, -7, 3, 2, '#241c1a');
      px(1, -6, 2, 1, '#241c1a');
      // Olhinhos fechadinhos sorrindo + bochechinhas rosadas!
      px(-3, -2, 2, 1, '#231424');
      px(1, -2, 2, 1, '#231424');
      px(-4, -1, 2, 1, '#ff8fa3');
      px(2, -1, 2, 1, '#ff8fa3');
      px(-1, 0, 2, 1, '#e84393');

      // Coraçãozinho flutuando acima do Bruno!
      const heartY = -24 + Math.round(Math.sin(time * 5) * 2);
      px(-2, heartY, 2, 2, '#ff4d6d');
      px(1, heartY, 2, 2, '#ff4d6d');
      px(-2, heartY + 1, 5, 2, '#ff4d6d');
      px(-1, heartY + 3, 3, 1, '#ff4d6d');
      px(0, heartY + 4, 1, 1, '#ff4d6d');
      px(-1, heartY + 1, 1, 1, '#ffb3c1');

      ctx.restore();
    },

    // =====================================================================
    // CACHORRINHA SPITZ ALEMÃO LARANJA (Pixel Art 16-bit com lacinho fofo!)
    // =====================================================================
    drawOrangeSpitz(ctx, x, y, time, scale = 2) {
      const hop = Math.abs(Math.sin(time * 5.5)) > 0.72 ? -2 : 0;
      const tailWag = Math.floor(time * 10) % 2;
      ctx.save();
      ctx.translate(Math.floor(x), Math.floor(y + hop));

      const px = (gx, gy, gw, gh, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(gx * scale, gy * scale, gw * scale, gh * scale);
      };

      // Sombra no chão/tapete
      ctx.fillStyle = 'rgba(20, 14, 34, 0.25)';
      ctx.fillRect(2 * scale, (14 - hop / scale) * scale, 13 * scale, 2 * scale);

      // Rabinho super peludo enrolado sobre as costas (abanando!)
      px(11 + tailWag, 3, 4, 4, '#e67e22');
      px(12 + tailWag, 2, 3, 3, '#ffbe55');
      px(13 + tailWag, 4, 2, 2, '#ffe0a8');

      // Corpinho fofo e peludo laranja-dourado
      px(5, 7, 8, 6, '#e67e22');
      px(6, 7, 6, 4, '#f39c12');
      // Jubinha/peitinho bem fofo creme-claro característico da Spitz!
      px(3, 7, 4, 5, '#ffe0a8');
      px(4, 8, 3, 3, '#fff3d6');

      // Patinhas fofinhas creme-claras
      const step = Math.floor(time * 6) % 2;
      px(4, 12, 2, 3 - step, '#ffe0a8');
      px(7, 12, 2, 2 + step, '#ffd08a');
      px(10, 12, 2, 3 - step, '#ffe0a8');
      px(12, 12, 2, 2 + step, '#ffd08a');

      // Cabeça redondinha fofa de Spitz Alemão (olhando para a esquerda/família!)
      px(1, 2, 8, 6, '#f39c12');
      px(2, 1, 6, 2, '#ffbe55');
      px(0, 4, 2, 3, '#ffbe55'); // bochecha fofa peluda
      px(7, 4, 2, 3, '#e67e22');

      // Orelhinhas pontudas laranjas
      px(2, 0, 2, 2, '#d35400');
      px(2, 1, 1, 1, '#ffb3c1');
      px(6, 0, 2, 2, '#d35400');
      px(7, 1, 1, 1, '#ffb3c1');

      // Lacinho rosa fofo na orelhinha (cachorrinha!)
      px(5, 0, 1, 1, '#ff4d6d');
      px(6, -1, 2, 1, '#ff85a1');
      px(7, 0, 1, 1, '#ff4d6d');

      // Rostinho creme fofo, olhinhos pretos brilhantes, focinho e linguinha feliz!
      px(2, 4, 5, 3, '#ffe8be');
      px(2, 4, 1, 1, '#1a141c'); // olho E
      px(5, 4, 1, 1, '#1a141c'); // olho D
      px(3, 5, 2, 1, '#1a141c'); // focinho pretinho
      if (Math.floor(time * 4) % 2 === 0) {
        px(3, 6, 2, 2, '#ff6b81'); // linguinha rosa feliz!
      } else {
        px(3, 6, 2, 1, '#ff6b81');
      }

      // Coraçãozinho flutuando em cima da cachorrinha!
      const hy = -5 + Math.round(Math.sin(time * 6) * 1.5);
      px(3, hy, 1, 1, '#ff4d6d');
      px(5, hy, 1, 1, '#ff4d6d');
      px(3, hy + 1, 3, 1, '#ff4d6d');
      px(4, hy + 2, 1, 1, '#ff4d6d');

      ctx.restore();
    },

    // =====================================================================
    // CENA 1 DA CUTSCENE FINAL: SALA DE PARTO (PARTO NORMAL + EQUIPE MÉDICA)
    // =====================================================================
    drawDeliveryRoomScene(ctx, W, H, sceneTime, born = false, bornTimer = 0, pushPower = 0) {
      const inArms = born && bornTimer >= 2.2;

      // 1) Parede e piso da sala de parto hospitalar 16-bit
      ctx.fillStyle = '#d4f1ee';
      ctx.fillRect(0, 0, W, 178);
      ctx.fillStyle = '#9dd9d2';
      ctx.fillRect(0, 118, W, 60);
      ctx.fillStyle = '#6ec2b8';
      ctx.fillRect(0, 116, W, 3);

      // Piso quadriculado limpinho
      for (let y = 178; y < H; y += 16) {
        for (let x = 0; x < W; x += 16) {
          const alt = ((x / 16) + (y / 16)) % 2 === 0;
          ctx.fillStyle = alt ? '#eef6f7' : '#d8eaec';
          ctx.fillRect(x, y, 16, 16);
        }
      }

      // Relógio e armário de centro obstétrico na parede
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(24, 24, 26, 26);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(26, 26, 22, 22);
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(36, 30, 2, 8);
      ctx.fillRect(36, 36, 7, 2);

      // Monitor cardíaco / fetal com onda ECG viva na parede (esquerda)
      ctx.fillStyle = '#1e272e';
      ctx.fillRect(58, 56, 62, 44);
      ctx.fillStyle = '#071c21';
      ctx.fillRect(62, 60, 54, 34);
      ctx.fillStyle = '#00f5d4';
      for (let i = 0; i < 48; i += 2) {
        const ph = (i + Math.floor(sceneTime * 38)) % 24;
        let dy = 0;
        if (ph === 10) dy = -4;
        else if (ph === 12) dy = -11;
        else if (ph === 14) dy = 4;
        ctx.fillRect(65 + i, 80 + dy, 2, 2);
      }
      ctx.fillStyle = '#ff6b81';
      ctx.fillRect(104, 64, 6, 5); // coração no monitor
      // Suporte do monitor
      ctx.fillStyle = '#576574';
      ctx.fillRect(86, 100, 6, 78);
      ctx.fillRect(74, 174, 30, 5);

      // Foco cirúrgico (luminária redonda do teto com feixe de luz!)
      ctx.fillStyle = '#576574';
      ctx.fillRect(246, 0, 12, 18);
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(220, 16, 64, 14);
      ctx.fillStyle = '#dff9fb';
      ctx.fillRect(224, 20, 56, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(230, 24, 44, 6);
      // Cone de luz suave sobre a maca de parto
      ctx.fillStyle = 'rgba(255, 253, 224, 0.16)';
      ctx.beginPath();
      ctx.moveTo(224, 30);
      ctx.lineTo(280, 30);
      ctx.lineTo(356, 195);
      ctx.lineTo(148, 195);
      ctx.closePath();
      ctx.fill();

      // Berço aquecido do recém-nascido (à direita)
      ctx.fillStyle = '#34495e';
      ctx.fillRect(410, 122, 68, 58);
      ctx.fillStyle = '#eef5ff';
      ctx.fillRect(413, 125, 62, 42);
      ctx.fillStyle = '#74b9ff';
      ctx.fillRect(416, 128, 56, 14); // colchãozinho azul pronto!
      ctx.fillStyle = '#ffeaa7';
      ctx.fillRect(422, 130, 18, 10); // mantinha dobrada
      // Luzinha aquecedora em cima do berço
      ctx.fillStyle = '#576574';
      ctx.fillRect(466, 74, 6, 50);
      ctx.fillRect(424, 72, 48, 8);
      ctx.fillStyle = 'rgba(255, 210, 120, 0.25)';
      ctx.fillRect(420, 80, 50, 44);

      // Helper para desenhar membro da equipe médica (scrub verde-cirúrgico, touca e máscara!)
      const drawMedic = (mx, my, hairCol, skinCol, facingLeft, cheer, isFemale = false) => {
        const px = (gx, gy, gw, gh, c) => {
          ctx.fillStyle = c;
          const drawX = facingLeft ? mx + (16 - gx - gw) * 2 : mx + gx * 2;
          ctx.fillRect(drawX, my + gy * 2, gw * 2, gh * 2);
        };
        const armUp = cheer && Math.floor(sceneTime * 6) % 2 === 0;
        // Cabelo feminino longo / rabo de cavalo saindo atrás da touca cirúrgica!
        if (isFemale) {
          px(1, 2, 3, 9, hairCol);
          px(0, 5, 2, 6, hairCol);
          px(2, 3, 1, 2, '#ff85a1'); // elastiquinho/prendedor fofo
        }
        // Touca cirúrgica (verde-água ou com toque rosado para a Dra. Rafaela!)
        px(4, 0, 8, 3, isFemale ? '#26c6da' : '#1abc9c');
        px(5, 0, 6, 1, isFemale ? '#80deea' : '#55efc4');
        if (isFemale) {
          px(6, 1, 2, 1, '#ff85a1'); // detalhezinho delicado na touca
        }
        // Rosto + olhos + máscara cirúrgica branca/azul
        px(4, 3, 8, 6, skinCol);
        px(3, 3, 2, 4, hairCol);
        if (isFemale) {
          // Mecha frontal delicada + cílios suaves
          px(4, 3, 3, 1, hairCol);
          px(6, 4, 1, 1, '#1e272e');
        }
        px(7, 4, 2, 2, '#1e272e'); // olho
        px(10, 4, 1, 2, '#1e272e');
        px(6, 6, 6, 3, '#dff9fb'); // máscara cirúrgica
        px(6, 7, 6, 1, '#7ed6df');
        // Jaleco / scrub cirúrgico
        px(3, 9, 10, 11, '#16a085');
        px(4, 9, 7, 9, '#1abc9c');
        px(7, 9, 2, 2, skinCol); // gola V
        if (isFemale) {
          // Pequeno crachá/coraçãozinho no jaleco da Dra. Rafa
          px(5, 12, 2, 2, '#ff85a1');
        }
        // Braços
        if (armUp) {
          px(1, 5, 2, 6, '#1abc9c');
          px(1, 3, 2, 2, skinCol);
          px(13, 5, 2, 6, '#1abc9c');
          px(13, 3, 2, 2, skinCol);
        } else {
          px(1, 10, 2, 6, '#16a085');
          px(13, 10, 3, 3, '#1abc9c');
          px(15, 11, 2, 2, skinCol); // mãos auxiliando!
        }
        // Calça cirúrgica + sapato branco
        px(4, 20, 3, 7, '#0e6655');
        px(9, 20, 3, 7, '#0e6655');
        px(3, 27, 4, 2, '#ffffff');
        px(9, 27, 4, 2, '#ffffff');
      };

      // Enfermeira obstetra atrás da maca apoiando
      drawMedic(226, 98, '#5a2d1c', '#f5c7a3', false, born, true);
      // Pediatra junto ao berço aquecido à direita
      drawMedic(374, 116, '#2c2c38', '#e8b392', true, born, false);

      // === DANILO (ao lado da Marina segurando a mão dela com carinho!) ===
      const drawDaniloDelivery = (dx, dy) => {
        const px = (gx, gy, gw, gh, c) => {
          ctx.fillStyle = c;
          ctx.fillRect(dx + gx * 2, dy + gy * 2, gw * 2, gh * 2);
        };
        const cheer = born && Math.floor(sceneTime * 5) % 2 === 0;
        // Topete preto do Danilo + touca cirúrgica azul de acompanhante!
        px(4, -1, 9, 3, '#48dbfb');
        px(5, 1, 8, 2, '#171721'); // franjinha/topete aparecendo!
        // Rosto bronzeado (sem óculos!) + bigode marcado + barba curta
        px(4, 3, 9, 7, '#d6996e');
        px(5, 7, 8, 3, '#523b2f');
        px(8, 5, 2, 2, '#171721'); // olho
        px(9, 5, 1, 1, '#ffffff');
        px(9, 7, 3, 1, '#171721'); // bigode marcado!
        px(9, 8, 3, 1, '#ffffff'); // sorriso emocionado!
        // Avental azul-claro de acompanhante sobre camisa branca
        px(3, 10, 10, 11, '#74b9ff');
        px(5, 10, 6, 9, '#a8e6ff');
        px(7, 10, 2, 2, '#ffffff');
        // Braço segurando a mão da Marina ou comemorando!
        if (cheer) {
          px(1, 5, 2, 6, '#74b9ff');
          px(1, 3, 2, 2, '#d6996e');
          px(13, 10, 4, 3, '#74b9ff');
          px(16, 11, 2, 2, '#d6996e');
        } else {
          px(13, 12, 5, 3, '#74b9ff');
          px(17, 13, 3, 2, '#d6996e'); // segurando a mão da Marina!
        }
        // Calça preta
        px(4, 21, 3, 7, '#232630');
        px(9, 21, 3, 7, '#232630');
        px(4, 28, 4, 2, '#ffffff');
        px(9, 28, 4, 2, '#ffffff');
      };
      drawDaniloDelivery(136, 114);

      // === MACA / CAMA DE PARTO NORMAL + MARINA ===
      // Pernas metálicas da maca
      ctx.fillStyle = '#576574';
      ctx.fillRect(178, 166, 8, 22);
      ctx.fillRect(284, 166, 8, 22);
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(176, 186, 12, 5);
      ctx.fillRect(282, 186, 12, 5);
      // Base e colchão branco da maca
      ctx.fillStyle = '#34495e';
      ctx.fillRect(168, 152, 134, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(172, 144, 126, 12);
      // Encosto inclinado (posição de parto normal!) + travesseiro fofo
      ctx.fillStyle = '#dfe6e9';
      ctx.fillRect(166, 116, 26, 36);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(172, 114, 24, 20);

      // Marina semi-reclinada na maca! (intensifica respiração conforme a barra de força enche!)
      const effortSpeed = 6 + (pushPower / 100) * 14;
      const breath = !born ? Math.round(Math.sin(sceneTime * effortSpeed) * (pushPower > 50 ? 1.5 : 1)) : 0;
      const mpx = (gx, gy, gw, gh, c) => {
        ctx.fillStyle = c;
        ctx.fillRect(176 + gx * 2, 112 + gy * 2 + breath, gw * 2, gh * 2);
      };
      // Cabelo castanho longo ondulado sobre o travesseiro
      mpx(0, 2, 8, 14, '#472515');
      mpx(1, 4, 3, 5, '#7c472b');
      // Rosto da Marina (sem óculos!)
      mpx(4, 2, 9, 9, '#fbd0b6');
      mpx(4, 1, 7, 2, '#472515');
      if (!born) {
        // Expressão concentrada fazendo força!
        mpx(9, 5, 2, 1, '#1f1629');
        mpx(10, 6, 2, 1, '#1f1629');
        mpx(7, 7, 2, 2, '#f58f9b'); // bochecha corada
        mpx(11, 8, 2, 2, '#d94c6a'); // respirando fundo!
      } else {
        // Sorrisão radiante emocionado!
        mpx(9, 5, 2, 2, '#1f1629');
        mpx(10, 5, 1, 1, '#ffffff');
        mpx(7, 7, 2, 1, '#f58f9b');
        mpx(10, 8, 3, 2, '#ffffff');
      }
      // Camisola hospitalar azul-clarinho + lençol cobrindo pernas dobradas (parto normal)
      mpx(8, 11, 20, 9, '#a8e6ff');
      mpx(10, 12, 14, 6, '#dff6ff');
      // Lençol hospitalar verde-água cobrindo as pernas em posição de parto
      ctx.fillStyle = '#55efc4';
      ctx.fillRect(216, 134, 78, 18);
      ctx.fillStyle = '#00b894';
      ctx.fillRect(216, 148, 78, 6);
      // Joelhos elevados sob o lençol (parto normal!)
      ctx.fillStyle = '#7ef7d6';
      ctx.fillRect(246, 124, 24, 14);

      // Obstetra principal Dra. Rafa (Rafaela) — mulher com cabelo longo saindo da touca!
      const obsX = 304;
      const obsY = 114;
      drawMedic(obsX, obsY, '#6e452b', '#f8cfb4', true, inArms, true);

      // === MOMENTO MÁGICO DO NASCIMENTO DO BRUNINHO! ===
      if (born) {
        // Posição do bebê: primeiro erguido pela obstetra com brilho mágico (0..1.4s), depois no colo da Marina (1.4..2.4s)!
        const tLerp = Math.min(1, Math.max(0, (bornTimer - 1.3) / 1.0));
        const babyX = Math.round(296 + (214 - 296) * tLerp);
        const babyY = Math.round(112 + (124 - 112) * tLerp - Math.sin(tLerp * Math.PI) * 14);

        // Resplendor dourado estilo Nintendo/SNES ao nascer!
        if (!inArms) {
          ctx.fillStyle = 'rgba(255, 230, 109, 0.35)';
          ctx.fillRect(babyX - 14, babyY - 14, 44, 40);
          ctx.fillStyle = '#ffe66d';
          for (let s = 0; s < 6; s++) {
            const ang = sceneTime * 4 + (s * Math.PI) / 3;
            ctx.fillRect(
              Math.round(babyX + 8 + Math.cos(ang) * 22),
              Math.round(babyY + 6 + Math.sin(ang) * 18),
              3,
              3
            );
          }
        }

        // Bebê Bruno embrulhadinho na mantinha azul-bebê!
        ctx.fillStyle = '#74b9ff';
        ctx.fillRect(babyX, babyY + 6, 18, 12);
        ctx.fillStyle = '#a8e6ff';
        ctx.fillRect(babyX + 2, babyY + 8, 14, 8);
        ctx.fillStyle = '#ffe0c8';
        ctx.fillRect(babyX + 4, babyY, 10, 8);
        ctx.fillStyle = '#241c1a';
        ctx.fillRect(babyX + 7, babyY - 2, 4, 2); // cabelinho fofo
        ctx.fillStyle = '#ff8fa3';
        ctx.fillRect(babyX + 5, babyY + 4, 2, 2);
        ctx.fillRect(babyX + 11, babyY + 4, 2, 2);
        ctx.fillStyle = '#e84393';
        ctx.fillRect(babyX + 8, babyY + 5, 2, 2); // chorinho / boquinha!

        // Corações comemorativos subindo!
        for (let h = 0; h < 4; h++) {
          const hx = 152 + h * 58;
          const hy = 86 - ((Math.floor(sceneTime * 28) + h * 15) % 44);
          ctx.drawImage(this.heartFull, hx, hy);
        }
      }
    },

    // =====================================================================
    // CENA 2 DA CUTSCENE FINAL: QUARTO DO HOSPITAL + FAMÍLIA + SPITZ LARANJA + FOGOS!
    // =====================================================================
    drawHospitalRoomScene(ctx, W, H, time, fireworks) {
      // 1) Parede aconchegante de quarto de maternidade
      ctx.fillStyle = '#fff1df';
      ctx.fillRect(0, 0, W, 178);
      ctx.fillStyle = '#f2dec6';
      ctx.fillRect(0, 152, W, 26);
      ctx.fillStyle = '#d4b494';
      ctx.fillRect(0, 150, W, 3);

      // Piso quentinho de madeira clara
      ctx.fillStyle = '#c48f5a';
      ctx.fillRect(0, 178, W, H - 178);
      ctx.fillStyle = '#b07b47';
      for (let py = 190; py < H; py += 14) {
        ctx.fillRect(0, py, W, 2);
      }

      // Tapete macio redondo/retangular na frente da cama
      ctx.fillStyle = '#d6ecff';
      ctx.fillRect(108, 198, 296, 32);
      ctx.fillStyle = '#eef7ff';
      ctx.fillRect(114, 202, 284, 24);

      // 2) JANELÃO PANORÂMICO COM CÉU NOTURNO ESTRELADO E FOGOS DE ARTIFÍCIO!
      const winX = 48;
      const winY = 28;
      const winW = 416;
      const winH = 114;

      // Moldura da janela
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(winX - 4, winY - 4, winW + 8, winH + 8);

      // Céu noturno mágico pela janela
      const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
      skyGrad.addColorStop(0, '#0d1033');
      skyGrad.addColorStop(0.65, '#1d1c4d');
      skyGrad.addColorStop(1, '#362763');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(winX, winY, winW, winH);

      // Estrelinhas cintilando pela janela
      for (let i = 0; i < 36; i++) {
        const sx = winX + 6 + ((i * 67 + 13) % (winW - 12));
        const sy = winY + 6 + ((i * 29 + 7) % (winH - 28));
        if (Math.floor(time * 3 + i) % 3 !== 0) {
          ctx.fillStyle = i % 3 === 0 ? '#ffe66d' : '#ffffff';
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // Silhueta iluminada da cidade ao longe na base da janela
      ctx.fillStyle = '#15122e';
      for (let bx = winX; bx < winX + winW; bx += 26) {
        const bh = 16 + ((bx * 7) % 18);
        ctx.fillRect(bx, winY + winH - bh, 22, bh);
        ctx.fillStyle = '#ffeaa7';
        ctx.fillRect(bx + 5, winY + winH - bh + 4, 3, 4);
        ctx.fillRect(bx + 13, winY + winH - bh + 6, 3, 4);
        ctx.fillStyle = '#15122e';
      }

      // FOGOS DE ARTIFÍCIO EM PIXEL ART EXPLODINDO NO CÉU DA JANELA!
      ctx.save();
      ctx.beginPath();
      ctx.rect(winX, winY, winW, winH);
      ctx.clip();
      for (const fw of fireworks) {
        ctx.globalAlpha = Math.max(0, fw.life / fw.maxLife);
        ctx.fillStyle = fw.color;
        ctx.fillRect(Math.round(fw.x), Math.round(fw.y), 3, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(fw.x) + 1, Math.round(fw.y) + 1, 1, 1);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Vidraça sutil + Cortinas azuis-clarinho acolhedoras nas laterais da janela
      ctx.fillStyle = '#82ccdd';
      ctx.fillRect(winX - 4, winY - 4, 24, winH + 14);
      ctx.fillRect(winX + winW - 20, winY - 4, 24, winH + 14);
      ctx.fillStyle = '#b8e9f5';
      ctx.fillRect(winX, winY - 2, 6, winH + 10);
      ctx.fillRect(winX + winW - 14, winY - 2, 6, winH + 10);
      // Laços dourados segurando as cortinas
      ctx.fillStyle = '#ffd32a';
      ctx.fillRect(winX - 4, winY + 72, 24, 5);
      ctx.fillRect(winX + winW - 20, winY + 72, 24, 5);

      // 3) Decoração do quarto: Balões festivos flutuando + mesinha com flores + bercinho!
      const drawBalloon = (bx, by, col) => {
        const bob = Math.round(Math.sin(time * 3 + bx * 0.1) * 3);
        ctx.fillStyle = '#8395a7';
        ctx.fillRect(bx + 6, by + 16 + bob, 1, 34);
        ctx.fillStyle = '#1e1b2e';
        ctx.fillRect(bx - 1, by - 1 + bob, 15, 17);
        ctx.fillStyle = col;
        ctx.fillRect(bx, by + bob, 13, 15);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + 2, by + 2 + bob, 3, 4);
      };
      drawBalloon(14, 78, '#48dbfb');
      drawBalloon(28, 92, '#ffe66d');
      drawBalloon(476, 80, '#ff6b81');
      drawBalloon(462, 96, '#74b9ff');

      // Mesinha de cabeceira com flores (esquerda)
      ctx.fillStyle = '#784e2e';
      ctx.fillRect(58, 158, 42, 42);
      ctx.fillStyle = '#9c683e';
      ctx.fillRect(61, 162, 36, 15);
      ctx.fillRect(61, 180, 36, 15);
      ctx.fillStyle = '#ffe66d';
      ctx.fillRect(76, 168, 6, 3);
      ctx.fillRect(76, 186, 6, 3);
      // Vasinho com flores
      ctx.fillStyle = '#ff9ebb';
      ctx.fillRect(72, 144, 14, 14);
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(70, 136, 18, 8);
      ctx.fillStyle = '#ff4d6d';
      ctx.fillRect(71, 132, 5, 5);
      ctx.fillStyle = '#ffe66d';
      ctx.fillRect(77, 130, 5, 5);
      ctx.fillStyle = '#ff9ff3';
      ctx.fillRect(83, 133, 5, 5);

      // Bercinho fofo do hospital (direita)
      ctx.fillStyle = '#a4b0be';
      ctx.fillRect(410, 148, 52, 46);
      ctx.fillStyle = '#dff9fb';
      ctx.fillRect(414, 152, 44, 22);
      ctx.fillStyle = '#74b9ff';
      ctx.fillRect(416, 162, 40, 10);
      ctx.fillStyle = '#576574';
      ctx.fillRect(414, 194, 6, 6);
      ctx.fillRect(452, 194, 6, 6);
      // Móbile de estrelinhas sobre o berço
      ctx.fillStyle = '#ffe66d';
      const mb = Math.round(Math.sin(time * 4) * 2);
      ctx.fillRect(435, 132, 2, 16);
      ctx.fillRect(425, 134, 22, 2);
      ctx.fillRect(424, 138 + mb, 4, 4);
      ctx.fillRect(434, 140 - mb, 4, 4);
      ctx.fillRect(444, 138 + mb, 4, 4);

      // 4) CAMA DE HOSPITAL ACONCHEGANTE NO CENTRO
      ctx.fillStyle = '#6e452b';
      ctx.fillRect(140, 128, 224, 82); // cabeceira de madeira
      ctx.fillStyle = '#8c5a38';
      ctx.fillRect(144, 132, 216, 28);
      // Travesseiros fofinhos
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(156, 142, 74, 26);
      ctx.fillRect(256, 142, 74, 26);
      ctx.fillStyle = '#e8f1f8';
      ctx.fillRect(158, 162, 70, 6);
      ctx.fillRect(258, 162, 70, 6);

      // 5) MARINA, DANILO E O BEBÊ BRUNO FELIZES NA CAMA!
      this.drawFamilyPortrait(ctx, 250, 154, time);

      // Edredom azul-bebê/creme cobrindo a base da cama na frente da família
      ctx.fillStyle = '#48dbfb';
      ctx.fillRect(136, 182, 232, 32);
      ctx.fillStyle = '#a8e6ff';
      ctx.fillRect(138, 184, 228, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(138, 182, 228, 4);
      ctx.fillStyle = '#6e452b';
      ctx.fillRect(136, 208, 232, 8);

      // 6) A CACHORRINHA SPITZ ALEMÃO LARANJA PULANDO FELIZINHA COM A FAMÍLIA! 🦊❤️
      this.drawOrangeSpitz(ctx, 354, 182, time, 2);
    }
  };

  Sprites.init();
  window.GameSprites = Sprites;
})();
