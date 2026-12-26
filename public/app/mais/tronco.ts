/* Mais ombros, peito, costas e braços. */
novo(
  'elevacaolateral',
  {
    nivel: 2,
    musc: 's',
    eq: ['halteres'],
    evitar: ['ombro', 'gest'],
    abre: [
      [2, 3],
      [9, 19],
    ],
  },
  {
    giro: 70,
    n: 'Elevação lateral com peso',
    m: 'Ombros',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({ cu: 1 }), emPe({ cu: 0.04 })],
    s: [
      'Em pé, um peso em cada mão ao lado do corpo.',
      'Deixe os cotovelos levemente dobrados.',
      'Abra os braços até a altura dos ombros.',
      'Desça devagar.',
    ],
    e: 'Levantar os ombros em direção às orelhas.',
    l: 'Use menos peso ou suba até a metade.',
    d: 'Desça em três segundos.',
  },
);

novo(
  'crucifixo',
  {
    nivel: 2,
    musc: 'p',
    eq: ['halteres', 'banco'],
    evitar: ['ombro', 'gest'],
    abre: [
      [1, 0],
      [10, 20],
    ],
  },
  {
    n: 'Crucifixo no banco',
    m: 'Peito',
    w: 1,
    prop: 'bench',
    pin: ['sh', 76, 102],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, a: -90, b: -90, a2: -90, b2: -90, fa: 22, fa2: 22, cu: 1 },
      { t: 180, hd: 180, a: -90, b: -90, a2: -90, b2: -90, fa: 22, fa2: 22, cu: 0.12 },
    ],
    s: [
      'Deite no banco com os pés no chão.',
      'Segure os pesos acima do peito, cotovelos um pouco dobrados.',
      'Abra os braços até a altura do peito.',
      'Feche como num abraço.',
    ],
    e: 'Esticar os cotovelos ou descer demais.',
    l: 'Use menos peso e abra menos.',
    d: 'Desça em três segundos.',
  },
);

novo(
  'crucifixoinverso',
  {
    nivel: 2,
    musc: 'cs',
    eq: ['halteres'],
    evitar: ['ombro', 'coluna'],
    abre: [
      [2, 3],
      [9, 19],
    ],
  },
  {
    n: 'Abrir os braços inclinado',
    m: 'Costas e ombros',
    w: 1,
    pin: ['f', 90, 134],
    k: [
      {
        t: -20,
        a: 90,
        b: 90,
        a2: 90,
        b2: 90,
        h: 70,
        s: 95,
        h2: 73,
        s2: 97,
        fa: 22,
        fa2: 22,
        cu: 1,
      },
      {
        t: -20,
        a: 90,
        b: 90,
        a2: 90,
        b2: 90,
        h: 70,
        s: 95,
        h2: 73,
        s2: 97,
        fa: 22,
        fa2: 22,
        cu: 0.1,
      },
    ],
    s: [
      'Dobre um pouco os joelhos e incline o tronco, costas retas.',
      'Deixe os pesos embaixo do peito.',
      'Abra os braços para os lados, juntando as escápulas.',
      'Volte devagar.',
    ],
    e: 'Dar tranco com o tronco.',
    l: 'Faça sem peso.',
    d: 'Segure dois segundos no alto.',
  },
);

novo(
  'tricepscoice',
  {
    nivel: 2,
    musc: 'b',
    eq: ['halteres'],
    evitar: ['coluna'],
    abre: [
      [3, 3],
      [3, 4],
    ],
  },
  {
    n: 'Tríceps para trás',
    m: 'Parte de trás do braço',
    w: 1,
    pin: ['f', 90, 134],
    k: [
      { t: -30, a: 165, b: 90, a2: 168, b2: 92, h: 70, s: 95, h2: 73, s2: 97, fa: 22, fa2: 22 },
      { t: -30, a: 165, b: 165, a2: 168, b2: 168, h: 70, s: 95, h2: 73, s2: 97, fa: 22, fa2: 22 },
    ],
    s: [
      'Incline o tronco com as costas retas.',
      'Cole os cotovelos no corpo.',
      'Estique os braços para trás.',
      'Volte só o antebraço.',
    ],
    e: 'Balançar o braço inteiro.',
    l: 'Faça um braço por vez, apoiando o outro.',
    d: 'Segure dois segundos esticado.',
  },
);
