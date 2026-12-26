/* Mais pernas e glúteos. */
novo(
  'passada',
  {
    nivel: 2,
    musc: 'tg',
    eq: [] as any[],
    evitar: ['joelho', 'gest'],
  },
  {
    n: 'Passada à frente',
    m: 'Pernas e glúteos',
    side: 1,
    k: [
      { ...UP, pin: ['h', 90, 78], foot: [92, 134], foot2: [88, 134] },
      { ...UP, pin: ['h', 100, 97], foot: [126, 134], foot2: [62, 128], fa2: 70 },
    ],
    s: [
      'Fique em pé, com as mãos na cintura ou ao lado do corpo.',
      'Dê um passo largo para a frente.',
      'Desça até os dois joelhos ficarem perto de 90 graus.',
      'Empurre com o pé da frente e volte.',
    ],
    e: 'Deixar o joelho da frente cair para dentro.',
    l: 'Desça só até a metade e segure numa parede.',
    d: 'Segure um peso em cada mão.',
  },
);

novo(
  'bulgaro',
  {
    nivel: 3,
    musc: 'tg',
    eq: [] as any[],
    evitar: ['joelho', 'gest'],
  },
  {
    n: 'Agachamento com o pé na cadeira',
    m: 'Pernas e glúteos',
    side: 1,
    apar: ({ banco, par }: any) => {
      banco(40, 70, 114);
      par(46, 114, 46, 140, 5, 9);
      par(66, 114, 66, 140, 5, 9);
    },
    k: [
      { ...UP, fa2: 178, pin: ['h', 92, 82], foot: [110, 134], foot2: [64, 109] },
      { ...UP, t: -80, fa2: 178, pin: ['h', 90, 100], foot: [110, 134], foot2: [64, 109] },
    ],
    s: [
      'Fique de costas para uma cadeira firme, encostada na parede.',
      'Apoie o peito do pé de trás no assento.',
      'Desça reto, com o peso no pé da frente.',
      'Suba empurrando o chão. Troque de perna no fim da série.',
    ],
    e: 'Ficar perto demais da cadeira.',
    l: 'Faça a passada no chão, sem cadeira.',
    d: 'Segure um peso em cada mão.',
  },
);

novo(
  'terraunilateral',
  {
    nivel: 3,
    musc: 'gct',
    eq: ['halteres'],
    evitar: ['coluna', 'gest'],
  },
  {
    n: 'Levantamento com uma perna',
    m: 'Glúteos, parte de trás da coxa e equilíbrio',
    w: 1,
    side: 1,
    pin: ['f', 100, 134],
    k: [
      emPe({ h2: 92, s2: 100 }),
      { t: -12, a: 90, b: 90, a2: 90, b2: 90, h: 86, s: 92, h2: 172, s2: 178, fa: 22, fa2: 90 },
    ],
    s: [
      'Em pé, segure um peso em cada mão.',
      'Tire um pé do chão.',
      'Incline o tronco e leve essa perna para trás, em linha reta.',
      'Volte apertando o glúteo. Troque de perna no fim da série.',
    ],
    e: 'Girar o quadril e curvar as costas.',
    l: 'Apoie uma mão na parede e faça sem peso.',
    d: 'Desça em três segundos.',
  },
);

novo(
  'coiceempe',
  {
    nivel: 1,
    musc: 'g',
    eq: [] as any[],
    evitar: ['gest'],
  },
  {
    n: 'Coice em pé com apoio',
    m: 'Glúteos',
    side: 1,
    pin: ['f', 100, 134],
    hand: [137, 72],
    hand2: [140, 72],
    apar: ({ banco, barra, par }: any) => {
      par(139, 74, 139, 140, 5, 18);
      barra([139, 74, 18], [139, 74, -18], 7);
      banco(139, 166, 108, 18);
      par(163, 108, 163, 140, 5, 18);
    },
    k: [
      { t: -68, h: 90, s: 92, h2: 94, s2: 100, fa: 22, fa2: 22 },
      { t: -68, h: 90, s: 92, h2: 138, s2: 148, fa: 22, fa2: 60 },
    ],
    s: [
      'Segure no encosto de uma cadeira firme.',
      'Incline um pouco o tronco.',
      'Leve uma perna para trás, apertando o glúteo.',
      'Volte devagar. Troque de perna no fim da série.',
    ],
    e: 'Arquear a lombar para subir mais.',
    l: 'Suba menos a perna.',
    d: 'Segure dois segundos no alto.',
  },
);

