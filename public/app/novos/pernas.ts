/* Pernas, glúteos e cardio. */
novo(
  'agachaparede',
  { nivel: 2, musc: 'tg', eq: [] as any[], evitar: ['joelho', 'pressao'] },
  {
    n: 'Agachamento parado na parede',
    m: 'Pernas e glúteos',
    time: 1,
    pin: ['f', 104, 134],
    apar: ({ placa, G }: any) =>
      placa(
        [
          [68, 20, 24],
          [68, 141, 24],
          [68, 141, -24],
          [68, 20, -24],
        ],
        G,
        -90,
        0.5,
      ),
    k: [emPe({ h: 0, s: 90, h2: 2, s2: 91 }), emPe({ h: -2, s: 90, h2: 0, s2: 91 })],
    s: [
      'Encoste as costas na parede, com os pés um passo à frente.',
      'Escorregue para baixo até onde for confortável.',
      'Segure, com os joelhos alinhados aos pés.',
      'Respire o tempo todo e suba devagar.',
    ],
    e: 'Prender a respiração ou descer demais.',
    l: 'Desça só um pouco.',
  },
);

novo(
  'degrau',
  { nivel: 2, musc: 'tg', eq: [] as any[], evitar: ['joelho'] },
  {
    n: 'Subida no degrau',
    m: 'Pernas e glúteos',
    side: 1,
    foot: [126, 114.5],
    apar: ({ banco, par }: any) => {
      banco(112, 156, 122);
      par(116, 122, 116, 140, 5, 9);
    },
    ms: 750,
    liso: 1,
    k: [
      { ...UP, t: -80, pin: ['h', 104, 88], foot2: [96, 134] },
      { ...UP, t: -80, fa2: 45, pin: ['h', 113, 73], foot2: [98, 106] },
      { ...UP, pin: ['h', 122, 59], foot2: [120, 114.5] },
      { ...UP, t: -80, fa2: 45, pin: ['h', 113, 73], foot2: [98, 106] },
    ],
    s: [
      'Fique de frente para um degrau firme e baixo.',
      'Apoie o pé inteiro no degrau.',
      'Empurre com esse pé até ficar em pé em cima.',
      'Desça devagar. Troque de perna no fim da série.',
    ],
    e: 'Dar impulso com o pé de baixo.',
    l: 'Use um degrau mais baixo e segure no corrimão.',
  },
);

novo(
  'agachaafastado',
  { nivel: 2, musc: 'tg', eq: [] as any[], evitar: ['joelho', 'gest'] },
  {
    n: 'Agachamento com um pé à frente',
    m: 'Pernas, glúteos e equilíbrio',
    side: 1,
    foot: [120, 134],
    foot2: [70, 130],
    k: [
      { ...UP, pin: ['h', 96, 82], fa2: 70 },
      { ...UP, pin: ['h', 96, 106], fa2: 70 },
    ],
    s: [
      'Coloque um pé à frente e o outro atrás, como um passo parado.',
      'Desça reto, levando o joelho de trás em direção ao chão.',
      'Mantenha o peso no pé da frente.',
      'Suba sem tirar os pés do lugar.',
    ],
    e: 'Deixar o joelho da frente cair para dentro.',
    l: 'Segure na parede e desça menos.',
  },
);

novo(
  'pelvica',
  { nivel: 2, musc: 'gt', eq: ['banco'], evitar: ['gest'] },
  {
    n: 'Elevação de quadril no banco',
    m: 'Glúteos e parte de trás da coxa',
    pin: ['sh', 68, 108],
    foot: [130, 134],
    foot2: [134, 134],
    apar: ({ banco, par }: any) => {
      banco(40, 70, 114);
      par(48, 114, 48, 140, 5, 9);
    },
    k: [
      { t: 218, hd: 230, a: 30, b: 10, a2: 34, b2: 10, fa: 10, fa2: 10 },
      { t: 180, hd: 200, a: 8, b: 0, a2: 10, b2: 0, fa: 10, fa2: 10 },
    ],
    s: [
      'Apoie as costas na beira de um banco firme ou sofá.',
      'Pés no chão, na largura do quadril.',
      'Suba o quadril até ficar reto com os joelhos.',
      'Aperte os glúteos e desça devagar.',
    ],
    e: 'Arquear a lombar no alto.',
    l: 'Faça a ponte no chão.',
  },
);

