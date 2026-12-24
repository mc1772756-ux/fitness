/* ---------- Figuras: ângulos em graus (0 = direita, 90 = para baixo), interpolados entre poses ---------- */
const UP = { t: -90, a: 90, b: 88, a2: 95, b2: 88, h: 90, s: 90, h2: 92, s2: 90, fa: 22, fa2: 22 };
const EX = {
  agachamento: {
    n: 'Agachamento',
    m: 'Pernas e glúteos',
    pin: ['f', 95, 134],
    k: [
      { ...UP, a: 20, b: 0, a2: 24, b2: 4 },
      { t: -60, a: 2, b: 0, a2: 6, b2: 4, h: 15, s: 110, h2: 20, s2: 114, fa: 22, fa2: 22 },
    ],
    s: [
      'Fique em pé, com os pés na largura dos ombros.',
      'Leve o quadril para trás e para baixo, como se fosse sentar.',
      'Desça até onde conseguir manter os calcanhares no chão.',
      'Empurre o chão e suba soltando o ar.',
    ],
    e: 'Joelhos caindo para dentro. Mantenha-os na direção dos pés.',
    l: 'Desça só até a metade.',
  },
  cadeira: {
    n: 'Sentar e levantar da cadeira',
    m: 'Pernas e glúteos',
    prop: 'chair',
    pin: ['f', 100, 134],
    k: [
      { ...UP, a: 40, b: -20, a2: 44, b2: -16 },
      { t: -72, a: 40, b: -20, a2: 44, b2: -16, h: 4, s: 94, h2: 8, s2: 96, fa: 22, fa2: 22 },
    ],
    s: [
      'Encoste a cadeira na parede e sente na metade da frente.',
      'Pés firmes no chão, na largura do quadril.',
      'Incline o tronco para a frente e levante.',
      'Volte devagar, contando três segundos, até sentar.',
    ],
    e: 'Despencar na cadeira. Controle a descida.',
    l: 'Use uma cadeira mais alta ou apoie as mãos nas coxas.',
  },
  parede: {
    n: 'Flexão na parede',
    m: 'Peito, ombros e braços',
    prop: 'wall',
    pin: ['f', 90, 134],
    hand: [146, 46],
    hand2: [146, 49],
    k: [
      { t: -80, h: 100, s: 100, h2: 101, s2: 101, fa: 22, fa2: 22 },
      { t: -70, h: 110, s: 110, h2: 111, s2: 111, fa: 30, fa2: 30 },
    ],
    s: [
      'Apoie as mãos na parede, na altura do peito.',
      'Dê um passo para trás e deixe o corpo reto.',
      'Dobre os cotovelos e leve o peito até perto da parede.',
      'Empurre até esticar os braços.',
    ],
    e: 'Deixar o quadril ir para trás. O corpo desce inteiro, reto.',
    l: 'Aproxime os pés da parede.',
  },
  joelhos: {
    n: 'Flexão com joelhos apoiados',
    m: 'Peito, ombros e braços',
    prop: 'mat',
    pin: ['k', 60, 133],
    hand: [120, 135],
    hand2: [123, 135],
    k: [
      { t: -34, h: 146, s: 205, h2: 146, s2: 205, fa: 290, fa2: 290 },
      { t: -11, h: 169, s: 205, h2: 169, s2: 205, fa: 290, fa2: 290 },
    ],
    s: [
      'Apoie os joelhos e as mãos, com as mãos um pouco além dos ombros.',
      'Forme uma linha reta dos joelhos à cabeça.',
      'Desça o peito com os cotovelos próximos do corpo.',
      'Empurre o chão e suba.',
    ],
    e: 'Deixar a lombar afundar. Contraia a barriga.',
    l: 'Faça com as mãos numa mesa firme.',
  },
  flexao: {
    n: 'Flexão no chão',
    m: 'Peito, ombros e braços',
    prop: 'mat',
    pin: ['f', 40, 129],
    hand: [131, 135],
    hand2: [134, 135],
    k: [
      { t: -22, h: 158, s: 158, h2: 158, s2: 158, fa: 75, fa2: 75 },
      { t: -7, h: 173, s: 173, h2: 173, s2: 173, fa: 75, fa2: 75 },
    ],
    s: [
      'Mãos no chão, um pouco mais abertas que os ombros.',
      'Corpo reto dos calcanhares à cabeça.',
      'Desça até o peito ficar perto do chão.',
      'Suba empurrando o chão, sem travar os cotovelos.',
    ],
    e: 'Quadril caído ou empinado.',
    l: 'Apoie os joelhos.',
  },
  remada: {
    n: 'Remada curvada',
    m: 'Costas e braços',
    w: 1,
    pin: ['f', 90, 134],
    k: [
      { t: -25, a: 90, b: 90, a2: 86, b2: 88, h: 70, s: 95, h2: 73, s2: 97, fa: 22, fa2: 22 },
      { t: -25, a: 195, b: 75, a2: 190, b2: 73, h: 70, s: 95, h2: 73, s2: 97, fa: 22, fa2: 22 },
    ],
    s: [
      'Segure um peso em cada mão. Em casa, use garrafas cheias ou uma mochila.',
      'Dobre um pouco os joelhos e incline o tronco com as costas retas.',
      'Puxe os cotovelos para trás, rente ao corpo.',
      'Desça os pesos devagar.',
    ],
    e: 'Arredondar as costas para puxar mais peso.',
    l: 'Faça um braço por vez, com a outra mão numa cadeira.',
  },
  ponte: {
    n: 'Ponte de glúteos',
    m: 'Glúteos e parte de trás da coxa',
    prop: 'mat',
    pin: ['sh', 58, 128],
    foot: [128, 132],
    foot2: [132, 132],
    k: [
      { t: 180, a: 8, b: 0, a2: 8, b2: 0, hd: 180, fa: 10, fa2: 10 },
      { t: 153, a: 10, b: 2, a2: 10, b2: 2, hd: 180, fa: 10, fa2: 10 },
    ],
    s: [
      'Deite de barriga para cima, joelhos dobrados e pés no chão.',
      'Contraia a barriga e aperte os glúteos.',
      'Suba o quadril até alinhar ombros, quadril e joelhos.',
      'Segure um segundo e desça devagar.',
    ],
    e: 'Empurrar com a lombar. A força vem dos glúteos.',
    l: 'Suba só até a metade.',
  },
  terra: {
    n: 'Levantamento terra com joelhos leves',
    m: 'Parte de trás da coxa, glúteos e costas',
    w: 1,
    pin: ['f', 92, 134],
    k: [
      { ...UP, a: 86, b: 84 },
      { t: -15, a: 92, b: 90, a2: 88, b2: 88, h: 68, s: 93, h2: 71, s2: 95, fa: 22, fa2: 22 },
    ],
    s: [
      'Em pé, segure os pesos na frente das coxas.',
      'Leve o quadril para trás com os joelhos só levemente dobrados.',
      'Desça os pesos rente às pernas até sentir alongar atrás da coxa.',
      'Volte empurrando o quadril para a frente.',
    ],
    e: 'Curvar as costas. O movimento sai do quadril.',
    l: 'Faça sem peso, com as mãos na cintura.',
  },
  afundo: {
    n: 'Afundo para trás',
    m: 'Pernas, glúteos e equilíbrio',
    side: 1,
    pin: ['f', 112, 134],
    k: [
      { ...UP, foot2: [106, 134] },
      { t: -88, a: 70, b: 20, a2: 110, b2: 60, h: 10, s: 95, foot2: [50, 129], fa: 22, fa2: 70 },
    ],
    s: [
      'Em pé, dê um passo largo para trás.',
      'Desça até o joelho de trás chegar perto do chão.',
      'Deixe o peso no pé da frente.',
      'Empurre o chão e volte. Alterne as pernas.',
    ],
    e: 'Tronco caindo para a frente.',
    l: 'Segure numa parede e desça menos.',
  },
  desenvolvimento: {
    n: 'Desenvolvimento de ombros',
    m: 'Ombros e braços',
    w: 1,
    pin: ['f', 100, 134],
    k: [
      { ...UP, a: 65, b: -82, a2: 72, b2: -86 },
      { ...UP, a: -78, b: -90, a2: -84, b2: -92 },
    ],
    s: [
      'Em pé, pesos na altura dos ombros.',
      'Contraia a barriga e os glúteos.',
      'Empurre os pesos para cima até quase esticar os braços.',
      'Desça devagar até os ombros.',
    ],
    e: 'Arquear a lombar ao empurrar.',
    l: 'Faça sentado e com menos peso.',
  },
  prancha: {
    n: 'Prancha com antebraços',
    m: 'Abdômen e postura',
    time: 1,
    prop: 'mat',
    pin: ['f', 42, 129],
    k: [
      { t: -10, a: 90, b: 0, a2: 88, b2: 0, h: 170, s: 170, h2: 170, s2: 170, fa: 75, fa2: 75 },
      { t: -11.5, a: 90, b: 0, a2: 88, b2: 0, h: 169, s: 169, h2: 169, s2: 169, fa: 75, fa2: 75 },
    ],
    s: [
      'Apoie os antebraços, com os cotovelos embaixo dos ombros.',
      'Estique as pernas e apoie as pontas dos pés.',
      'Mantenha o corpo reto e a barriga contraída.',
      'Respire normalmente até o fim do tempo.',
    ],
    e: 'Prender a respiração ou deixar o quadril cair.',
    l: 'Apoie os joelhos no chão.',
  },
  pranchaj: {
    n: 'Prancha com joelhos apoiados',
    m: 'Abdômen e postura',
    time: 1,
    prop: 'mat',
    pin: ['k', 58, 133],
    k: [
      { t: -14, a: 90, b: 0, a2: 88, b2: 0, h: 166, s: 205, h2: 166, s2: 205, fa: 290, fa2: 290 },
      {
        t: -15.5,
        a: 90,
        b: 0,
        a2: 88,
        b2: 0,
        h: 164.5,
        s: 205,
        h2: 164.5,
        s2: 205,
        fa: 290,
        fa2: 290,
      },
    ],
    s: [
      'Apoie os antebraços e os joelhos, com os cotovelos embaixo dos ombros.',
      'Forme uma linha reta dos joelhos à cabeça.',
      'Contraia a barriga e os glúteos.',
      'Respire normalmente até o fim do tempo.',
    ],
    e: 'Empinar o quadril ou prender a respiração.',
    l: 'Faça com os antebraços apoiados numa mesa firme.',
  },
  ponte1: {
    n: 'Ponte com uma perna',
    m: 'Glúteos e parte de trás da coxa',
    side: 1,
    prop: 'mat',
    pin: ['sh', 58, 128],
    foot: [128, 132],
    k: [
      { t: 180, a: 8, b: 0, a2: 8, b2: 0, h2: -25, s2: -20, hd: 180, fa: 10, fa2: -70 },
      { t: 153, a: 10, b: 2, a2: 10, b2: 2, h2: -25, s2: -20, hd: 180, fa: 10, fa2: -70 },
    ],
    s: [
      'Deite como na ponte de glúteos e estique uma perna no ar.',
      'Contraia a barriga e aperte o glúteo da perna de apoio.',
      'Suba o quadril sem deixar um lado cair.',
      'Desça devagar e troque de perna no fim da série.',
    ],
    e: 'Girar o quadril ao subir.',
    l: 'Volte para a ponte com os dois pés no chão.',
  },
  goblet: {
    n: 'Agachamento com peso',
    m: 'Pernas, glúteos e abdômen',
    w: 1,
    pin: ['f', 95, 134],
    k: [
      { ...UP, a: 62, b: -58, a2: 66, b2: -54 },
      { t: -64, a: 62, b: -50, a2: 66, b2: -46, h: 15, s: 110, h2: 20, s2: 114, fa: 22, fa2: 22 },
    ],
    s: [
      'Segure um peso junto do peito. Em casa, use uma mochila ou um galão com água.',
      'Leve o quadril para trás e para baixo, com o peito aberto.',
      'Desça até onde mantiver os calcanhares no chão.',
      'Suba empurrando o chão e soltando o ar.',
    ],
    e: 'Deixar o peso puxar o tronco para a frente.',
    l: 'Faça sem peso.',
  },
  inseto: {
    n: 'Inseto morto',
    m: 'Abdômen profundo',
    side: 1,
    prop: 'mat',
    pin: ['sh', 66, 130],
    k: [
      {
        t: 180,
        hd: 180,
        a: -90,
        b: -90,
        a2: -86,
        b2: -86,
        h: -92,
        s: 0,
        h2: -88,
        s2: 2,
        fa: -80,
        fa2: -80,
      },
      {
        t: 180,
        hd: 180,
        a: -168,
        b: -172,
        a2: -86,
        b2: -86,
        h: -92,
        s: 0,
        h2: -14,
        s2: -6,
        fa: -80,
        fa2: -80,
      },
    ],
    s: [
      'Deite de barriga para cima, braços e joelhos apontados para o teto.',
      'Pressione a lombar contra o chão.',
      'Estique um braço para trás e a perna oposta para a frente.',
      'Volte e troque o lado.',
    ],
    e: 'Tirar a lombar do chão. Se sair, estique menos.',
    l: 'Mova só as pernas.',
  },
  panturrilha: {
    n: 'Elevação de panturrilha',
    m: 'Panturrilhas e tornozelos',
    k: [
      { ...UP, pin: ['f', 100, 134] },
      { ...UP, fa: 62, fa2: 62, pin: ['f', 104, 125] },
    ],
    s: [
      'Em pé, apoie as mãos de leve numa parede.',
      'Suba na ponta dos pés o mais alto que conseguir.',
      'Segure um segundo.',
      'Desça devagar até o calcanhar tocar o chão.',
    ],
    e: 'Balançar o corpo para ganhar impulso.',
    l: 'Apoie mais peso nas mãos.',
  },
  perdigueiro: {
    n: 'Perdigueiro',
    m: 'Costas, glúteos e equilíbrio',
    side: 1,
    prop: 'mat',
    pin: ['k', 78, 133],
    hand2: [116, 136],
    k: [
      { t: -8, a: 108, b: 70, h: 90, s: 180, h2: 92, s2: 180, fa: 170, fa2: 170 },
      { t: -8, a: -8, b: -6, h: 90, s: 180, h2: 178, s2: 175, fa: 170, fa2: 110 },
    ],
    s: [
      'Fique de quatro apoios, mãos embaixo dos ombros.',
      'Contraia a barriga e deixe as costas retas.',
      'Estique um braço à frente e a perna oposta para trás.',
      'Segure dois segundos, volte e troque o lado.',
    ],
    e: 'Girar o quadril ou levantar demais a perna.',
    l: 'Estique só a perna.',
  },
  marcha: {
    n: 'Marcha no lugar',
    m: 'Aquecimento do corpo todo',
    time: 1,
    k: [
      { ...UP, h: 12, s: 92, a: 125, b: 65, a2: 55, b2: -30, pin: ['h', 100, 78] },
      { ...UP, pin: ['h', 100, 78] },
      { ...UP, h2: 12, s2: 92, a2: 125, b2: 65, a: 55, b: -30, pin: ['h', 100, 78] },
      { ...UP, pin: ['h', 100, 78] },
    ],
    s: [
      'Em pé, levante um joelho de cada vez.',
      'Balance os braços no ritmo das pernas.',
      'Aumente o ritmo aos poucos até aquecer.',
    ],
    e: 'Bater o pé no chão. Pise leve.',
    l: 'Levante menos os joelhos.',
  },
  caminhada: {
    n: 'Caminhada em ritmo firme',
    m: 'Coração, pulmão e pernas',
    time: 1,
    k: [
      {
        ...UP,
        t: -86,
        h: 63,
        s: 78,
        h2: 112,
        s2: 120,
        a: 118,
        b: 90,
        a2: 62,
        b2: 20,
        fa: 0,
        fa2: 60,
        pin: ['h', 100, 82],
      },
      { ...UP, t: -86, h2: 72, s2: 125, fa2: 50, pin: ['h', 100, 78] },
      {
        ...UP,
        t: -86,
        h2: 63,
        s2: 78,
        h: 112,
        s: 120,
        a2: 118,
        b2: 90,
        a: 62,
        b: 20,
        fa2: 0,
        fa: 60,
        pin: ['h', 100, 82],
      },
      { ...UP, t: -86, h: 72, s: 125, fa: 50, pin: ['h', 100, 78] },
    ],
    s: [
      'Use um tênis confortável e comece devagar por 5 minutos.',
      'Acelere até conseguir conversar, mas não cantar.',
      'Olhe para a frente e balance os braços.',
      'Diminua o ritmo nos 5 minutos finais.',
    ],
    e: 'Começar rápido demais.',
    l: 'Divida em blocos de 10 minutos ao longo do dia.',
  },
  legpress: {
    n: 'Leg press',
    m: 'Pernas e glúteos',
    prop: 'press',
    pin: ['h', 72, 116],
    k: [
      {
        t: -125,
        a: 70,
        b: 30,
        a2: 70,
        b2: 30,
        foot: [122, 92],
        foot2: [122, 96],
        fa: -112,
        fa2: -112,
      },
      {
        t: -125,
        a: 70,
        b: 30,
        a2: 70,
        b2: 30,
        foot: [101, 102],
        foot2: [101, 106],
        fa: -112,
        fa2: -112,
      },
    ],
    s: [
      'Sente com as costas inteiras no encosto.',
      'Apoie os pés na plataforma, na largura dos ombros.',
      'Dobre os joelhos até perto de 90 graus.',
      'Empurre com o pé inteiro, sem travar os joelhos.',
    ],
    e: 'Tirar o quadril do banco ao descer.',
    l: 'Use menos peso e desça menos.',
  },
  supino: {
    n: 'Supino com halteres',
    m: 'Peito, ombros e braços',
    prop: 'bench',
    w: 1,
    pin: ['sh', 76, 102],
    foot: [138, 134],
    foot2: [134, 134],
    k: [
      { t: 180, hd: 180, a: -88, b: -90, a2: -84, b2: -90, fa: 22, fa2: 22 },
      { t: 180, hd: 180, a: 28, b: -90, a2: 32, b2: -90, fa: 22, fa2: 22 },
    ],
    s: [
      'Deite no banco com os pés firmes no chão.',
      'Segure os halteres acima do peito.',
      'Desça até os cotovelos ficarem na altura do banco.',
      'Empurre para cima sem bater os halteres.',
    ],
    e: 'Abrir demais os cotovelos. Deixe-os a 45 graus do corpo.',
    l: 'Use a máquina de supino com pouca carga.',
  },
  puxada: {
    n: 'Puxada alta',
    m: 'Costas e braços',
    prop: 'stool',
    cable: [108, -14],
    pin: ['h', 92, 104],
    foot: [116, 134],
    foot2: [120, 134],
    k: [
      { t: -88, a: -78, b: -80, a2: -74, b2: -80, fa: 22, fa2: 22 },
      { t: -100, a: 85, b: -72, a2: 90, b2: -74, fa: 22, fa2: 22 },
    ],
    s: [
      'Sente e prenda as coxas no apoio.',
      'Segure a barra um pouco além dos ombros.',
      'Puxe até a altura do queixo, levando os cotovelos para baixo.',
      'Solte devagar até esticar os braços.',
    ],
    e: 'Puxar a barra atrás da nuca ou balançar o tronco.',
    l: 'Diminua a carga.',
  },
  remadabaixa: {
    n: 'Remada sentada no cabo',
    m: 'Costas e braços',
    prop: 'low',
    cable: [176, 86],
    pin: ['h', 72, 112],
    foot: [120, 112],
    foot2: [120, 115],
    k: [
      { t: -86, a: 22, b: 4, a2: 26, b2: 4, fa: -85, fa2: -85 },
      { t: -94, a: 135, b: 8, a2: 130, b2: 8, fa: -85, fa2: -85 },
    ],
    s: [
      'Sente com os pés no apoio e os joelhos levemente dobrados.',
      'Deixe as costas retas e o peito aberto.',
      'Puxe a pegada até a barriga, com os cotovelos rentes ao corpo.',
      'Volte devagar até esticar os braços.',
    ],
    e: 'Jogar o tronco para trás para puxar mais.',
    l: 'Diminua a carga.',
  },
  alongar: {
    n: 'Alongamento leve',
    m: 'Relaxamento',
    time: 1,
    k: [
      { ...UP, pin: ['f', 100, 134] },
      { ...UP, a: -84, b: -90, a2: -92, b2: -88, pin: ['f', 100, 134] },
    ],
    s: [
      'Leve os braços para cima e cresça o corpo.',
      'Alongue peito, coxas e panturrilhas, 20 segundos cada.',
      'Respire fundo e sem forçar.',
    ],
    e: 'Balançar para alongar mais.',
    l: 'Faça sentado.',
  },
};
const P = (p, a, l) => [
  p[0] + l * Math.cos((a * Math.PI) / 180),
  p[1] + l * Math.sin((a * Math.PI) / 180),
];
function ik(p, q, l, sg) {
  let dx = q[0] - p[0],
    dy = q[1] - p[1],
    d = Math.hypot(dx, dy) || 1,
    c = Math.min(d, l * 2 - 0.01),
    ux = dx / d,
    uy = dy / d,
    h = Math.sqrt(l * l - (c * c) / 4);
  return [
    [p[0] + (ux * c) / 2 + sg * uy * h, p[1] + (uy * c) / 2 - sg * ux * h],
    [p[0] + ux * c, p[1] + uy * c],
  ];
}
function mix(A, B, t) {
  const o = {};
  for (const k in A) {
    const a = A[k],
      b = B[k] ?? a;
    o[k] = Array.isArray(a)
      ? a.map((v, i) => (typeof v == 'number' ? lerp(v, b[i], t) : v))
      : lerp(a, b, t);
  }
  return o;
}
/* 1 fácil, 2 médio, 3 difícil. As trocas seguem cada fila, do mais fácil para o mais difícil */
const NV = {
    cadeira: 1,
    parede: 1,
    ponte: 1,
    panturrilha: 1,
    pranchaj: 1,
    marcha: 1,
    caminhada: 1,
    alongar: 1,
    legpress: 1,
    remadabaixa: 1,
    puxada: 1,
    agachamento: 2,
    joelhos: 2,
    remada: 2,
    desenvolvimento: 2,
    prancha: 2,
    inseto: 2,
    terra: 2,
    supino: 2,
    perdigueiro: 2,
    goblet: 3,
    flexao: 3,
    afundo: 3,
    ponte1: 3,
  },
  NN = ['', 'Fácil', 'Médio', 'Difícil'],
  FILA = [
    ['cadeira', 'agachamento', 'goblet', 'afundo'],
    ['parede', 'joelhos', 'flexao'],
    ['ponte', 'ponte1'],
    ['pranchaj', 'prancha'],
  ];