novo(
  'abducaoempe',
  {
    nivel: 1,
    musc: 'g',
    eq: [] as any[],
    evitar: [] as any[],
  },
  {
    giro: 250,
    n: 'Abrir a perna em pé com apoio',
    m: 'Glúteos, lateral do quadril',
    side: 1,
    pin: ['f', 100, 134],
    hand: [132, 72],
    hand2: [135, 72],
    apar: ({ banco, barra, par }: any) => {
      par(134, 74, 134, 140, 5, 18);
      barra([134, 74, 18], [134, 74, -18], 7);
      banco(134, 160, 108, 18);
      par(157, 108, 157, 140, 5, 18);
    },
    k: [
      { t: -80, h: 90, s: 90, h2: 90, s2: 90, fa: 22, fa2: 22, cp2: 1, lz2: 0 },
      { t: -80, h: 90, s: 90, h2: 90, s2: 90, fa: 22, fa2: 22, cp2: 0.75, lz2: 14 },
    ],
    s: [
      'Segure no encosto de uma cadeira firme.',
      'Fique com o tronco reto e o pé de apoio no chão.',
      'Abra a outra perna para o lado, sem girar o pé.',
      'Volte devagar. Troque de perna no fim da série.',
    ],
    e: 'Inclinar o tronco para o outro lado.',
    l: 'Abra pouco.',
    d: 'Segure três segundos aberta.',
  },
);

novo(
  'pantsentado',
  {
    nivel: 1,
    musc: 'k',
    eq: [] as any[],
    evitar: [] as any[],
  },
  {
    n: 'Panturrilha sentado',
    m: 'Panturrilhas',
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      {
        t: -90,
        a: 75,
        b: 25,
        a2: 77,
        b2: 27,
        foot: [120, 134],
        foot2: [124, 134],
        fa: 22,
        fa2: 22,
      },
      {
        t: -90,
        a: 70,
        b: 20,
        a2: 72,
        b2: 22,
        foot: [120, 126],
        foot2: [124, 126],
        fa: 68,
        fa2: 68,
      },
    ],
    s: [
      'Sente na beira da cadeira, pés no chão.',
      'Apoie as mãos sobre as coxas.',
      'Levante os calcanhares o mais alto que puder.',
      'Desça devagar.',
    ],
    e: 'Fazer rápido, quicando.',
    l: 'Faça sem segurar no alto.',
    d: 'Apoie um peso sobre os joelhos.',
  },
);

novo(
  'salto',
  {
    nivel: 3,
    musc: 'tgk',
    eq: [] as any[],
    evitar: ['joelho', 'coluna', 'gest', 'pressao', 'impacto'],
  },
  {
    n: 'Agachamento com salto',
    m: 'Pernas e coração',
    ms: 500,
    k: [
      { ...UP, pin: ['f', 98, 134], a: 100, b: 90, a2: 104, b2: 92 },
      {
        t: -55,
        a: 140,
        b: 120,
        a2: 143,
        b2: 123,
        h: 15,
        s: 110,
        h2: 20,
        s2: 114,
        fa: 22,
        fa2: 22,
        pin: ['f', 98, 134],
      },
      { ...UP, a: 100, b: 90, a2: 104, b2: 92, pin: ['f', 98, 134] },
      { ...UP, a: 0, b: -20, a2: 4, b2: -16, fa: 70, fa2: 70, pin: ['f', 100, 112] },
    ],
    s: [
      'Fique em pé, pés na largura dos ombros.',
      'Agache um pouco, levando os braços para trás.',
      'Salte, jogando os braços para a frente.',
      'Caia na ponta dos pés, dobrando os joelhos.',
    ],
    e: 'Cair com as pernas duras.',
    l: 'Agache e suba na ponta dos pés, sem saltar.',
    d: 'Desça mais antes de saltar.',
  },
);
