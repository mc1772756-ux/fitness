/* Braços. */
novo(
  'roscaalterna',
  { nivel: 1, musc: 'b', eq: ['halteres'], evitar: [] as any[] },
  {
    n: 'Rosca alternada',
    m: 'Braços',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({ a: 94, b: -62 }), emPe({ a2: 94, b2: -62 })],
    s: [
      'Um peso em cada mão.',
      'Dobre um braço.',
      'Desça enquanto o outro sobe.',
      'Cotovelos parados.',
    ],
    e: 'Mexer o ombro.',
    l: 'Faça sentado.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'roscaconcentrada',
  { nivel: 2, musc: 'b', eq: ['halteres'], evitar: ['coluna'] },
  {
    n: 'Rosca apoiada na coxa',
    m: 'Braços',
    w: 1,
    side: 1,
    prop: 'stool',
    pin: ['h', 92, 104],
    um: 1,
    k: [
      { t: -55, a2: 140, b2: 35, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: 75, b: 70 },
      { t: -55, a2: 140, b2: 35, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: 75, b: -60 },
    ],
    s: [
      'Sentado, incline o tronco.',
      'Apoie o cotovelo na parte de dentro da coxa.',
      'Dobre o braço.',
      'Desça. Troque no fim.',
    ],
    e: 'Mexer o cotovelo.',
    l: 'Use menos peso.',
    d: 'Desça em quatro segundos.',
  },
);
novo(
  'testa',
  { nivel: 2, musc: 'b', eq: ['halteres', 'banco'], evitar: ['ombro', 'gest'] },
  {
    n: 'Tríceps deitado',
    m: 'Parte de trás dos braços',
    w: 1,
    prop: 'bench',
    pin: ['sh', 76, 102],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -95, b: -92, a2: -93, b2: -90 },
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -100, b: -205, a2: -98, b2: -203 },
    ],
    s: [
      'Deite no banco, braços para cima.',
      'Dobre só os cotovelos.',
      'Leve os pesos até perto da cabeça.',
      'Estique.',
    ],
    e: 'Abrir os cotovelos.',
    l: 'Use pouco peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'frances',
  { nivel: 2, musc: 'b', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Tríceps sentado acima da cabeça',
    m: 'Parte de trás dos braços',
    w: 1,
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      { t: -90, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: -82, b: -92, a2: -86, b2: -94 },
      { t: -90, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: -80, b: -232, a2: -84, b2: -234 },
    ],
    s: [
      'Sente com as costas retas.',
      'Pesos acima da cabeça.',
      'Dobre os cotovelos para trás.',
      'Estique.',
    ],
    e: 'Arquear a lombar.',
    l: 'Um peso só nas duas mãos.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'tricepsum',
  { nivel: 2, musc: 'b', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Tríceps acima da cabeça com um braço',
    m: 'Parte de trás dos braços',
    w: 1,
    um: 1,
    side: 1,
    pin: ['f', 100, 134],
    k: [emPe({ a: -82, b: -92, a2: 90, b2: 90 }), emPe({ a: -80, b: -232, a2: 90, b2: 90 })],
    s: ['Um peso acima da cabeça.', 'Dobre o cotovelo para trás.', 'Estique.', 'Troque no fim.'],
    e: 'Cotovelo caindo para o lado.',
    l: 'Faça sentado.',
    d: 'Pause embaixo.',
  },
);
novo(
  'mergulholongo',
  { nivel: 3, musc: 'bs', eq: [] as any[], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Tríceps na cadeira com pernas esticadas',
    m: 'Parte de trás dos braços',
    hand: [82, 105],
    hand2: [85, 105],
    foot: [144, 134],
    foot2: [141, 134],
    apar: PZ.cadeiraAtras2,
    k: [
      { t: -92, pin: ['sh', 89, 69], fa: -40, fa2: -40 },
      { t: -92, pin: ['sh', 91, 84], fa: -40, fa2: -40 },
    ],
    s: [
      'Mãos na beira de uma cadeira firme.',
      'Pernas esticadas, calcanhares no chão.',
      'Dobre os cotovelos.',
      'Empurre.',
    ],
    e: 'Descer demais.',
    l: 'Dobre os joelhos.',
    d: 'Desça em três segundos.',
  },
);
PZ.familia('remada', ['roscaalterna', 'roscaconcentrada']);
PZ.familia('desenvolvimento', ['testa', 'frances', 'tricepsum', 'mergulholongo']);
