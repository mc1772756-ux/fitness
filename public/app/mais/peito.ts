/* Peito. */
novo(
  'flexaoaberta',
  { nivel: 3, musc: 'ps', eq: [] as any[], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Flexão com mãos abertas',
    m: 'Peito e ombros',
    prop: 'mat',
    pin: ['f', 40, 129],
    hand: [131, 135],
    hand2: [134, 135],
    abre: [
      [9, 9],
      [20, 11],
    ],
    k: [
      { t: -22, h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -7, h: 173, s: 173, h2: 173, s2: 173, fa: 75, fa2: 75 },
    ],
    s: [
      'Mãos bem mais abertas que os ombros.',
      'Corpo reto.',
      'Desça o peito.',
      'Suba sem travar os cotovelos.',
    ],
    e: 'Quadril caído.',
    l: 'Apoie os joelhos.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'flexaofechada',
  { nivel: 3, musc: 'bp', eq: [] as any[], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Flexão com mãos juntas',
    m: 'Parte de trás dos braços e peito',
    prop: 'mat',
    pin: ['f', 40, 129],
    hand: [131, 135],
    hand2: [134, 135],
    abre: [
      [0, -6],
      [6, -6],
    ],
    k: [
      { t: -22, h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -7, h: 173, s: 173, h2: 173, s2: 173, fa: 75, fa2: 75 },
    ],
    s: [
      'Mãos quase juntas embaixo do peito.',
      'Cotovelos rentes ao corpo.',
      'Desça com controle.',
      'Suba.',
    ],
    e: 'Abrir os cotovelos.',
    l: 'Apoie os joelhos.',
    d: 'Pause embaixo.',
  },
);
novo(
  'flexaopes',
  { nivel: 3, musc: 'ps', eq: [] as any[], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Flexão com os pés na cadeira',
    m: 'Peito e ombros',
    prop: 'mat',
    pin: ['f', 46, 98],
    hand: [136, 135],
    hand2: [139, 135],
    abre: [
      [5, 4],
      [14, 4],
    ],
    apar: PZ.cadeiraPes,
    k: [
      { t: -2, h: 178, s: 178, h2: 178, s2: 178, fa: 75, fa2: 75 },
      { t: 10, h: 190, s: 190, h2: 190, s2: 190, fa: 75, fa2: 75 },
    ],
    s: [
      'Apoie a ponta dos pés numa cadeira firme.',
      'Mãos no chão.',
      'Desça o peito.',
      'Suba com o corpo reto.',
    ],
    e: 'Cadeira solta.',
    l: 'Faça a flexão no chão.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'flexaoquadril',
  { nivel: 3, musc: 'sb', eq: [] as any[], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Flexão de ombros com quadril alto',
    m: 'Ombros e braços',
    prop: 'mat',
    pin: ['f', 60, 129],
    hand: [136, 135],
    hand2: [139, 135],
    abre: [
      [5, 4],
      [13, 4],
    ],
    k: [
      { t: 25, h: 124, s: 124, h2: 124, s2: 124, hd: 55, fa: 70, fa2: 70 },
      { t: 41, h: 130, s: 130, h2: 130, s2: 130, hd: 58, fa: 70, fa2: 70 },
    ],
    s: [
      'Mãos no chão e quadril para cima.',
      'Corpo em forma de V.',
      'Dobre os cotovelos e aproxime a cabeça do chão.',
      'Empurre.',
    ],
    e: 'Bater a cabeça por pressa.',
    l: 'Desça pouco.',
    d: 'Aproxime os pés das mãos.',
  },
);
novo(
  'supinoum',
  { nivel: 2, musc: 'pba', eq: ['halteres', 'banco'], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Supino com um braço',
    m: 'Peito e braços',
    side: 1,
    w: 1,
    prop: 'bench',
    pin: ['sh', 76, 102],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -88, b: -90, a2: 30, b2: -90 },
      { t: 180, hd: 180, fa: 22, fa2: 22, a: 28, b: -90, a2: 30, b2: -90 },
    ],
    s: [
      'Deite no banco.',
      'Segure o outro peso parado.',
      'Desça e suba um braço.',
      'Troque de braço no fim.',
    ],
    e: 'Girar o tronco.',
    l: 'Use pouco peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'supinofechado',
  { nivel: 2, musc: 'bp', eq: ['halteres', 'banco'], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Supino com pesos juntos',
    m: 'Parte de trás dos braços e peito',
    abre: [
      [-4, -6],
      [0, -6],
    ],
    w: 1,
    prop: 'bench',
    pin: ['sh', 76, 102],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -88, b: -90, a2: -84, b2: -90 },
      { t: 180, hd: 180, fa: 22, fa2: 22, a: 28, b: -90, a2: 32, b2: -90 },
    ],
    s: [
      'Deite no banco, pesos juntos sobre o peito.',
      'Cotovelos rentes ao corpo.',
      'Desça devagar.',
      'Empurre.',
    ],
    e: 'Abrir os cotovelos.',
    l: 'Use menos peso.',
    d: 'Pause embaixo.',
  },
);
novo(
  'supinochaoum',
  { nivel: 2, musc: 'pb', eq: ['halteres'], evitar: ['ombro', 'gest', 'pressao'] },
  {
    n: 'Supino no chão com um braço',
    m: 'Peito e braços',
    side: 1,
    w: 1,
    prop: 'mat',
    pin: ['sh', 76, 132],
    foot: [138, 134],
    foot2: [134, 134],
    um: 1,
    k: [
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -88, b: -90, a2: -5, b2: 0 },
      { t: 180, hd: 180, fa: 22, fa2: 22, a: 10, b: -90, a2: -5, b2: 0 },
    ],
    s: [
      'Deite com os joelhos dobrados.',
      'Um peso na mão, o outro braço no chão.',
      'Desça até o cotovelo tocar o chão.',
      'Empurre.',
    ],
    e: 'Girar o quadril.',
    l: 'Use pouco peso.',
    d: 'Pause no chão.',
  },
);
novo(
  'crucifixochao',
  { nivel: 2, musc: 'p', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Crucifixo no chão',
    m: 'Peito',
    abre: [
      [1, 0],
      [10, 20],
    ],
    w: 1,
    prop: 'mat',
    pin: ['sh', 76, 132],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -90, b: -90, a2: -90, b2: -90, cu: 1 },
      { t: 180, hd: 180, fa: 22, fa2: 22, a: -90, b: -90, a2: -90, b2: -90, cu: 0.14 },
    ],
    s: [
      'Deite com os joelhos dobrados.',
      'Pesos acima do peito.',
      'Abra os braços até quase o chão.',
      'Feche.',
    ],
    e: 'Esticar os cotovelos.',
    l: 'Abra menos.',
    d: 'Desça em três segundos.',
  },
);
PZ.familia('parede', ['flexaoaberta', 'flexaofechada', 'flexaopes']);
PZ.familia('desenvolvimento', ['flexaoquadril']);
PZ.familia('supino', ['supinoum', 'supinofechado', 'supinochaoum', 'crucifixochao']);