/* músculos em destaque: t coxa, g glúteo, k panturrilha, p peito, c costas, a abdômen, s ombro, b braço */
const HL = {
  agachamento: 'tg',
  cadeira: 'tg',
  goblet: 'tga',
  afundo: 'tg',
  legpress: 'tg',
  parede: 'pb',
  joelhos: 'pb',
  flexao: 'pb',
  supino: 'pb',
  remada: 'cb',
  remadabaixa: 'cb',
  puxada: 'cb',
  ponte: 'g',
  ponte1: 'g',
  terra: 'gc',
  desenvolvimento: 'sb',
  prancha: 'a',
  pranchaj: 'a',
  inseto: 'a',
  panturrilha: 'k',
  perdigueiro: 'cg',
  marcha: 't',
  caminhada: 'tk',
};
let corpo = 'f';
/* ---------- Boneco 3D: as poses dão x e y; a largura do corpo dá z (z>0 é o lado de perto). Gira em torno do eixo vertical ---------- */
/* vistas do toque; deitado não se vê bem de frente */
const GIRO = 30,
  VISTAS = [90, 180, 270],
  DEITADO = [60, 120, 180];
/* quanto cotovelo, mão, joelho e pé se afastam para o lado, em cada pose */
const ABRE = {
  desenvolvimento: [
    [16, 15],
    [9, 3],
  ],
  puxada: [
    [6, 13],
    [18, 12],
  ],
  supino: [
    [9, 7],
    [20, 12],
  ],
  flexao: [
    [5, 4],
    [14, 4],
  ],
  joelhos: [
    [5, 4],
    [14, 4],
  ],
  parede: [
    [5, 4],
    [13, 4],
  ],
  agachamento: [
    [2, 2, 1, 1],
    [4, 3, 6, 3],
  ],
  goblet: [
    [9, -5, 1, 1],
    [10, -5, 7, 3],
  ],
  remada: [
    [3, 2],
    [9, 3],
  ],
  remadabaixa: [
    [3, 0],
    [6, 0],
  ],
  alongar: [
    [3, 3],
    [7, 2],
  ],
  cadeira: [
    [2, 2],
    [2, 2],
  ],
};
const casco = p => {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const v = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    meio = l => {
      const h = [];
      for (const q of l) {
        while (h.length > 1 && v(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
        h.push(q);
      }
      h.pop();
      return h;
    };
  return meio(p).concat(meio(p.slice().reverse()));
};
const RODA = Array.from({ length: 14 }, (_, i) => [
  Math.cos((i * Math.PI) / 7),
  Math.sin((i * Math.PI) / 7),
]);
function draw(id, time, giro = GIRO) {
  const mas = corpo == 'm',
    K = 'var(--k)',
    G = 'var(--longe)',
    V = 'var(--musc)',
    B = 'var(--pele)',
    hl = HL[id] || '';
  const e = EX[id],
    n = e.k.length,
    x = (time / (e.ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500))) % n,
    i = Math.floor(x);
  let t = x - i;
  t = id == 'caminhada' || e.ms ? t : clamp((t - 0.12) / 0.76, 0, 1);
  t = t * t * (3 - 2 * t);
  const p = mix(e.k[i], e.k[(i + 1) % n], t),
    pin = p.pin || e.pin,
    L = 28,
    T = 40;
  let H = [0, 0];
  const ft = p.foot || e.foot,
    off = {
      h: [0, 0],
      k: P(H, p.h || 0, L),
      f: P(P(H, p.h || 0, L), p.s || 0, L),
      sh: P(H, p.t, T),
    }[pin[0]];
  H = [pin[1] - off[0], pin[2] - off[1]];
  const S = P(H, p.t, T),
    hd = P(S, p.hd ?? p.t, 17);
  const leg = (h, s, f) => (f ? ik(H, f, L, 1) : [P(H, h, L), P(P(H, h, L), s, L)]),
    arm = (a, b, h) => (h ? ik(S, h, 20, -1) : [P(S, a, 20), P(P(S, a, 20), b, 20)]);
  const l1 = leg(p.h, p.s, ft),
    l2 = leg(p.h2, p.s2, p.foot2 || e.foot2),
    a1 = arm(p.a, p.b, e.hand),
    a2 = arm(p.a2, p.b2, e.hand2);
  const ab = ABRE[id],
    A = [0, 1, 2, 3].map(j =>
      ab ? lerp(ab[i % ab.length][j] || 0, ab[((i + 1) % n) % ab.length][j] || 0, t) : 0,
    );
  const OM = mas ? 12.5 : 10,
    QU = mas ? 6.5 : 8.5;
  /* câmera: levemente de cima, para o chão ter profundidade */
  const g = (giro * Math.PI) / 180,
    co = Math.cos(g),
    se = Math.sin(g),
    CX = 100,
    CHAO = 141.5,
    tela = q => {
      const x = q[0] - CX,
        z = q[2] || 0,
        d = x * se + z * co;
      return [CX + x * co - z * se, q[1] + d * 0.16 * (q[3] ?? 1), d];
    };
  const pecas = [],
    f1 = v => v.toFixed(1),
    caminho = pts => 'M' + pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
  const contorno = (bolas, enc = 1, dx = 0, dy = 0) => {
    const pts = [];
    for (const [c, r] of bolas) {
      const q = tela(c);
      for (const [a, b] of RODA) pts.push([q[0] + a * r * enc + dx, q[1] + b * r * enc + dy]);
    }
    return caminho(casco(pts));
  };
  const prof = bolas => bolas.reduce((s, [c]) => s + tela(c)[2], 0) / bolas.length;
  const por = (d, svg) => pecas.push([d, svg]);
  /* volume: sombra na borda de baixo e luz deslocada para cima */
  const volume = (bolas, d = prof(bolas), roupa) => {
    const longe = (bolas.reduce((s, [c]) => s + (c[2] || 0), 0) / bolas.length) * co < -3.5,
      [sombra, cor] = roupa ? ROUPA : [G, longe ? G : B];
    por(
      d,
      `<path d="${contorno(bolas)}" fill="${sombra}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="${contorno(bolas, longe ? 0.9 : 0.76, -1, -1.2)}" fill="${longe && roupa ? sombra : cor}"/>`,
    );
  };
  /* roupa de treino: regata (homem) ou top (mulher) e bermuda */
  const ROUPA = ['#252c37', '#424d5e'];
  const musc = (bolas, d, enc = 1) => por(d, `<path d="${contorno(bolas, enc)}" fill="${V}"/>`);
  const v3 = (q, z) => [q[0], q[1], z],
    m3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2] || 0, b[2] || 0, u)];
  /* pernas */
  for (const [l, z, pe] of [
    [l1, QU, p.fa],
    [l2, -QU, p.fa2],
  ]) {
    const q = v3(H, z),
      j = v3(l[0], z + Math.sign(z) * A[2]),
      c = v3(l[1], z + Math.sign(z) * A[3]),
      bico = P(l[1], pe, 8),
      tor = m3(j, c, 0.35);
    const coxa = [
        [q, mas ? 6.6 : 6.8],
        [m3(q, j, 0.3), mas ? 6.4 : 6.3],
        [j, 3.9],
      ],
      dc = prof(coxa);
    volume(coxa, dc);
    volume(
      [
        [q, mas ? 6.9 : 7],
        [m3(q, j, mas ? 0.36 : 0.24), mas ? 6.5 : 6.6],
      ],
      dc + 0.05,
      true,
    );
    if (hl.includes('t'))
      musc(
        [
          [m3(q, j, 0.2), 4.2],
          [m3(q, j, 0.5), 4.3],
          [m3(q, j, 0.85), 2.4],
        ],
        dc + 0.1,
      );
    const canela = [
        [j, 3.9],
        [tor, mas ? 4.6 : 4.2],
        [c, 2.6],
      ],
      dn = prof(canela);
    volume(canela, dn);
    if (hl.includes('k'))
      musc(
        [
          [m3(j, c, 0.15), 2.6],
          [tor, 3.3],
          [m3(j, c, 0.62), 1.6],
        ],
        dn + 0.1,
      );
    const pz = [
      [c, 3.2],
      [v3(bico, c[2]), 2.4],
    ];
    por(
      prof(pz) + 0.2,
      `<path d="${contorno(pz)}" fill="${K}" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`,
    );
  }
  /* tronco: frente = para onde a pessoa olha, no plano do movimento */
  const ux = (S[0] - H[0]) / T,
    uy = (S[1] - H[1]) / T,
    fx = -uy,
    fy = ux,
    em = (u, f, z = 0) => [lerp(H[0], S[0], u) + fx * f, lerp(H[1], S[1], u) + fy * f, z];
  const quadril = [
      [em(0, 0, QU), 6.4],
      [em(0, 0, -QU), 6.4],
      [em(0.28, 0, mas ? 3.6 : 2.6), mas ? 5.6 : 5],
    ],
    peito = [
      [em(0.28, 0, mas ? 3.6 : 2.6), mas ? 5.6 : 5],
      [em(0.28, 0, mas ? -3.6 : -2.6), mas ? 5.6 : 5],
      [em(0.74, 0.6, OM - 4), mas ? 7.4 : 6.4],
      [em(0.74, 0.6, 4 - OM), mas ? 7.4 : 6.4],
      [em(0.94, 0, OM - 1), mas ? 4.8 : 4],
      [em(0.94, 0, 1 - OM), mas ? 4.8 : 4],
    ];
  const dq = prof(quadril),
    dp = prof(peito);
  /* remendo de músculo: só aparece na frente (lado=1) ou nas costas (-1) se esse lado está à vista */
  const ver = lado => lado * fx * se,
    remendo = (bolas, lado, d) => {
      const v = ver(lado);
      musc(bolas, v > -0.35 ? d + 0.3 + Math.max(0, v) : d - 0.3);
    };
  volume(
    [
      [em(0, 0), 6],
      [em(0.45, 0), mas ? 5.6 : 4.6],
    ],
    (dq + dp) / 2 - 0.2,
    mas,
  );
  volume(quadril, dq, true);
  volume(peito, dp, true);
  for (const z of [1, -1]) {
    if (hl.includes('p'))
      remendo(
        [
          [em(0.66, 6.4, z * 2.5), 2.6],
          [em(0.82, 6, z * (OM - 4)), 3.4],
          [em(0.68, 5.6, z * (OM - 4)), 2.4],
        ],
        1,
        dp,
      );
    if (hl.includes('c'))
      remendo(
        [
          [em(0.82, -6, z * 3), 3],
          [em(0.72, -6, z * (OM - 3)), 3.6],
          [em(0.4, -4.5, z * 2.5), 2],
        ],
        -1,
        dp,
      );
    if (hl.includes('a'))
      for (const u of [0.22, 0.37, 0.52])
        remendo([[em(u, u < 0.3 ? 5.4 : 5, z * 2.2), 1.9]], 1, (dq + dp) / 2);
    if (hl.includes('g')) {
      remendo(
        [
          [em(0.04, -5, z * QU * 0.8), 4.6],
          [em(-0.06, -3.5, z * QU), 3.2],
        ],
        -1,
        dq,
      );
      if (z * co > 0.2)
        musc(
          [
            [em(0.08, -2.5, z * (QU + 4.5)), 4.2],
            [em(-0.04, -1.5, z * (QU + 4)), 3.2],
          ],
          dq + 8,
        );
    }
  }
  /* pescoço e cabeça */
  volume(
    [
      [v3(S, 0), mas ? 4.4 : 3.6],
      [v3(m3(S, hd, 0.65), 0), mas ? 3.8 : 3.1],
    ],
    dp + 0.1,
  );
  const ang = ((p.hd ?? p.t) * Math.PI) / 180,
    cu = Math.cos(ang),
    su = Math.sin(ang),
    cab = (sobe, frente, z = 0) => [
      hd[0] + cu * sobe - su * frente,
      hd[1] + su * sobe + cu * frente,
      z,
    ],
    dh = Math.max(tela(v3(hd, 0))[2], dp) + 0.6;
  volume(
    [
      [cab(1, 0), 8.6],
      [cab(-3, 2), 6.4],
    ],
    dh,
  );
  const cabelo = (bolas, d) =>
    por(
      d,
      `<path d="${contorno(bolas)}" fill="var(--cabelo,${K})" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`,
    );
  /* z do rosto: >0 quando a pessoa olha para a câmera */
  const olha = -su * se;
  cabelo(
    [
      [cab(2, -4.5), mas ? 5.6 : 7.4],
      [cab(mas ? 0 : -3, -4.5), mas ? 4.8 : 6.4],
    ],
    dh + (olha < -0.25 ? 0.7 : -0.1),
  );
  cabelo(
    [
      [cab(7.4, -3.5, 3), 3],
      [cab(7.4, -3.5, -3), 3],
      [cab(8, 2.5), mas ? 2.6 : 2],
    ],
    dh + 0.2,
  );
  if (!mas) {
    const c = cab(1, -12);
    cabelo(
      [
        [cab(5, -9), 3.6],
        [c, 3.4],
        [cab(-9, -13), 1.6],
      ],
      olha < -0.25 ? dh + 1 : dh - 0.2,
    );
  }
  for (const z of [3.2, -3.2]) {
    const o = cab(0.6, 8, z);
    if (olha > -0.25 && olha + (z / 9) * co > 0.05) {
      const q = tela(o);
      por(dh + 0.3, `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="1.2" fill="${K}"/>`);
    }
  }
  /* braços e pesos */
  const peso = (q, z) => {
    const a = [q[0], q[1], z - 5.5],
      b = [q[0], q[1], z + 5.5],
      r = prof([[a], [b]]),
      u = tela(a),
      w = tela(b);
    por(
      r + 2,
      `<path d="M${f1(u[0])} ${f1(u[1])}L${f1(w[0])} ${f1(w[1])}" stroke="${K}" stroke-width="2.6"/>`,
    );
    for (const c of [a, b])
      por(
        tela(c)[2] + 2.1,
        `<path d="${contorno([[c, 4.6]])}" fill="${K}" stroke="${B}" stroke-width=".8"/>`,
      );
  };
  const maos = [];
  for (const [a, s] of [
    [a1, 1],
    [a2, -1],
  ]) {
    const o = [S[0], S[1], s * (OM + 1.5)],
      c = [a[0][0], a[0][1], s * (OM + 2 + A[0])],
      m = [a[1][0], a[1][1], s * (OM + 2 + A[1])];
    maos.push(m);
    const cima = [
        [o, mas ? 5.2 : 4.2],
        [m3(o, c, 0.45), mas ? 4.5 : 3.6],
        [c, 2.9],
      ],
      dc = prof(cima);
    volume(cima, dc);
    if (hl.includes('s'))
      musc(
        [
          [o, mas ? 4.6 : 3.8],
          [m3(o, c, 0.25), 3],
        ],
        dc + 0.1,
      );
    if (hl.includes('b'))
      musc(
        [
          [m3(o, c, 0.35), mas ? 3.2 : 2.6],
          [m3(o, c, 0.65), 2.6],
          [m3(o, c, 0.85), 1.6],
        ],
        dc + 0.15,
      );
    const ante = [
      [c, 2.9],
      [m3(c, m, 0.3), mas ? 3.4 : 2.9],
      [m, 2],
    ];
    volume(ante);
    volume([[m, mas ? 3 : 2.6]], tela(m)[2] + 1.9);
    if (e.w) peso(m, m[2]);
  }
  /* aparelhos */
  const PR = '#8791a0',
    barra = (a, b, w = 5, cor = PR) => {
      const u = tela(a),
        v = tela(b);
      por(
        (u[2] + v[2]) / 2,
        `<path d="M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`,
      );
    },
    par = (x1, y1, x2, y2, w, z = 13) => {
      for (const s of [z, -z]) barra([x1, y1, s], [x2, y2, s], w);
    },
    placa = (pts, cor, d, op = 1) =>
      por(
        d ?? pts.reduce((s, q) => s + tela(q)[2], 0) / pts.length,
        `<path d="${caminho(pts.map(tela))}" fill="${cor}" stroke="${K}" stroke-width="1.6" stroke-linejoin="round" opacity="${op}"/>`,
      ),
    banco = (x1, x2, y, z = 12) =>
      placa(
        [
          [x1, y, z],
          [x2, y, z],
          [x2, y, -z],
          [x1, y, -z],
        ],
        PR,
        tela([(x1 + x2) / 2, y, 0])[2] - 12,
      );
  const pr = e.prop;
  if (pr == 'chair') {
    par(50, 60, 50, 140, 5);
    par(82, 112, 85, 140, 5);
    barra([50, 62, 13], [50, 62, -13], 7);
    barra([50, 80, 13], [50, 80, -13], 4);
    banco(47, 85, 112, 13);
  }
  if (pr == 'wall')
    placa(
      [
        [153, -14, 30],
        [153, 141, 30],
        [153, 141, -30],
        [153, -14, -30],
      ],
      G,
      se > 0 ? 90 : -90,
      1 - 0.78 * clamp(se / 0.5, 0, 1),
    );
  if (pr == 'bench') {
    banco(54, 128, 114, 11);
    par(66, 114, 66, 140, 5, 9);
    par(116, 114, 116, 140, 5, 9);
  }
  if (pr == 'stool') {
    banco(76, 108, 114);
    par(92, 114, 92, 140, 5, 9);
  }
  if (pr == 'low') {
    banco(54, 104, 122);
    par(64, 122, 64, 140, 5, 9);
    par(96, 122, 96, 140, 5, 9);
    par(128, 96, 128, 140, 6, 11);
  }
  if (pr == 'press') {
    banco(62, 92, 127);
    par(36, 76, 62, 127, 7, 9);
    par(66, 127, 66, 140, 5, 9);
    const a = [l1[1][0] - 3, l1[1][1] - 24],
      b = [a[0] + 16, a[1] + 38];
    placa(
      [
        [...a, 15],
        [...b, 15],
        [...b, -15],
        [...a, -15],
      ],
      PR,
    );
  }
  if (e.cable) {
    const c = [...e.cable, 0],
      m = m3(maos[0], maos[1], 0.5);
    barra(maos[0], maos[1], 3, K);
    barra(m, c, 1.6, K);
    por(tela(c)[2], `<circle cx="${f1(tela(c)[0])}" cy="${f1(tela(c)[1])}" r="4" fill="${K}"/>`);
  }
  /* aparelho próprio do exercício */
  e.apar?.({ barra, par, placa, banco, G, K });
  /* chão: sempre por baixo de tudo */
  const y = pr == 'mat' ? 143 : CHAO,
    chao = [
      [8, y, 30, 0.9],
      [192, y, 30, 0.9],
      [192, y, -30, 0.9],
      [8, y, -30, 0.9],
    ];
  placa(chao, G, -1e3, pr == 'mat' ? 0.85 : 0.35);
  return pecas
    .sort((a, b) => a[0] - b[0])
    .map(q => q[1])
    .join('');
}
const mid = id => (id == 'caminhada' || id == 'marcha' ? 0 : 1500);
const setFig = (el, id) => {
  el.dataset.fig = id;
  el.setAttribute('viewBox', EX[id].prop == 'mat' ? '16 60 168 92' : '20 -14 160 166');
  el.setAttribute('aria-label', 'Figura demonstrando: ' + EX[id].n);
  delete el.dataset.giro;
  el.dataset.t = mid(id);
  el.innerHTML = draw(id, mid(id));
  if (el.hasAttribute('data-live')) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-description', 'Arraste, toque ou use as setas para girar.');
  }
};
let ultimo = 0;
let figT0 = 0,
  figPausa = null,
  retomar = null;