novo(
  'coice',
  { nivel: 1, musc: 'g', eq: [] as any[], evitar: ['gest'] },
  {
    n: 'Coice de glúteo em quatro apoios',
    m: 'Glúteos',
    side: 1,
    prop: 'mat',
    pin: ['k', 78, 133],
    hand: [116, 136],
    hand2: [119, 136],
    k: [
      { t: -8, h: 90, s: 180, h2: 92, s2: 180, fa: 170, fa2: 170 },
      { t: -8, h: 90, s: 180, h2: 178, s2: 265, fa: 170, fa2: 265 },
    ],
    s: [
      'Fique de quatro apoios.',
      'Com o joelho dobrado, leve um pé em direção ao teto.',
      'Pare quando a coxa ficar na linha das costas.',
      'Volte devagar. Troque de perna no fim da série.',
    ],
    e: 'Afundar a lombar para subir mais.',
    l: 'Suba menos.',
  },
);

novo(
  'flexajoelho',
  { nivel: 1, musc: 't', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Dobrar o joelho em pé',
    m: 'Parte de trás da coxa',
    side: 1,
    pin: ['f', 100, 134],
    k: [emPe({}), emPe({ h2: 96, s2: 215, fa2: 130 })],
    s: [
      'Em pé, apoie as mãos numa cadeira ou parede.',
      'Leve o calcanhar em direção ao glúteo.',
      'Segure um segundo.',
      'Desça devagar. Troque de perna no fim da série.',
    ],
    e: 'Jogar o joelho para a frente.',
    l: 'Suba só até a metade.',
  },
);

novo(
  'extensaojoelho',
  { nivel: 1, musc: 't', eq: [] as any[], evitar: ['joelho'] },
  {
    n: 'Esticar o joelho sentado',
    m: 'Parte da frente da coxa',
    prop: 'chair',
    pin: ['h', 76, 108],
    k: [
      emPe({ a: 96, b: 45, a2: 92, b2: 45, h: 2, s: 95, h2: 6, s2: 95 }),
      emPe({ a: 96, b: 45, a2: 92, b2: 45, h: 2, s: 5, h2: 6, s2: 95, fa: -60 }),
    ],
    s: [
      'Sente numa cadeira, com as costas retas.',
      'Estique um joelho até a perna ficar quase reta.',
      'Segure dois segundos.',
      'Desça devagar e alterne as pernas.',
    ],
    e: 'Chutar com impulso.',
    l: 'Estique só até a metade.',
  },
);

novo(
  'marchasentada',
  { nivel: 1, musc: 't', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Marcha sentada',
    m: 'Aquecimento sem impacto',
    time: 1,
    prop: 'chair',
    pin: ['h', 76, 108],
    ms: 600,
    k: [
      [2, 6],
      [-28, 6],
      [2, 6],
      [2, -28],
    ].map(([h, h2]) => emPe({ a: 100, b: 55, a2: 90, b2: 40, h, s: 95, h2, s2: 95 })),
    s: [
      'Sente na frente da cadeira, com as costas retas.',
      'Levante um joelho de cada vez.',
      'Balance os braços no mesmo ritmo.',
    ],
    e: 'Encurvar as costas.',
    l: 'Levante menos os joelhos.',
  },
);

const PEDAL = [0, 1, 2, 3].map(i => {
  const volta = (r: number) => [108 + 11 * Math.cos(r), 118 + 11 * Math.sin(r)];
  const r = (i * Math.PI) / 2;
  return { t: -65, foot: volta(r), foot2: volta(r + Math.PI), fa: 5, fa2: 5 };
});
novo(
  'bicicleta',
  { nivel: 1, musc: 'tk', eq: ['bike'], evitar: [] as any[] },
  {
    n: 'Bicicleta ergométrica',
    m: 'Coração, pulmão e pernas',
    time: 1,
    pin: ['h', 84, 86],
    hand: [132, 70],
    hand2: [135, 70],
    ms: 300,
    apar: ({ barra }: any) => {
      barra([72, 92, 0], [98, 92, 0], 7);
      barra([84, 92, 0], [108, 118, 0], 5);
      barra([108, 118, 0], [136, 70, 0], 5);
      barra([136, 70, 0], [136, 138, 0], 5);
      barra([64, 138, 0], [150, 138, 0], 6);
      barra([108, 118, 0], [92, 138, 0], 5);
    },
    k: PEDAL,
    s: [
      'Ajuste o banco: a perna quase estica no ponto mais baixo.',
      'Comece leve por 5 minutos.',
      'Pedale num ritmo em que dê para conversar.',
      'Diminua o ritmo nos minutos finais.',
    ],
    e: 'Banco baixo demais, que força o joelho.',
    l: 'Menos carga e mais devagar.',
  },
);
