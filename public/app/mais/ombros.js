/* Ombros. */
novo(
  'desenvsentado',
  { nivel: 2, musc: 'sb', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Desenvolvimento sentado',
    m: 'Ombros e braços',
    w: 1,
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      { t: -90, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: 65, b: -82, a2: 72, b2: -86 },
      { t: -90, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: -78, b: -90, a2: -84, b2: -92 },
    ],
    s: [
      'Sente na beira de um banco firme.',
      'Pesos na altura dos ombros.',
      'Empurre para cima.',
      'Desça devagar.',
    ],
    e: 'Arquear a lombar.',
    l: 'Use menos peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'desenvum',
  { nivel: 2, musc: 'sa', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Desenvolvimento com um braço',
    m: 'Ombros e abdômen',
    w: 1,
    side: 1,
    pin: ['f', 100, 134],
    k: [emPe({ a: 65, b: -82, a2: 90, b2: 90 }), emPe({ a: -78, b: -90, a2: 90, b2: 90 })],
    s: [
      'Um peso na altura do ombro.',
      'Barriga firme.',
      'Empurre um braço para cima.',
      'Desça. Troque no fim.',
    ],
    e: 'Inclinar para o lado.',
    l: 'Faça sentado.',
    d: 'Junte os pés.',
  },
);
novo(
  'frontalalterna',
  { nivel: 1, musc: 's', eq: ['halteres'], evitar: ['ombro'] },
  {
    n: 'Elevação à frente alternada',
    m: 'Ombros',
    w: 1,
    pin: ['f', 100, 134],
    k: [emPe({ a: 6, b: 2 }), emPe({ a2: 6, b2: 2 })],
    s: [
      'Um peso leve em cada mão.',
      'Levante um braço até o ombro.',
      'Desça enquanto o outro sobe.',
      'Sem balançar.',
    ],
    e: 'Usar o corpo para subir.',
    l: 'Faça sem peso.',
    d: 'Pause no alto.',
  },
);
novo(
  'lateralsentado',
  { nivel: 2, musc: 's', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Elevação lateral sentado',
    m: 'Ombros',
    giro: 70,
    w: 1,
    abre: [
      [2, 3],
      [9, 19],
    ],
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      { t: -90, h: 0, s: 92, h2: 2, s2: 94, fa: 22, fa2: 22, a: 90, b: 88, a2: 92, b2: 90, cu: 1 },
      {
        t: -90,
        h: 0,
        s: 92,
        h2: 2,
        s2: 94,
        fa: 22,
        fa2: 22,
        a: 90,
        b: 88,
        a2: 92,
        b2: 90,
        cu: 0.04,
      },
    ],
    s: [
      'Sente com as costas retas.',
      'Pesos ao lado.',
      'Abra até a altura dos ombros.',
      'Desça devagar.',
    ],
    e: 'Encolher os ombros.',
    l: 'Suba até a metade.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'bracoemv',
  { nivel: 2, musc: 'sc', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Elevar os braços em V',
    m: 'Ombros e costas',
    giro: 65,
    w: 1,
    abre: [
      [3, 6],
      [9, 17],
    ],
    pin: ['f', 100, 134],
    k: [emPe({ a: 85, b: 85, a2: 87, b2: 87 }), emPe({ a: -55, b: -55, a2: -53, b2: -53 })],
    s: [
      'Pesos leves, braços quase retos.',
      'Levante à frente e um pouco abertos.',
      'Pare acima da cabeça.',
      'Desça devagar.',
    ],
    e: 'Arquear as costas.',
    l: 'Faça sem peso.',
    d: 'Segure no alto.',
  },
);
novo(
  'remadaalta',
  { nivel: 2, musc: 'sc', eq: ['halteres'], evitar: ['ombro', 'gest'] },
  {
    n: 'Puxar os pesos até o peito',
    m: 'Ombros e costas',
    giro: 65,
    w: 1,
    abre: [
      [1, 0],
      [11, -3],
    ],
    pin: ['f', 100, 134],
    k: [
      emPe({ a: 76, b: 85, a2: 78, b2: 87, cu: 1, cb: 1 }),
      emPe({ a: 60, b: 10, a2: 62, b2: 12, cu: 0.3, cb: 0.55 }),
    ],
    s: [
      'Pesos na frente das coxas.',
      'Puxe com os cotovelos para os lados.',
      'Pare na altura do peito.',
      'Desça.',
    ],
    e: 'Subir os pesos até o queixo.',
    l: 'Use menos peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'circulobraco',
  { nivel: 1, musc: 's', eq: [], evitar: ['ombro'] },
  {
    n: 'Círculos com os braços abertos',
    m: 'Ombros',
    giro: 70,
    time: 1,
    ms: 450,
    pin: ['f', 100, 134],
    abre: [
      [8, 16],
      [8, 16],
      [9, 18],
      [9, 18],
    ],
    volta: 1,
    k: [
      emPe({ a: 90, b: 90, a2: 90, b2: 90, cu: 0.1 }),
      emPe({ a: 0, b: 0, a2: 0, b2: 0, cu: 0.1 }),
      emPe({ a: -90, b: -90, a2: -90, b2: -90, cu: 0.1 }),
      emPe({ a: -180, b: -180, a2: -180, b2: -180, cu: 0.1 }),
    ],
    s: [
      'Braços abertos na altura dos ombros.',
      'Faça círculos pequenos.',
      'Respire.',
      'Troque o sentido na metade.',
    ],
    e: 'Levantar os ombros.',
    l: 'Baixe os braços.',
    d: 'Faça círculos maiores.',
  },
);
PZ.familia('desenvolvimento', [
  'desenvsentado',
  'desenvum',
  'frontalalterna',
  'lateralsentado',
  'bracoemv',
  'remadaalta',
  'circulobraco',
]);
