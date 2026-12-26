/* Mais cardio. */
novo(
  'polichinelo',
  {
    nivel: 2,
    musc: 'tks',
    eq: [] as any[],
    evitar: ['joelho', 'ombro', 'gest', 'pressao', 'impacto'],
    abre: [
      [1, 2, 0, 0],
      [6, 9, 10, 21],
    ],
  },
  {
    giro: 70,
    n: 'Polichinelo',
    m: 'Coração e corpo todo',
    time: 1,
    ms: 420,
    k: [emPe({ cu: 1, pin: ['h', 100, 78] }), emPe({ cu: -0.9, pin: ['h', 100, 80] })],
    s: [
      'Em pé, pés juntos e braços ao lado.',
      'Salte abrindo as pernas e subindo os braços.',
      'Salte de volta.',
      'Pise leve, com os joelhos soltos.',
    ],
    e: 'Cair com o pé chapado e duro.',
    l: 'Abra uma perna por vez, sem saltar.',
    d: 'Aumente o ritmo.',
  },
);

novo(
  'joelhoalto',
  {
    nivel: 3,
    musc: 'ta',
    eq: [] as any[],
    evitar: ['joelho', 'gest', 'pressao', 'impacto'],
  },
  {
    n: 'Corrida parada com joelho alto',
    m: 'Coração e pernas',
    time: 1,
    ms: 330,
    k: [
      { ...UP, h: -2, s: 92, h2: 92, s2: 90, a: 125, b: 45, a2: 55, b2: -40, pin: ['h', 100, 76] },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 73] },
      { ...UP, h2: -2, s2: 92, a2: 125, b2: 45, a: 55, b: -40, pin: ['h', 100, 76] },
      { ...UP, a: 90, b: 0, a2: 92, b2: 2, pin: ['h', 100, 73] },
    ],
    s: [
      'Em pé, comece correndo sem sair do lugar.',
      'Suba os joelhos até a altura do quadril.',
      'Mexa os braços junto.',
      'Caia na ponta dos pés.',
    ],
    e: 'Jogar o tronco para trás.',
    l: 'Marche, sem saltar.',
    d: 'Faça mais rápido.',
  },
);
