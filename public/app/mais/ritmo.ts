/* Coração. */
novo(
  'corridaparada',
  { nivel: 2, musc: 'tk', eq: [] as any[], evitar: ['joelho', 'gest', 'impacto', 'pressao'] },
  {
    n: 'Corrida no lugar',
    m: 'Pernas e coração',
    time: 1,
    ms: 260,
    k: [
      { ...UP, h: 45, s: 105, h2: 90, s2: 90, a: 120, b: 40, a2: 60, b2: -30, pin: ['h', 100, 78] },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 74] },
      { ...UP, h2: 45, s2: 105, a2: 120, b2: 40, a: 60, b: -30, pin: ['h', 100, 78] },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 74] },
    ],
    s: ['Corra sem sair do lugar.', 'Pise leve.', 'Braços soltos.', 'Respire no ritmo.'],
    e: 'Bater os pés.',
    l: 'Marche.',
    d: 'Aumente o ritmo.',
  },
);
novo(
  'calcanharbumbum',
  { nivel: 2, musc: 'tk', eq: [] as any[], evitar: ['joelho', 'gest', 'impacto', 'pressao'] },
  {
    n: 'Corrida com calcanhar atrás',
    m: 'Parte de trás da coxa e coração',
    time: 1,
    ms: 330,
    k: [
      { ...UP, h: 100, s: 215, a: 120, b: 40, a2: 60, b2: -30, pin: ['h', 100, 78], h2: 90 },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 74] },
      { ...UP, h2: 100, s2: 215, a2: 120, b2: 40, a: 60, b: -30, pin: ['h', 100, 78] },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 74] },
    ],
    s: [
      'Corra no lugar.',
      'Leve os calcanhares em direção ao bumbum.',
      'Tronco reto.',
      'Pise leve.',
    ],
    e: 'Inclinar para a frente.',
    l: 'Faça andando.',
    d: 'Acelere.',
  },
);
novo(
  'chutefrente',
  { nivel: 1, musc: 'ta', eq: [] as any[], evitar: ['gest'] },
  {
    n: 'Chutes baixos à frente',
    m: 'Pernas e coração',
    time: 1,
    ms: 700,
    k: [
      emPe({ h: 35, s: 40, a: 20, b: -20, pin: ['h', 100, 78] }),
      emPe({ h2: 35, s2: 40, a2: 20, b2: -20, pin: ['h', 100, 78] }),
    ],
    s: [
      'Em pé.',
      'Chute à frente, sem força.',
      'Alterne as pernas.',
      'Mão oposta em direção ao pé.',
    ],
    e: 'Jogar o tronco para trás.',
    l: 'Chute baixo.',
    d: 'Chute mais alto.',
  },
);
novo(
  'socos',
  { nivel: 1, musc: 'sba', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Socos no ar',
    m: 'Braços e coração',
    time: 1,
    ms: 380,
    pin: ['f', 100, 134],
    k: [
      emPe({ a: 5, b: 0, a2: 55, b2: -80, h: 75, s: 97, h2: 105, s2: 100 }),
      emPe({ a: 55, b: -80, a2: 5, b2: 0, h: 75, s: 97, h2: 105, s2: 100 }),
    ],
    s: [
      'Um pé à frente, joelhos soltos.',
      'Mãos perto do rosto.',
      'Soque alternando.',
      'Volte a mão rápido.',
    ],
    e: 'Travar o cotovelo.',
    l: 'Soque devagar.',
    d: 'Segure garrafas leves.',
  },
);
novo(
  'passolado',
  { nivel: 1, musc: 'tg', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Passo para o lado',
    m: 'Pernas e coração',
    giro: 70,
    time: 1,
    ms: 650,
    abre: [
      [2, 2, 0, 0],
      [4, 6, 5, 11],
    ],
    toca: 1,
    k: [
      emPe({ a: 90, b: 88, cu: 1, lz2: 0, pin: ['h', 100, 79] }),
      emPe({ a: 90, b: 88, a2: 95, b2: 88, cu: 0.45, lz2: 4, pin: ['h', 100, 79] }),
    ],
    s: ['Dê um passo para o lado.', 'Junte o outro pé.', 'Volte.', 'Abra os braços junto.'],
    e: 'Arrastar os pés.',
    l: 'Passos curtos.',
    d: 'Acelere.',
  },
);
novo(
  'polisemsalto',
  { nivel: 1, musc: 'tks', eq: [] as any[], evitar: ['ombro'] },
  {
    n: 'Polichinelo sem salto',
    m: 'Coração e corpo todo',
    giro: 70,
    time: 1,
    side: 1,
    ms: 650,
    abre: [
      [1, 2, 0, 0],
      [5, 8, 0, 0],
    ],
    toca: 1,
    k: [
      emPe({ cu: 1, lz2: 0, pin: ['h', 100, 78] }),
      emPe({ cu: -0.9, lz2: 17, pin: ['h', 100, 79] }),
    ],
    s: ['Em pé, braços ao lado.', 'Abra uma perna e suba os braços.', 'Volte.', 'Troque de perna.'],
    e: 'Movimento travado.',
    l: 'Braços só até o ombro.',
    d: 'Acelere.',
  },
);
novo(
  'esquiador',
  { nivel: 2, musc: 'tgs', eq: [] as any[], evitar: ['joelho', 'gest'] },
  {
    n: 'Balanço de esquiador',
    m: 'Pernas e coração',
    time: 1,
    ms: 750,
    pin: ['f', 95, 134],
    k: [
      { t: -45, a: 150, b: 150, a2: 153, b2: 153, h: 45, s: 105, h2: 49, s2: 108, fa: 22, fa2: 22 },
      emPe({ a: -70, b: -74, a2: -66, b2: -70 }),
    ],
    s: [
      'Agache um pouco, braços atrás.',
      'Suba levando os braços para cima.',
      'Volte.',
      'Siga o ritmo.',
    ],
    e: 'Curvar as costas.',
    l: 'Agache menos.',
    d: 'Suba na ponta dos pés.',
  },
);
novo(
  'joelhopalma',
  { nivel: 1, musc: 'ta', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Joelho ao encontro das mãos',
    m: 'Abdômen e coração',
    time: 1,
    ms: 600,
    pin: ['h', 100, 78],
    k: [
      emPe({ a: -40, b: -70, a2: -36, b2: -66 }),
      emPe({ h: 8, s: 100, a: 60, b: 30, a2: 64, b2: 34 }),
    ],
    s: ['Braços para cima.', 'Suba um joelho.', 'Desça as mãos até ele.', 'Volte.'],
    e: 'Curvar demais as costas.',
    l: 'Joelho mais baixo.',
    d: 'Alterne mais rápido.',
  },
);
PZ.familia('marcha', [
  'corridaparada',
  'calcanharbumbum',
  'chutefrente',
  'socos',
  'passolado',
  'polisemsalto',
  'esquiador',
  'joelhopalma',
]);
