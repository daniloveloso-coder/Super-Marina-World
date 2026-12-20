// Motor de Áudio Chiptune 16-bit estilo Super Mario World / SNES (Web Audio API) — 100% autocontido
// Suporta notas sustentadas ('_') para melodias cantáveis e fiéis, timbres SNES filtrados e compassos 4/4 e 6/8.
(function () {
  const NOTE_FREQ = {};
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let oct = 1; oct <= 7; oct++) {
    for (let i = 0; i < 12; i++) {
      const midi = (oct + 1) * 12 + i;
      NOTE_FREQ[NAMES[i] + oct] = 440 * Math.pow(2, (midi - 69) / 12);
    }
  }

  // === TRILHAS SONORAS 16-BIT TIPO MARIO (COM NOTAS SUSTENTADAS '_'!) ===
  const SONGS = {
    // Tela Inicial: tema alegre estilo menu do Super Mario World
    title: {
      tempo: 138,
      meter: 4,
      leadWave: 'square',
      leadFilter: 2800,
      lead: [
        'E5', '_', 'G5', '_', 'C6', '_', 'B5', 'G5',
        'A5', '_', 'G5', 'E5', 'D5', '_', '_', '-',
        'F5', '_', 'A5', '_', 'G5', '_', 'F5', 'E5',
        'D5', 'E5', 'F5', 'G5', 'E5', '_', '_', '-',
        'E5', '_', 'G5', '_', 'C6', '_', 'D6', 'C6',
        'A5', '_', 'C6', 'A5', 'G5', '_', '_', '-',
        'F5', 'G5', 'A5', 'F5', 'E5', 'G5', 'C6', 'E5',
        'D5', '_', 'G5', '_', 'C5', '_', '_', '-'
      ],
      bass: [
        'C3', '_', 'G3', '_', 'C3', '_', 'G3', '_',
        'A2', '_', 'E3', '_', 'G2', '_', 'D3', '_',
        'F2', '_', 'C3', '_', 'C3', '_', 'G3', '_',
        'G2', '_', 'D3', '_', 'C3', '_', 'G3', '_',
        'C3', '_', 'G3', '_', 'C3', '_', 'E3', '_',
        'F2', '_', 'C3', '_', 'C3', '_', 'G3', '_',
        'F2', '_', 'C3', '_', 'C3', '_', 'E3', '_',
        'G2', '_', 'G3', '_', 'C3', '_', 'G2', '-'
      ],
      arp: [
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'A3', 'C4', 'E4', 'C4', 'G3', 'B3', 'D4', 'B3',
        'F3', 'A3', 'C4', 'A3', 'C4', 'E4', 'G4', 'E4',
        'G3', 'B3', 'D4', 'F4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'F3', 'A3', 'C4', 'F4', 'C4', 'E4', 'G4', 'E4',
        'F3', 'A3', 'C4', 'A3', 'C4', 'E4', 'G4', 'E4',
        'G3', 'B3', 'D4', 'G4', 'C4', 'E4', 'G4', '-'
      ],
      drums: true
    },

    // =========================================================================
    // FASE 1 — "YOU ARE MY SUNSHINE" (Versão Música de Ninar 16-bit tipo Mario!)
    // Tom: Dó Maior (C), 4/4, 16 compassos completos nota por nota!
    // =========================================================================
    stage1: {
      tempo: 118,
      meter: 4,
      lullabyBell: true, // Timbre doce de caixinha de música / Yoshi's Island!
      leadWave: 'triangle',
      leadFilter: 3200,
      lead: [
        // 1: (pausa) You are my
        '-', '-', 'G4', '_', 'C5', '_', 'D5', '_',
        // 2: sun - shine,
        'E5', '_', '_', '_', 'E5', '_', '_', '_',
        // 3: (pausa) my on - ly
        '-', '-', 'E5', '_', 'D#5', '_', 'E5', '_',
        // 4: sun - shine
        'C5', '_', '_', '_', 'C5', '_', '_', '_',
        // 5: (pausa) You make me
        '-', '-', 'C5', '_', 'D5', '_', 'E5', '_',
        // 6: hap - py
        'F5', '_', '_', '_', 'A5', '_', '_', '_',
        // 7: (pausa) when skies are
        '-', '-', 'A5', '_', 'G5', '_', 'F5', '_',
        // 8: gray...
        'E5', '_', '_', '_', '_', '_', '_', '-',
        // 9: (pausa) You'll ne - ver
        '-', '-', 'C5', '_', 'D5', '_', 'E5', '_',
        // 10: know, dear,
        'F5', '_', '_', '_', 'A5', '_', '_', '_',
        // 11: (pausa) how much I
        '-', '-', 'A5', '_', 'G5', '_', 'F5', '_',
        // 12: love you
        'E5', '_', '_', '_', 'C5', '_', '_', '_',
        // 13: (pausa) Please don't
        '-', '-', '-', '-', 'C5', '_', 'D5', '_',
        // 14: take my sun - shine
        'E5', '_', '_', 'F5', 'D5', '_', 'D5', '_',
        // 15: a - way...
        'E5', '_', 'C5', '_', '_', '_', '_', '_',
        // 16: (respiração doce de ninar)
        '_', '_', '_', '-', '-', '-', '-', '-'
      ],
      bass: [
        'C3', '_', '_', '_', 'G2', '_', '_', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'A2', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'C3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'A2', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'C3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'G2', '_', 'D3', '_', 'G2', '_', 'B2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', '-', '-'
      ],
      arp: [
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'G3', 'B3', 'D4', 'F4', 'D4', 'B3', 'G3', 'B3',
        'C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', '-', '-', '-'
      ],
      drums: 'soft'
    },

    // =========================================================================
    // FASE 2 — "SARÀ PERCHÉ TI AMO" (Ricchi e Poveri — Roma, Itália!)
    // Versão 16-bit alegre estilo Super Mario World / Italo-Disco (Dó Maior, 126 BPM)
    // "E vola, vola, si va..." + Refrão "Che confusione, sarà perché ti amo!"
    // =========================================================================
    stage2: {
      tempo: 126,
      meter: 4, // colcheias em 4/4 (8 passos por compasso, 16 compassos = 128 passos)
      leadWave: 'square',
      leadFilter: 3100, // Timbre brilhante alegre estilo Mario / synth italiano anos 80
      lead: [
        // === PARTE A: "E vola, vola, si va / sempre più in alto si va..." ===
        // 1 (C): E vo-la, vo-la, si va...
        'E5', 'E5', 'E5', 'E5', 'E5', 'D5', 'C5', 'D5',
        // 2 (C -> G): sem-pre più in al-to si va...
        'E5', 'E5', 'E5', 'F5', 'G5', 'F5', 'E5', 'D5',
        // 3 (G): E vo-la, vo-la con me...
        'D5', 'D5', 'D5', 'D5', 'D5', 'C5', 'B4', 'C5',
        // 4 (G -> C): il mon-do è mat-to per-ché...
        'D5', 'D5', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5',

        // 5 (C): E se l'a-mo-re non c'è...
        'E5', 'E5', 'E5', 'E5', 'E5', 'D5', 'C5', 'D5',
        // 6 (Am -> F): ba-sta u-na so-la can-zo-ne...
        'E5', 'E5', 'E5', 'F5', 'G5', 'F5', 'E5', 'D5',
        // 7 (G): per far con-fu-sio-ne...
        'D5', 'D5', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5',
        // 8 (G7 -> C): fuo-ri e den-tro di te!
        'D5', '_', 'E5', '_', 'D5', '_', 'C5', '-',

        // === PARTE B (REFRÃO): "Che confusione, sarà perché ti amo!" ===
        // 9 (C): Che con-fu-sio-ne...
        '-', 'G5', 'G5', 'G5', 'E5', '_', 'C5', '_',
        // 10 (Am): sa-rà per-ché ti a-mo!
        'C5', 'D5', 'E5', '_', 'D5', '_', 'C5', 'A4',
        // 11 (F): È un'e-mo-zio-ne...
        '-', 'F5', 'F5', 'F5', 'E5', '_', 'D5', '_',
        // 12 (G): che cre-sce pia-no pia-no!
        'D5', 'E5', 'F5', '_', 'E5', '_', 'D5', 'B4',
        // 13 (C): Strin-gi-mi for-te...
        '-', 'E5', 'E5', 'E5', 'G5', '_', 'E5', '_',
        // 14 (Am): e stam-mi più vi-ci-no!
        'A4', 'B4', 'C5', '_', 'D5', '_', 'E5', 'C5',
        // 15 (F -> G): Se ci sto be-ne, sa-rà per-ché...
        'F5', 'F5', 'E5', 'D5', 'E5', '_', 'D5', '_',
        // 16 (C): ...ti a-mo!
        'C5', '_', '_', '_', 'E5', 'G5', 'C6', '-'
      ],
      // Baixo saltitante oitavado Italo-Disco / Super Mario World!
      bass: [
        'C2', 'C3', 'C2', 'C3', 'C2', 'C3', 'G2', 'C3',
        'C2', 'C3', 'C2', 'C3', 'G2', 'G3', 'G2', 'G3',
        'G2', 'G3', 'G2', 'G3', 'G2', 'G3', 'D2', 'G2',
        'G2', 'G3', 'G2', 'G3', 'C2', 'C3', 'G2', 'C3',
        'C2', 'C3', 'C2', 'C3', 'C2', 'C3', 'G2', 'C3',
        'A2', 'A3', 'A2', 'A3', 'F2', 'F3', 'F2', 'F3',
        'G2', 'G3', 'G2', 'G3', 'G2', 'G3', 'D2', 'G2',
        'G2', 'G3', 'G2', 'G3', 'C2', 'C3', 'G2', 'C3',
        // Refrão: C -> Am -> F -> G -> C -> Am -> F/G -> C
        'C2', 'C3', 'C2', 'C3', 'C2', 'C3', 'G2', 'C3',
        'A2', 'A3', 'A2', 'A3', 'A2', 'A3', 'E2', 'A2',
        'F2', 'F3', 'F2', 'F3', 'F2', 'F3', 'C2', 'F2',
        'G2', 'G3', 'G2', 'G3', 'G2', 'G3', 'D2', 'G2',
        'C2', 'C3', 'C2', 'C3', 'C2', 'C3', 'G2', 'C3',
        'A2', 'A3', 'A2', 'A3', 'A2', 'A3', 'E2', 'A2',
        'F2', 'F3', 'F2', 'F3', 'G2', 'G3', 'G2', 'G3',
        'C2', 'C3', 'G2', 'C3', 'C2', 'G2', 'C3', '-'
      ],
      // Arpejo alegre de synth italiano 16-bit
      arp: [
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'C4', 'E4', 'G4', 'E4', 'G3', 'B3', 'D4', 'G4',
        'G3', 'B3', 'D4', 'B3', 'G3', 'B3', 'D4', 'F4',
        'G3', 'B3', 'D4', 'F4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'A3', 'C4', 'E4', 'C4', 'F3', 'A3', 'C4', 'F4',
        'G3', 'B3', 'D4', 'B3', 'G3', 'B3', 'D4', 'F4',
        'G3', 'B3', 'D4', 'G4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'A3', 'C4', 'E4', 'C4', 'A3', 'C4', 'E4', 'A4',
        'F3', 'A3', 'C4', 'A3', 'F3', 'A3', 'C4', 'F4',
        'G3', 'B3', 'D4', 'B3', 'G3', 'B3', 'D4', 'G4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'A3', 'C4', 'E4', 'C4', 'A3', 'C4', 'E4', 'A4',
        'F3', 'A3', 'C4', 'F4', 'G3', 'B3', 'D4', 'G4',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', '-'
      ],
      drums: true
    },

    // =========================================================================
    // FASE 3 — "ROMAN SKY" (Avenged Sevenfold) — TRECHO INICIAL EXATO!
    // Tom ORIGINAL da Intro: Ré menor (Dm -> C -> Bb -> F/A) + 1º Verso (Am -> Am/G -> C -> Em)!
    // Baseado na tablatura limpa original da introdução em versão 16-bit tipo Mario!
    // =========================================================================
    stage3: {
      tempo: 126,
      meter: 4, // colcheias em 4/4 (~126 BPM, igual à introdução original!)
      leadWave: 'square',
      leadFilter: 2300, // Guitarra limpa / cordas 16-bit com presença
      lead: [
        // === INTRO LIMPA DE GUITARRA (1ª volta: Dm -> C -> Bb -> A/Dm) ===
        // 1 (Dm): e|---1---1--- / B|---3--1h3--3 (D4 -> F4 -> C4-D4 -> F4 -> D4)
        'F5', '_', 'D5', 'C5', 'D5', '_', 'F5', 'D5',
        // 2 (C):  e|---0--1-1-0--- / B|---1--------1 (E5 -> F5-F5-E5 -> C5)
        'E5', '_', 'F5', 'F5', 'E5', '_', 'C5', '_',
        // 3 (Bb): B|---1-3--3--- (C5 -> D5 sustentado -> C5 -> Bb4)
        'C5', 'D5', '_', '_', 'D5', '_', 'C5', 'A#4',
        // 4 (F -> A): resolução melancólica da frase da intro!
        'A4', '_', '_', '_', 'C5', '_', 'E5', 'D5',

        // === INTRO LIMPA DE GUITARRA (2ª volta com subida expressiva!) ===
        // 5 (Dm)
        'F5', '_', 'D5', 'C5', 'D5', '_', 'F5', 'G5',
        // 6 (C)
        'E5', '_', 'F5', 'F5', 'E5', '_', 'C5', '_',
        // 7 (Bb)
        'C5', 'D5', '_', '_', 'F5', '_', 'E5', 'D5',
        // 8 (A -> prepara a entrada do 1º verso em Am!)
        'C#5', '_', '_', '_', 'A4', '_', 'B4', 'C5',

        // === 1º VERSO: "As the embers rose through the Roman sky..." (Am -> Am/G -> C -> Em) ===
        // 9 (Am): "As the em-bers rose..."
        'E5', '_', 'C5', 'B4', 'A4', '_', 'C5', '_',
        // 10 (Am/G -> C -> Em): "...through the Ro-man sky..."
        'D5', '_', 'E5', '_', 'G5', 'E5', 'B4', '_',
        // 11 (Am): "Tell me were you calm..."
        'E5', '_', 'C5', 'B4', 'A4', '_', 'C5', '_',
        // 12 (Am/G -> C -> Em): "...when they took your life?"
        'D5', '_', 'E5', '_', 'G5', 'F#5', 'E5', '_',

        // === PONTE ORQUESTRAL DE VOLTA À INTRO (Dm -> C -> Bb -> A) ===
        // 13 (Dm)
        'A5', '_', 'G5', 'F5', 'E5', '_', 'D5', '_',
        // 14 (C)
        'G5', '_', 'F5', 'E5', 'D5', '_', 'C5', '_',
        // 15 (Bb)
        'F5', '_', 'E5', 'D5', 'C5', '_', 'A#4', '_',
        // 16 (A7 -> retorno ao Dm da intro!)
        'A4', '_', '_', '_', 'C#5', '_', 'E5', '_'
      ],
      bass: [
        // 1-4: Dm -> C -> Bb -> F/A
        'D2', '_', 'A2', '_', 'D3', '_', 'A2', '_',
        'C2', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'A#1', '_', 'F2', '_', 'A#2', '_', 'F2', '_',
        'F2', '_', 'C3', '_', 'A2', '_', 'E2', '_',
        // 5-8: Dm -> C -> Bb -> A
        'D2', '_', 'A2', '_', 'D3', '_', 'A2', '_',
        'C2', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'A#1', '_', 'F2', '_', 'A#2', '_', 'F2', '_',
        'A1', '_', 'E2', '_', 'A2', '_', 'G2', '_',
        // 9-12: Am -> Am/G -> C -> Em (1º Verso!)
        'A1', '_', 'E2', '_', 'A2', '_', 'E2', '_',
        'G1', '_', 'C2', '_', 'E2', '_', 'B2', '_',
        'A1', '_', 'E2', '_', 'A2', '_', 'E2', '_',
        'G1', '_', 'C2', '_', 'E2', '_', 'B2', '_',
        // 13-16: Dm -> C -> Bb -> A7
        'D2', '_', 'A2', '_', 'D3', '_', 'A2', '_',
        'C2', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'A#1', '_', 'F2', '_', 'A#2', '_', 'F2', '_',
        'A1', '_', 'E2', '_', 'A2', '_', 'E2', '_'
      ],
      // Dedilhado limpo característico de guitarra acústica/clean da intro!
      arp: [
        'D3', 'A3', 'D4', 'F4', 'D4', 'A3', 'D4', 'F4',
        'C3', 'G3', 'C4', 'E4', 'C4', 'G3', 'C4', 'E4',
        'A#2', 'F3', 'A#3', 'D4', 'A#3', 'F3', 'A#3', 'D4',
        'F3', 'C4', 'F4', 'C4', 'A3', 'C4', 'E4', 'C4',
        'D3', 'A3', 'D4', 'F4', 'D4', 'A3', 'D4', 'F4',
        'C3', 'G3', 'C4', 'E4', 'C4', 'G3', 'C4', 'E4',
        'A#2', 'F3', 'A#3', 'D4', 'A#3', 'F3', 'A#3', 'D4',
        'A2', 'E3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'E3',
        'A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3',
        'G2', 'E3', 'C4', 'E4', 'E3', 'B3', 'E4', 'G4',
        'A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3',
        'G2', 'E3', 'C4', 'E4', 'E3', 'B3', 'E4', 'G4',
        'D3', 'A3', 'D4', 'F4', 'D4', 'A3', 'D4', 'F4',
        'C3', 'G3', 'C4', 'E4', 'C4', 'G3', 'C4', 'E4',
        'A#2', 'F3', 'A#3', 'D4', 'A#3', 'F3', 'A#3', 'D4',
        'A2', 'E3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'E3'
      ],
      drums: true
    },

    // Desejo de Grávida (Invencibilidade estilo Estrela do Mario!)
    star: {
      tempo: 210,
      meter: 4,
      leadWave: 'square',
      leadFilter: 3800,
      lead: [
        'C6', 'C6', 'C6', '-', 'C6', '-', 'C6', 'C6',
        'B5', 'B5', 'B5', '-', 'B5', '-', 'B5', 'B5',
        'A5', 'A5', 'A5', '-', 'A5', '-', 'A5', 'A5',
        'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F6', 'G6'
      ],
      bass: [
        'C3', 'G3', 'C4', 'G3', 'C3', 'G3', 'C4', 'G3',
        'G2', 'D3', 'G3', 'D3', 'G2', 'D3', 'G3', 'D3',
        'F2', 'C3', 'F3', 'C3', 'F2', 'C3', 'F3', 'C3',
        'G2', 'D3', 'G3', 'B3', 'D4', 'B3', 'G3', 'D3'
      ],
      drums: true
    },

    // Cena Final (Quarto do Hospital com Família + Luna + Fogos — "You Are My Sunshine" triunfante!)
    victory: {
      tempo: 128,
      meter: 4,
      lullabyBell: true,
      leadWave: 'square',
      leadFilter: 3000,
      lead: [
        'C5', 'E5', 'G5', 'C6', 'E6', '_', 'G6', '_',
        'F6', '_', 'D6', 'B5', 'C6', '_', '_', '-',
        '-', '-', 'G5', '_', 'C6', '_', 'D6', '_',
        'E6', '_', '_', '_', 'E6', '_', '_', '_',
        '-', '-', 'E6', '_', 'D#6', '_', 'E6', '_',
        'C6', '_', '_', '_', 'C6', '_', '_', '_',
        '-', '-', 'C6', '_', 'D6', '_', 'E6', '_',
        'F6', '_', '_', '_', 'A6', '_', '_', '_',
        '-', '-', 'A6', '_', 'G6', '_', 'F6', '_',
        'E6', '_', '_', '_', 'C6', '_', '_', '-',
        '-', '-', 'C6', '_', 'D6', '_', 'E6', 'F6',
        'D6', '_', 'D6', '_', 'E6', '_', 'C6', '_'
      ],
      bass: [
        'C3', '_', 'G3', '_', 'C3', '_', 'E3', '_',
        'F3', '_', 'G3', '_', 'C3', '_', 'G2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'A2', '_',
        'F2', '_', 'C3', '_', 'F2', '_', 'C3', '_',
        'C3', '_', 'G2', '_', 'C3', '_', 'E3', '_',
        'C3', '_', 'E3', '_', 'F2', '_', 'G2', '_',
        'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_'
      ],
      arp: [
        'C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4',
        'F4', 'A4', 'C5', 'G4', 'C4', 'E4', 'G4', 'C5',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'F3', 'A3',
        'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4',
        'C4', 'E4', 'G4', 'C5', 'F3', 'A3', 'G3', 'B3',
        'D4', 'G4', 'B4', 'G4', 'C4', 'E4', 'G4', 'C5'
      ],
      drums: 'soft'
    }
  };

  // Conta quantos passos uma nota sustenta (a própria nota + '_' subsequentes)
  function countHoldSteps(arr, startIdx) {
    let hold = 1;
    const len = arr.length;
    while (hold < 16 && arr[(startIdx + hold) % len] === '_') {
      hold++;
    }
    return hold;
  }

  class ChiptuneAudio {
    constructor() {
      this.ctx = null;
      this.compressor = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.muted = false;
      this.currentSongKey = null;
      this.pendingSongKey = null;
      this.stepIndex = 0;
      this.timerId = null;
      this.noiseBuffer = null;
    }

    init() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 6;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.12;
        this.compressor.connect(this.ctx.destination);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.compressor);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.58;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.masterGain);

        const sr = this.ctx.sampleRate;
        const buf = this.ctx.createBuffer(1, sr * 0.6, sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (this.pendingSongKey && !this.timerId) {
        const key = this.pendingSongKey;
        this.pendingSongKey = null;
        this.playMusic(key);
      }

      return true;
    }

    toggleMute() {
      this.init();
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
      }
      if (!this.muted) {
        this.playSelect();
      }
      return this.muted;
    }

    // Oscilador musical com envelope suave (sustentação natural estilo SNES!) e filtro opcional
    playTone(freq, duration, type, volume, target, startOffset = 0, freqEnd = null, lowpassFreq = null) {
      if (this.muted || !freq) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);
      }

      const peak = Math.max(0.01, volume);
      const attack = Math.min(0.015, duration * 0.15);
      const release = Math.min(0.07, duration * 0.35);
      const sustainLevel = peak * 0.78;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      if (duration > attack + release + 0.02) {
        gain.gain.linearRampToValueAtTime(sustainLevel, now + duration - release);
      }
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      if (lowpassFreq) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(lowpassFreq, now);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(target || this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    playNoise(duration, volume, filterFreq, startOffset = 0, target = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx || !this.noiseBuffer) return;

      const now = this.ctx.currentTime + startOffset;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 1800, now);
      filter.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.01, volume), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(target || this.sfxGain);

      src.start(now);
      src.stop(now + duration + 0.025);
    }

    playMusic(songKey) {
      if (this.currentSongKey === songKey && this.timerId) return;
      this.stopMusic();
      const song = SONGS[songKey];
      if (!song) return;

      this.currentSongKey = songKey;
      this.stepIndex = 0;

      if (!this.ctx) {
        this.pendingSongKey = songKey;
      }

      // Em meter=16 (semicolcheias): 4 passos por tempo; meter=6: 3 passos; meter=4: 2 passos (colcheias)
      const stepMs =
        song.meter === 16
          ? (60 / song.tempo / 4) * 1000
          : song.meter === 6
          ? (60 / song.tempo / 3) * 1000
          : (60 / song.tempo / 2) * 1000;

      const tick = () => {
        if (!this.ctx || this.muted) return;
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
          return;
        }
        const i = this.stepIndex % song.lead.length;
        const stepSec = stepMs / 1000;

        // 1) MELODIA PRINCIPAL (com sustentação real '_'!)
        const leadNote = song.lead[i];
        if (leadNote && leadNote !== '-' && leadNote !== '_') {
          const hold = countHoldSteps(song.lead, i);
          const dur = hold * stepSec * 0.96;
          const freq = NOTE_FREQ[leadNote];
          if (freq) {
            this.playTone(
              freq,
              dur,
              song.leadWave || 'square',
              song.lullabyBell ? 0.36 : 0.28,
              this.musicGain,
              0,
              null,
              song.leadFilter || 2800
            );
            // Camada cristalina de caixinha de música (para You Are My Sunshine / Final Feliz!)
            if (song.lullabyBell) {
              this.playTone(freq * 2, Math.min(dur, stepSec * 1.6), 'sine', 0.14, this.musicGain, 0);
            }
          }
        }

        // 2) BAIXO (também com sustentação real '_'!)
        if (song.bass) {
          const bi = i % song.bass.length;
          const bassNote = song.bass[bi];
          if (bassNote && bassNote !== '-' && bassNote !== '_') {
            const hold = countHoldSteps(song.bass, bi);
            const dur = hold * stepSec * 0.95;
            this.playTone(NOTE_FREQ[bassNote], dur, 'triangle', 0.36, this.musicGain);
          }
        }

        // 3) ARPEJO / DEDILHADO DE ACOMPANHAMENTO
        if (song.arp) {
          const ai = i % song.arp.length;
          const arpNote = song.arp[ai];
          if (arpNote && arpNote !== '-' && arpNote !== '_') {
            const hold = countHoldSteps(song.arp, ai);
            const dur = hold * stepSec * 0.88;
            this.playTone(NOTE_FREQ[arpNote], dur, 'triangle', 0.14, this.musicGain, 0, null, 2000);
          }
        }

        // 4) PERCUSSÃO 16-BIT (4/4 Mario, 16-soft para Bach/Venturini, suave de ninar, ou 6/8!)
        if (song.drums === '16-soft') {
          const beat = i % 8;
          if (beat === 0) {
            this.playTone(130, 0.07, 'triangle', 0.24, this.musicGain, 0, 46);
          } else if (beat === 4) {
            this.playNoise(0.05, 0.085, 2400, 0, this.musicGain);
          } else if (beat === 2 || beat === 6) {
            this.playNoise(0.02, 0.04, 6000, 0, this.musicGain);
          }
        } else if (song.drums === '6/8') {
          const beat = i % 6;
          if (beat === 0) {
            this.playTone(135, 0.09, 'triangle', 0.34, this.musicGain, 0, 42);
          } else if (beat === 3) {
            this.playNoise(0.09, 0.16, 1800, 0, this.musicGain);
            this.playTone(170, 0.05, 'triangle', 0.18, this.musicGain, 0, 90);
          } else {
            this.playNoise(0.025, 0.05, 5800, 0, this.musicGain);
          }
        } else if (song.drums === 'soft') {
          const beat = i % 4;
          if (beat === 0) {
            this.playTone(125, 0.06, 'triangle', 0.2, this.musicGain, 0, 48);
          } else if (beat === 2) {
            this.playNoise(0.035, 0.055, 3600, 0, this.musicGain);
          }
        } else if (song.drums) {
          const beat = i % 4;
          if (beat === 0) {
            this.playTone(145, 0.075, 'triangle', 0.3, this.musicGain, 0, 44);
          } else if (beat === 2) {
            this.playNoise(0.06, 0.12, 2200, 0, this.musicGain);
          } else if (beat === 1 || beat === 3) {
            this.playNoise(0.025, 0.05, 6200, 0, this.musicGain);
          }
        }

        this.stepIndex = (this.stepIndex + 1) % song.lead.length;
      };

      tick();
      this.timerId = setInterval(tick, stepMs);
    }

    stopMusic() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.currentSongKey = null;
      this.pendingSongKey = null;
    }

    // === EFEITOS SONOROS 16-BIT BEM NÍTIDOS ESTILO MARIO ===
    playStart() {
      this.init();
      const notes = ['C5', 'E5', 'G5', 'C6'];
      notes.forEach((n, i) => this.playTone(NOTE_FREQ[n], 0.11, 'square', 0.35, this.sfxGain, i * 0.065));
    }

    playSelect() {
      this.init();
      this.playTone(NOTE_FREQ['G5'], 0.07, 'square', 0.3, this.sfxGain);
    }

    playJump(heavy = false) {
      this.init();
      if (heavy) {
        this.playTone(195, 0.17, 'square', 0.34, this.sfxGain, 0, 470);
      } else {
        this.playTone(260, 0.16, 'square', 0.34, this.sfxGain, 0, 690);
      }
    }

    playCoin() {
      this.init();
      this.playTone(NOTE_FREQ['B5'], 0.075, 'square', 0.38, this.sfxGain, 0);
      this.playTone(NOTE_FREQ['E6'], 0.24, 'square', 0.38, this.sfxGain, 0.065);
      this.playTone(NOTE_FREQ['E6'], 0.18, 'triangle', 0.22, this.sfxGain, 0.065);
    }

    playBump() {
      this.init();
      this.playTone(170, 0.09, 'triangle', 0.5, this.sfxGain, 0, 62);
      this.playTone(135, 0.07, 'square', 0.28, this.sfxGain, 0, 58);
    }

    playPowerup() {
      this.init();
      const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6', 'G6'];
      notes.forEach((n, i) => {
        this.playTone(NOTE_FREQ[n], 0.1, 'square', 0.34, this.sfxGain, i * 0.055);
      });
    }

    playDaniloHeal() {
      this.init();
      const notes = ['G5', 'B5', 'D6', 'G6'];
      notes.forEach((n, i) => {
        this.playTone(NOTE_FREQ[n], 0.17, 'triangle', 0.42, this.sfxGain, i * 0.075);
        this.playTone(NOTE_FREQ[n], 0.13, 'square', 0.24, this.sfxGain, i * 0.075);
      });
    }

    playNausea() {
      this.init();
      this.playTone(350, 0.14, 'sawtooth', 0.34, this.sfxGain, 0, 130);
      this.playNoise(0.24, 0.32, 680, 0.06);
      this.playTone(240, 0.2, 'sawtooth', 0.34, this.sfxGain, 0.14, 95);
      this.playNoise(0.28, 0.3, 480, 0.26);
      this.playTone(185, 0.26, 'sawtooth', 0.3, this.sfxGain, 0.32, 72);
      this.playNoise(0.25, 0.26, 420, 0.52);
    }

    playBackPain() {
      this.init();
      this.playTone(460, 0.09, 'sawtooth', 0.38, this.sfxGain, 0, 140);
      this.playNoise(0.12, 0.32, 1100, 0.02);
      this.playTone(230, 0.16, 'square', 0.36, this.sfxGain, 0.1, 88);
    }

    playSleepy() {
      this.init();
      this.playTone(540, 0.24, 'triangle', 0.4, this.sfxGain, 0, 260);
      this.playTone(260, 0.3, 'triangle', 0.36, this.sfxGain, 0.24, 155);
      this.playTone(135, 0.32, 'sawtooth', 0.16, this.sfxGain, 0.85, 195);
      this.playNoise(0.28, 0.12, 420, 0.85);
      this.playTone(135, 0.35, 'sawtooth', 0.16, this.sfxGain, 1.85, 195);
      this.playNoise(0.28, 0.12, 420, 1.85);
    }

    playWeekGrow() {
      this.init();
      const notes = ['E5', 'G#5', 'B5', 'E6'];
      notes.forEach((n, i) => this.playTone(NOTE_FREQ[n], 0.12, 'square', 0.3, this.sfxGain, i * 0.06));
    }

    playUltrasound() {
      this.init();
      const notes = ['C5', 'G5', 'E5', 'C6'];
      notes.forEach((n, i) => this.playTone(NOTE_FREQ[n], 0.13, 'triangle', 0.38, this.sfxGain, i * 0.085));
      this.playTone(120, 0.1, 'sine', 0.55, this.sfxGain, 0.52, 62);
      this.playTone(100, 0.12, 'sine', 0.45, this.sfxGain, 0.67, 52);
      this.playTone(120, 0.1, 'sine', 0.55, this.sfxGain, 1.12, 62);
      this.playTone(100, 0.12, 'sine', 0.45, this.sfxGain, 1.27, 52);
    }

    playStageClear() {
      this.init();
      const seq = [
        ['C5', 0.0], ['E5', 0.1], ['G5', 0.2], ['C6', 0.3],
        ['G5', 0.45], ['C6', 0.6]
      ];
      seq.forEach(([n, t]) => {
        this.playTone(NOTE_FREQ[n], 0.2, 'square', 0.35, this.sfxGain, t);
        this.playTone(NOTE_FREQ[n] / 2, 0.22, 'triangle', 0.35, this.sfxGain, t);
      });
    }

    playVictoryFanfare() {
      this.init();
      const seq = [
        ['C5', 0.0, 0.12], ['E5', 0.12, 0.12], ['G5', 0.24, 0.12],
        ['C6', 0.36, 0.22], ['A5', 0.58, 0.14], ['B5', 0.72, 0.14],
        ['C6', 0.88, 0.55]
      ];
      seq.forEach(([n, t, d]) => {
        this.playTone(NOTE_FREQ[n], d, 'square', 0.38, this.sfxGain, t);
        this.playTone(NOTE_FREQ[n] / 2, d * 1.1, 'triangle', 0.4, this.sfxGain, t);
      });
    }

    playFirework() {
      this.init();
      this.playTone(360, 0.15, 'sine', 0.16, this.sfxGain, 0, 1200);
      this.playNoise(0.28, 0.3, 1500, 0.12);
      this.playNoise(0.22, 0.2, 3200, 0.18);
    }

    playBabyCry() {
      this.init();
      this.playTone(620, 0.18, 'triangle', 0.36, this.sfxGain, 0, 790);
      this.playTone(790, 0.24, 'triangle', 0.34, this.sfxGain, 0.18, 560);
      this.playTone(640, 0.16, 'triangle', 0.34, this.sfxGain, 0.48, 830);
      this.playTone(830, 0.26, 'triangle', 0.32, this.sfxGain, 0.64, 590);
    }

    playDogBark() {
      this.init();
      this.playTone(540, 0.08, 'square', 0.26, this.sfxGain, 0, 800);
      this.playTone(590, 0.09, 'square', 0.26, this.sfxGain, 0.15, 860);
    }

    playPushEffort(pct) {
      this.init();
      // Som chiptune progressivo: sobe o tom conforme a barra de força chega a 100%!
      const baseFreq = 260 + Math.min(100, Math.max(0, pct)) * 5.2;
      this.playTone(baseFreq, 0.08, 'square', 0.3, this.sfxGain, 0, baseFreq * 1.18);
      this.playTone(baseFreq * 0.5, 0.06, 'triangle', 0.25, this.sfxGain);
    }
  }

  window.GameAudio = new ChiptuneAudio();

  const unlock = () => {
    window.GameAudio.init();
  };
  ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'click'].forEach((ev) => {
    window.addEventListener(ev, unlock, { passive: true });
  });
})();
