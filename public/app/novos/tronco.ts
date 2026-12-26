/* Costas e abdômen. */
novo(
  'superman',
  { nivel: 1, musc: 'cg', eq: [] as any[], evitar: ['coluna', 'gest'] },
  {
    n: 'Extensão das costas de bruços',
    m: 'Costas e glúteos',
    prop: 'mat',
    pin: ['h', 84, 134],
    k: [
      {
        t: 0,
        hd: -5,
        a: 2,
        b: 0,
        a2: 4,
        b2: 0,
        h: 180,
        s: 180,
        h2: 179,
        s2: 179,
        fa: 180,
        fa2: 180,
      },
      {
        t: -13,
        hd: -20,
        a: -10,
        b: -12,
        a2: -8,
        b2: -10,
        h: 188,
        s: 190,
        h2: 187,
        s2: 189,
        fa: 190,
        fa2: 190,
      },
    ],
    s: [
      'Deite de barriga para baixo, braços à frente.',
      'Tire um pouco o peito, os braços e as pernas do chão.',
      'Olhe para o chão e segure dois segundos.',
      'Desça devagar.',
    ],
    e: 'Jogar a cabeça para trás.',
    l: 'Levante só o peito, com os braços ao lado do corpo.',
  },
);

novo(
  'remadaunilateral',
  {
    nivel: 1,
    musc: 'cb',
    eq: ['halteres'],
    evitar: [] as any[],
    abre: [
      [3, 2],
      [9, 3],
    ],
  },
  {
    n: 'Remada com apoio na cadeira',
    m: 'Costas e braços',
    w: 1,
    side: 1,
    pin: ['f', 84, 134],
    hand2: [132, 102],
    apar: ({ banco, par }: any) => {
      banco(122, 160, 105);
      par(152, 105, 152, 140, 5, 9);
    },
    k: [
      { t: -20, a: 90, b: 90, h: 70, s: 95, h2: 100, s2: 90, fa: 22, fa2: 22 },
      { t: -20, a: 195, b: 75, h: 70, s: 95, h2: 100, s2: 90, fa: 22, fa2: 22 },
    ],
    s: [
      'Apoie uma mão numa cadeira firme.',
      'Incline o tronco com as costas retas.',
      'Puxe o peso com o outro braço, rente ao corpo.',
      'Desça devagar. Troque de lado no fim da série.',
    ],
    e: 'Girar o tronco para puxar.',
    l: 'Use menos peso.',
  },
);

novo(
  'pullover',
  { nivel: 2, musc: 'cp', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Puxada deitado com peso',
    m: 'Costas e peito',
    w: 1,
    prop: 'mat',
    pin: ['sh', 76, 132],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, a: -90, b: -90, a2: -86, b2: -86, fa: 22, fa2: 22 },
      { t: 180, hd: 180, a: -172, b: -174, a2: -170, b2: -172, fa: 22, fa2: 22 },
    ],
    s: [
      'Deite com os joelhos dobrados e os pesos acima do peito.',
      'Com os braços quase retos, leve os pesos para trás da cabeça.',
      'Pare antes de a lombar sair do chão.',
      'Volte puxando até acima do peito.',
    ],
    e: 'Arquear as costas.',
    l: 'Vá só até a metade.',
  },
);

novo(
  'bomdia',
  { nivel: 2, musc: 'gct', eq: [] as any[], evitar: ['coluna'] },
  {
    n: 'Inclinar o tronco em pé',
    m: 'Parte de trás da coxa e costas',
    /* mãos juntas sobre o peito */
    abre: [
      [2, -9],
      [2, -9],
    ],
    pin: ['f', 92, 134],
    k: [
      emPe({ a: 95, b: -65, a2: 98, b2: -62 }),
      { t: -18, a: 167, b: 7, a2: 170, b2: 10, h: 68, s: 93, h2: 71, s2: 95, fa: 22, fa2: 22 },
    ],
    s: [
      'Em pé, mãos cruzadas no peito.',
      'Dobre um pouco os joelhos.',
      'Leve o quadril para trás e incline o tronco, costas retas.',
      'Volte empurrando o quadril para a frente.',
    ],
    e: 'Arredondar as costas.',
    l: 'Incline menos.',
  },
);

novo(
  'anjoparede',
  {
    nivel: 1,
    musc: 'cs',
    eq: [] as any[],
    evitar: ['ombro'],
    abre: [
      [16, 17],
      [11, 13],
    ],
  },
  {
    n: 'Anjo na parede',
    m: 'Costas, ombros e postura',
    pin: ['f', 100, 134],
    apar: ({ placa, G }: any) =>
      placa(
        [
          [88, -10, 30],
          [88, 141, 30],
          [88, 141, -30],
          [88, -10, -30],
        ],
        G,
        -90,
        0.5,
      ),
    giro: 60,
    k: [
      emPe({ a: -90, b: -90, a2: -90, b2: -90, cu: -0.3, cb: 1 }),
      emPe({ a: -90, b: -90, a2: -90, b2: -90, cu: 0.8, cb: 1 }),
    ],
    s: [
      'Encoste as costas e a cabeça na parede.',
      'Abra os braços com os cotovelos dobrados.',
      'Deslize os braços para cima até onde for confortável.',
      'Desça devagar, juntando as escápulas.',
    ],
    e: 'Afastar a lombar da parede para subir mais.',
    l: 'Suba pouco.',
  },
);

