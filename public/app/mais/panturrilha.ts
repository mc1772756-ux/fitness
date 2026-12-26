/* Panturrilhas. */
novo(
  'pantpeso',
  { nivel: 2, musc: 'k', eq: ['halteres'], evitar: [] as any[] },
  {
    n: 'Panturrilha em pé com pesos',
    m: 'Panturrilhas',
    w: 1,
    k: [emPe({ pin: ['f', 100, 134] }), emPe({ fa: 62, fa2: 62, pin: ['f', 104, 125] })],
    s: ['Um peso em cada mão.', 'Suba na ponta dos pés.', 'Segure um segundo.', 'Desça devagar.'],
    e: 'Quicar.',
    l: 'Faça sem peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'pantuma',
  { nivel: 3, musc: 'k', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Panturrilha em uma perna',
    m: 'Panturrilhas',
    side: 1,
    k: [
      emPe({ a: 30, b: -10, h2: 92, s2: 160, pin: ['f', 100, 134] }),
      emPe({ a: 30, b: -10, h2: 92, s2: 160, fa: 62, pin: ['f', 104, 125] }),
    ],
    s: [
      'Apoie a mão numa parede.',
      'Tire um pé do chão.',
      'Suba na ponta do outro.',
      'Desça devagar. Troque no fim.',
    ],
    e: 'Balançar o corpo.',
    l: 'Use os dois pés.',
    d: 'Segure um peso.',
  },
);
novo(
  'pontapecima',
  { nivel: 1, musc: 'k', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Levantar a ponta dos pés',
    m: 'Panturrilhas e canela',
    k: [emPe({ pin: ['f', 100, 134] }), emPe({ fa: -8, fa2: -8, pin: ['f', 100, 134] })],
    s: [
      'Encoste as costas numa parede.',
      'Calcanhares no chão.',
      'Levante a ponta dos pés.',
      'Desça devagar.',
    ],
    e: 'Dobrar o quadril.',
    l: 'Faça sentado.',
    d: 'Afaste mais os pés da parede.',
  },
);
PZ.familia('panturrilha', ['pantpeso', 'pantuma', 'pontapecima']);