function tick(t) {
  requestAnimationFrame(tick);
  if (still.matches || document.hidden || t - ultimo < 30) return;
  ultimo = t;
  if ($('treino-camera')?.open) return;
  const aberto = $('dlg').open;
  const vis = [...document.querySelectorAll('svg[data-live][data-fig]')].filter(el => {
    if (aberto && !$('dlg').contains(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  });
  for (const el of vis) {
    if (el.id == 'pf' && figPausa != null && +el.dataset.t == figPausa) continue;
    el.dataset.t = el.id == 'pf' ? (figPausa ?? Math.max(0, t - figT0)) : t;
    pintaFig(el);
  }
}
const giroDe = el => +(el.dataset.giro ?? GIRO),
  pintaFig = el => (el.innerHTML = draw(el.dataset.fig, +el.dataset.t || 0, giroDe(el))),
  girar = (el, g) => {
    el.dataset.giro = ((g % 360) + 360) % 360;
    pintaFig(el);
  };
const proxima = (el, g) => {
  girar(
    el,
    (EX[el.dataset.fig].prop == 'mat' ? DEITADO : VISTAS).find(v => v > g) ?? (g == 0 ? GIRO : 0),
  );
  el.setAttribute(
    'aria-description',
    'Vista em ' + giroDe(el) + ' graus. Arraste, toque ou use as setas para girar.',
  );
};
/* girar: arrastar de lado, tocar (próxima vista) ou setas. As miniaturas da lista não giram */
let pega = null;
const figDe = e => e.target.closest?.('svg[data-live][data-fig]');
addEventListener('pointerdown', e => {
  const el = figDe(e);
  if (el && e.button == 0 && e.isPrimary)
    pega = { el, x: e.clientX, y: e.clientY, g: giroDe(el), mexeu: false };
});
addEventListener('pointermove', e => {
  if (!pega) return;
  const d = e.clientX - pega.x;
  if (Math.abs(d) > 6) {
    pega.mexeu = true;
    girar(pega.el, pega.g + d * 1.2);
  }
});
addEventListener('pointerup', e => {
  if (pega && !pega.mexeu && Math.hypot(e.clientX - pega.x, e.clientY - pega.y) < 8)
    proxima(pega.el, pega.g);
  pega = null;
});
addEventListener('pointercancel', () => (pega = null));
addEventListener('keydown', e => {
  const el = figDe(e);
  if (el && (e.key == 'Enter' || e.key == ' ')) {
    e.preventDefault();
    proxima(el, giroDe(el));
  } else if (el && (e.key == 'ArrowLeft' || e.key == 'ArrowRight')) {
    e.preventDefault();
    girar(el, giroDe(el) + (e.key == 'ArrowLeft' ? -30 : 30));
  }
});