novo(
  'pranchaalta',
  {
    nivel: 2,
    musc: 'as',
    eq: [] as any[],
    evitar: ['ombro', 'gest', 'pressao'],
    abre: [
      [5, 4],
      [14, 4],
    ],
  },
  {
    n: 'Prancha com braços esticados',
    m: 'Abdômen, ombros e postura',
    time: 1,
    prop: 'mat',
    pin: ['f', 40, 129],
    hand: [131, 135],
    hand2: [134, 135],
    k: [
      { t: -22, h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -21, h: 159, s: 159, h2: 159, s2: 159, fa: 75, fa2: 75 },
    ],
    s: [
      'Mãos no chão, embaixo dos ombros.',
      'Estique as pernas e o corpo.',
      'Contraia a barriga e os glúteos.',
      'Respire até o fim do tempo.',
    ],
    e: 'Deixar o quadril cair.',
    l: 'Apoie os joelhos.',
  },
);

const escala = (h: any, s: any, h2: any, s2: any) => ({
  t: -22,
  pin: ['sh', 129, 93],
  h,
  s,
  h2,
  s2,
  fa: 75,
  fa2: 75,
});
novo(
  'escalador',
  {
    nivel: 3,
    musc: 'at',
    eq: [] as any[],
    evitar: ['ombro', 'joelho', 'gest', 'pressao'],
    abre: [
      [5, 4],
      [14, 4],
    ],
  },
  {
    n: 'Escalador',
    m: 'Abdômen, pernas e coração',
    time: 1,
    prop: 'mat',
    hand: [131, 135],
    hand2: [134, 135],
    ms: 500,
    k: [
      { t: -22, pin: ['sh', 129, 93], h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -17, pin: ['sh', 129, 93], h: 35, s: 188, h2: 154, s2: 154, fa: 75, fa2: 75 },
      { t: -22, pin: ['sh', 129, 93], h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -17, pin: ['sh', 129, 93], h: 154, s: 154, h2: 35, s2: 188, fa: 75, fa2: 75 },
    ],
    s: [
      'Comece na prancha com os braços esticados.',
      'Traga um joelho em direção ao peito.',
      'Volte e traga o outro.',
      'Aumente o ritmo só se o quadril ficar firme.',
    ],
    e: 'Quicar o quadril.',
    l: 'Faça devagar, com as mãos numa mesa.',
  },
);

novo(
  'abdominal',
  { nivel: 2, musc: 'a', eq: [] as any[], evitar: ['coluna', 'gest'] },
  {
    n: 'Abdominal curto',
    m: 'Abdômen',
    prop: 'mat',
    /* mãos juntas sobre o peito */
    abre: [
      [2, -9],
      [2, -9],
    ],
    pin: ['h', 100, 133],
    foot: [130, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, a: -12, b: -150, a2: -9, b2: -147, fa: 10, fa2: 10 },
      { t: 207, hd: 225, a: 15, b: -123, a2: 18, b2: -120, fa: 10, fa2: 10 },
    ],
    s: [
      'Deite com os joelhos dobrados e os braços cruzados no peito.',
      'Solte o ar e tire as escápulas do chão.',
      'Olhe para o teto, sem puxar o pescoço.',
      'Desça devagar.',
    ],
    e: 'Puxar a cabeça para a frente.',
    l: 'Suba bem pouco.',
  },
);

novo(
  'abdominalinverso',
  { nivel: 2, musc: 'a', eq: [] as any[], evitar: ['coluna', 'gest'] },
  {
    n: 'Joelhos ao peito deitado',
    m: 'Abdômen',
    prop: 'mat',
    pin: ['sh', 66, 131],
    k: [
      { t: 180, hd: 180, a: 4, b: 0, a2: 6, b2: 0, h: -90, s: 0, h2: -86, s2: 3, fa: 20, fa2: 20 },
      {
        t: 170,
        hd: 180,
        a: 4,
        b: 0,
        a2: 6,
        b2: 0,
        h: -128,
        s: -18,
        h2: -124,
        s2: -15,
        fa: 0,
        fa2: 0,
      },
    ],
    s: [
      'Deite, com os joelhos dobrados no ar e os braços ao lado.',
      'Contraia a barriga.',
      'Traga os joelhos ao peito, tirando um pouco o quadril do chão.',
      'Volte devagar.',
    ],
    e: 'Balançar as pernas para pegar impulso.',
    l: 'Deixe o quadril no chão.',
  },
);
