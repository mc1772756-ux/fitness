/* Variações de agachamento. */
novo(
  'sumopeso',
  { nivel: 2, musc: 'tga', eq: ['halteres'], evitar: ['joelho', 'gest'] },
  {
    n: 'Agachamento aberto com peso',
    m: 'Pernas e glúteos',
    w: 1,
    um: 'meio',
    abre: [
      [9, -5, 6, 12],
      [10, -5, 13, 14],
    ],
    pin: ['f', 95, 134],
    k: [
      emPe({ a: 62, b: -58, a2: 66, b2: -54 }),
      PZ.com(PZ.FUNDO, { a: 62, b: -58, a2: 66, b2: -54 }),
    ],
    s: [
      'Afaste os pés além dos ombros, pontas para fora.',
      'Segure um peso junto do peito.',
      'Desça com os joelhos na direção dos pés.',
      'Suba apertando os glúteos.',
    ],
    e: 'Joelhos caindo para dentro.',
    l: 'Faça sem peso e desça menos.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'agachalento',
  { nivel: 2, musc: 'tg', eq: [] as any[], evitar: ['joelho'] },
  {
    n: 'Agachamento lento',
    m: 'Pernas e glúteos',
    ms: 2400,
    pin: ['f', 95, 134],
    k: [emPe({ a: 8, b: 0, a2: 12, b2: 4 }), PZ.com(PZ.FUNDO, { a: 8, b: 0, a2: 12, b2: 4 })],
    s: [
      'Em pé, braços à frente.',
      'Desça contando quatro segundos.',
      'Pare um instante embaixo.',
      'Suba contando dois segundos.',
    ],
    e: 'Perder a postura no fim.',
    l: 'Desça menos.',
    d: 'Faça uma pausa de três segundos.',
  },
);
novo(
  'agachapanturrilha',
  { nivel: 2, musc: 'tgk', eq: [] as any[], evitar: ['joelho'] },
  {
    n: 'Agachar e subir na ponta dos pés',
    m: 'Pernas e glúteos',
    pin: ['f', 95, 134],
    k: [
      PZ.com(PZ.FUNDO, { a: 0, b: 0, a2: 4, b2: 4 }),
      emPe({ a: 90, b: 88, fa: 62, fa2: 62, pin: ['f', 99, 125] }),
    ],
    s: [
      'Agache com os braços à frente.',
      'Suba até ficar em pé.',
      'Continue até a ponta dos pés.',
      'Desça os calcanhares e agache.',
    ],
    e: 'Perder o equilíbrio com pressa.',
    l: 'Apoie uma mão na parede.',
    d: 'Segure um peso junto do peito.',
  },
);
novo(
  'agachafrente',
  { nivel: 3, musc: 'tga', eq: ['halteres'], evitar: ['joelho', 'ombro', 'gest'] },
  {
    n: 'Agachamento com pesos nos ombros',
    m: 'Pernas e glúteos',
    w: 1,
    pin: ['f', 95, 134],
    k: [
      emPe({ a: 45, b: -75, a2: 49, b2: -72 }),
      PZ.com(PZ.FUNDO, { a: 45, b: -75, a2: 49, b2: -72 }),
    ],
    s: [
      'Apoie um peso em cada ombro.',
      'Cotovelos um pouco à frente.',
      'Desça com o peito aberto.',
      'Suba empurrando o chão.',
    ],
    e: 'Deixar os cotovelos caírem.',
    l: 'Segure um peso só, junto do peito.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'agachahalter',
  { nivel: 2, musc: 'tg', eq: ['halteres'], evitar: ['joelho'] },
  {
    n: 'Agachamento com pesos ao lado',
    m: 'Pernas e glúteos',
    w: 1,
    pin: ['f', 95, 134],
    k: [emPe({ a: 90, b: 90, a2: 90, b2: 90 }), PZ.com(PZ.FUNDO, { a: 90, b: 90, a2: 90, b2: 90 })],
    s: [
      'Em pé, um peso em cada mão ao lado do corpo.',
      'Leve o quadril para trás.',
      'Desça sem curvar as costas.',
      'Suba apertando os glúteos.',
    ],
    e: 'Curvar os ombros para a frente.',
    l: 'Use menos peso.',
    d: 'Pare um segundo embaixo.',
  },
);
novo(
  'agachadesenvolve',
  { nivel: 3, musc: 'tgs', eq: ['halteres'], evitar: ['joelho', 'ombro', 'gest', 'pressao'] },
  {
    n: 'Agachar e empurrar os pesos',
    m: 'Pernas e glúteos',
    w: 1,
    pin: ['f', 95, 134],
    k: [
      PZ.com(PZ.FUNDO, { a: 65, b: -82, a2: 69, b2: -86 }),
      emPe({ a: -80, b: -90, a2: -84, b2: -92 }),
    ],
    s: [
      'Pesos na altura dos ombros.',
      'Agache até onde der.',
      'Suba e, no embalo, empurre os pesos para cima.',
      'Desça os pesos e agache de novo.',
    ],
    e: 'Arquear a lombar ao empurrar.',
    l: 'Faça sem peso.',
    d: 'Use mais peso, com a mesma forma.',
  },
);
novo(
  'agachalado',
  { nivel: 2, musc: 'tg', eq: [] as any[], evitar: ['joelho', 'gest'] },
  {
    n: 'Agachamento para o lado',
    m: 'Pernas e glúteos',
    giro: 70,
    side: 1,
    pin: ['f', 98, 134],
    abre: [
      [2, 2, 1, 2],
      [3, 3, 6, 4],
    ],
    k: [
      emPe({ a: 40, b: -20, a2: 44, b2: -16, lz2: 0 }),
      {
        t: -68,
        a: 20,
        b: 0,
        a2: 24,
        b2: 4,
        h: 30,
        s: 108,
        h2: 92,
        s2: 92,
        fa: 22,
        fa2: 22,
        lz2: 16,
        cp2: 0.85,
      },
    ],
    s: [
      'Em pé, pés juntos.',
      'Dê um passo largo para o lado.',
      'Dobre essa perna e leve o quadril para trás.',
      'Empurre e volte. Troque de lado.',
    ],
    e: 'Deixar o joelho passar para dentro.',
    l: 'Dê um passo menor.',
    d: 'Segure um peso no peito.',
  },
);
PZ.familia('agachamento', [
  'sumopeso',
  'agachalento',
  'agachapanturrilha',
  'agachafrente',
  'agachahalter',
  'agachadesenvolve',
  'agachalado',
]);
