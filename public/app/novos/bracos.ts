/* Peito, ombros e braços. */
novo(
  'flexaoinclinada',
  {
    nivel: 1,
    musc: 'pbs',
    eq: [] as any[],
    evitar: ['ombro'],
    abre: [
      [5, 4],
      [13, 4],
    ],
  },
  {
    n: 'Flexão na mesa',
    m: 'Peito, ombros e braços',
    pin: ['f', 56, 134],
    hand: [139, 92],
    hand2: [142, 92],
    apar: ({ banco, par }: any) => {
      banco(132, 176, 95);
      par(168, 95, 168, 140, 6, 9);
    },
    k: [
      { t: -45, h: 135, s: 135, h2: 136, s2: 136, fa: 55, fa2: 55 },
      { t: -36, h: 144, s: 144, h2: 145, s2: 145, fa: 65, fa2: 65 },
    ],
    s: [
      'Apoie as mãos na beira de uma mesa pesada e firme.',
      'Ande para trás até o corpo ficar reto e inclinado.',
      'Leve o peito em direção à mesa.',
      'Empurre até esticar os braços.',
    ],
    e: 'Usar uma mesa leve, que desliza.',
    l: 'Faça na parede.',
  },
);

novo(
  'supinochao',
  {
    nivel: 2,
    musc: 'pbs',
    eq: ['halteres'],
    evitar: ['ombro', 'gest'],
    abre: [
      [9, 7],
      [20, 12],
    ],
  },
  {
    n: 'Supino no chão',
    m: 'Peito, ombros e braços',
    w: 1,
    prop: 'mat',
    pin: ['sh', 76, 132],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, a: -88, b: -90, a2: -84, b2: -90, fa: 22, fa2: 22 },
      { t: 180, hd: 180, a: 8, b: -90, a2: 10, b2: -90, fa: 22, fa2: 22 },
    ],
    s: [
      'Deite no chão com os joelhos dobrados.',
      'Segure os pesos acima do peito.',
      'Desça até os braços encostarem no chão.',
      'Empurre para cima sem bater os pesos.',
    ],
    e: 'Bater os cotovelos no chão.',
    l: 'Use menos peso.',
  },
);

novo(
  'mergulho',
  { nivel: 2, musc: 'b', eq: [] as any[], evitar: ['ombro', 'pressao'] },
  {
    n: 'Tríceps na cadeira',
    m: 'Parte de trás dos braços',
    hand: [82, 105],
    hand2: [85, 105],
    foot: [134, 134],
    foot2: [131, 134],
    apar: ({ banco, par }: any) => {
      banco(50, 84, 108);
      par(54, 108, 54, 140, 5, 9);
    },
    k: [
      { t: -92, pin: ['sh', 85, 69], fa: -10, fa2: -10 },
      { t: -92, pin: ['sh', 87, 84], fa: -10, fa2: -10 },
    ],
    s: [
      'Encoste uma cadeira firme na parede e apoie as mãos na beira.',
      'Tire o quadril do assento, com os pés no chão.',
      'Dobre os cotovelos para trás e desça um pouco.',
      'Empurre até esticar os braços.',
    ],
    e: 'Descer demais e forçar os ombros.',
    l: 'Desça pouco, com os pés mais perto do corpo.',
  },
);

novo(
  'rosca',
  { nivel: 1, musc: 'b', eq: ['halteres'], evitar: [] as any[] },
  {
    n: 'Rosca de bíceps',
    m: 'Braços',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({}), emPe({ a: 94, b: -62, a2: 98, b2: -66 })],
    s: [
      'Em pé, um peso em cada mão, palmas para a frente.',
      'Dobre os cotovelos sem tirá-los do lado do corpo.',
      'Suba até perto dos ombros.',
      'Desça devagar.',
    ],
    e: 'Balançar o tronco para subir o peso.',
    l: 'Um braço de cada vez.',
  },
);

novo(
  'triceps',
  { nivel: 2, musc: 'b', eq: ['halteres'], evitar: ['ombro'] },
  {
    n: 'Tríceps acima da cabeça',
    m: 'Parte de trás dos braços',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({ a: -82, b: -92, a2: -86, b2: -94 }), emPe({ a: -80, b: -232, a2: -84, b2: -234 })],
    s: [
      'Segure os pesos acima da cabeça, braços esticados.',
      'Dobre só os cotovelos, levando os pesos para trás da cabeça.',
      'Mantenha os cotovelos apontados para o teto.',
      'Estique os braços de novo.',
    ],
    e: 'Abrir os cotovelos ou arquear a lombar.',
    l: 'Sentado, com um peso só nas duas mãos.',
  },
);

novo(
  'elevacaofrontal',
  { nivel: 1, musc: 's', eq: ['halteres'], evitar: ['ombro'] },
  {
    n: 'Elevação dos braços à frente',
    m: 'Ombros',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({}), emPe({ a: 6, b: 2, a2: 2, b2: -2 })],
    s: [
      'Em pé, um peso leve em cada mão.',
      'Levante os braços à frente, quase esticados.',
      'Pare na altura dos ombros.',
      'Desça devagar.',
    ],
    e: 'Usar peso demais e jogar o corpo.',
    l: 'Faça sem peso.',
  },
);
