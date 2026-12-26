/* ---------- Figuras: ângulos em graus (0 = direita, 90 = para baixo), interpolados entre poses ---------- */
const UP = { t: -90, a: 90, b: 88, a2: 95, b2: 88, h: 90, s: 90, h2: 92, s2: 90, fa: 22, fa2: 22 };
const EX: Record<string, Exercicio> = {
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
    giro: 5,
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
    um: 'meio',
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
    pin: ['h', 67, 112],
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
  extensora: {
    n: 'Cadeira extensora',
    m: 'Frente da coxa',
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      { t: -94, a: 100, b: 80, a2: 96, b2: 78, h: 0, s: 95, h2: 2, s2: 97, fa: 0, fa2: 0 },
      { t: -94, a: 100, b: 80, a2: 96, b2: 78, h: 0, s: 8, h2: 2, s2: 10, fa: -80, fa2: -80 },
    ],
    s: [
      'Sente com as costas apoiadas e o rolo acima dos pés.',
      'Estique as pernas sem dar tranco.',
      'Desça devagar até dobrar os joelhos.',
    ],
    e: 'Jogar o peso para cima e travar os joelhos com força.',
    l: 'Use menos carga e um movimento mais curto.',
  },
  flexora: {
    n: 'Cadeira flexora',
    m: 'Parte de trás da coxa',
    prop: 'stool',
    pin: ['h', 92, 104],
    k: [
      { t: -94, a: 100, b: 80, a2: 96, b2: 78, h: 0, s: 12, h2: 2, s2: 14, fa: -80, fa2: -80 },
      { t: -94, a: 100, b: 80, a2: 96, b2: 78, h: 0, s: 105, h2: 2, s2: 107, fa: 15, fa2: 15 },
    ],
    s: [
      'Sente com as costas apoiadas e o rolo atrás dos tornozelos.',
      'Puxe os calcanhares para baixo e para trás.',
      'Volte devagar, sem deixar o peso bater.',
    ],
    e: 'Tirar o quadril do banco para ajudar.',
    l: 'Use menos carga.',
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
const P = (p: Ponto2D, a: number, l: number) => [
  p[0] + l * Math.cos((a * Math.PI) / 180),
  p[1] + l * Math.sin((a * Math.PI) / 180),
];
function ik(p: Ponto2D, q: number[], l: number, sg: number) {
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
function mix(A: Pose, B: Pose, t: number): Pose {
  const o: Record<string, unknown> = {};
  for (const k in A) {
    const a = (A as unknown as PoseSolta)[k],
      b = (B as unknown as PoseSolta)[k] ?? a;
    o[k] = Array.isArray(a)
      ? a.map((v, i) => (typeof v == 'number' ? lerp(v, (b as number[])[i], t) : v))
      : lerp(a, b as number, t);
  }
  return o as unknown as Pose;
}
/* 1 fácil, 2 médio, 3 difícil. As trocas seguem cada fila, do mais fácil para o mais difícil */
const NV: Record<string, number> = {
    cadeira: 1,
    parede: 1,
    ponte: 1,
    panturrilha: 1,
    pranchaj: 1,
    marcha: 1,
    caminhada: 1,
    alongar: 1,
    legpress: 1,
    extensora: 1,
    flexora: 1,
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
const HL: Record<string, string> = {
  agachamento: 'tg',
  cadeira: 'tg',
  goblet: 'tga',
  afundo: 'tg',
  legpress: 'tg',
  extensora: 't',
  flexora: 't',
  parede: 'pbs',
  joelhos: 'pbs',
  flexao: 'pbs',
  supino: 'pbs',
  remada: 'cb',
  remadabaixa: 'cb',
  puxada: 'cb',
  ponte: 'gt',
  ponte1: 'gt',
  terra: 'gct',
  desenvolvimento: 'sb',
  prancha: 'a',
  pranchaj: 'a',
  inseto: 'a',
  panturrilha: 'k',
  perdigueiro: 'cg',
  marcha: 't',
  caminhada: 'tk',
};
/* caminhada, marcha e exercícios `liso`: curva contínua pelas poses, sem tranco em cada uma */
function passada(k: Pose[], i: number, t: number) {
  const n = k.length,
    q = (j: number) => k[(i + j + n) % n],
    o = mix(q(0), q(1), t) as unknown as PoseSolta;
  const curva = (v: (j: number) => number) => {
    const m1 = (v(1) - v(-1)) / 2,
      m2 = (v(2) - v(0)) / 2,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * v(0) +
      (t3 - 2 * t2 + t) * m1 +
      (3 * t2 - 2 * t3) * v(1) +
      (t3 - t2) * m2
    );
  };
  for (const c in o) {
    const em = (j: number) => q(j)[c as 't'] ?? q(0)[c as 't'] ?? (o[c] as number);
    if (typeof o[c] == 'number') o[c] = curva(em);
    else if (Array.isArray(o[c]))
      o[c] = o[c].map((x, k) =>
        typeof x == 'number' ? curva(j => (em(j) as unknown as number[])[k]) : x,
      );
  }
  return o;
}
let corpo = 'f';
/* ---------- Boneco 3D: as poses dão x e y; a largura do corpo dá z (z>0 é o lado de perto). Gira
   em torno do eixo vertical ---------- */
/* vistas do toque; deitado não se vê bem de frente */
const GIRO = 30,
  VISTAS = [90, 180, 270],
  DEITADO = [60, 120, 180];
/* quanto cotovelo, mão, joelho e pé se afastam para o lado, em cada pose */
const ABRE: Record<string, number[][]> = {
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
const casco = (p: Ponto2D[]) => {
  p.sort((a: number[], b: number[]) => a[0] - b[0] || a[1] - b[1]);
  const v = (o: number[], a: number[], b: number[]) =>
      (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    meio = (l: Ponto2D[]) => {
      const h: Ponto2D[] = [];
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
/* marcas de um exercício: `w` pesos nas mãos, `um` um peso só (1 numa mão, 'meio' nas duas),
   `liso` movimento contínuo, `volta` braço em círculo, `toca` os dois pés no chão, `apoia:
   'joelho'` peso no joelho */
/* aparelhos de cada exercício: quem chama diz como desenhar barra, placa e banco */
function aparelhos(e: Exercicio, f: FerramentasAparelho) {
  const { barra, par, placa, banco, G, K, tela, se, por, l1, maos, m3, PR } = f;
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
      m = m3(maos[0], maos[1], e.um ? 0 : 0.5);
    if (!e.um) barra(maos[0], maos[1], 3, K);
    barra(m, c, 1.6, K);
    por(
      tela(c)[2],
      `<circle cx="${tela(c)[0].toFixed(1)}" cy="${tela(c)[1].toFixed(1)}" r="4" fill="${K}"/>`,
    );
  }
  /* aparelho próprio do exercício */
  e.apar?.({ barra, par, placa, banco, G, K });
}
/* onde fica cada articulação no instante `time`; o desenho e o 3D usam a mesma conta */
function articular(id: string, time: number): ArtDesenho {
  const e = EX[id],
    n = e.k.length,
    x = (time / (e.ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500))) % n,
    i = Math.floor(x);
  let t = x - i;
  /* ritmo contínuo: quem anda não para em cada pose */
  const liso = id == 'caminhada' || id == 'marcha' || e.liso;
  if (!liso && !e.volta) {
    t = e.ms ? t : clamp((t - 0.12) / 0.76, 0, 1);
    t = t * t * (3 - 2 * t);
  }
  let fim = e.k[(i + 1) % n];
  /* círculo: a última pose segue adiante até a primeira, sem voltar para trás */
  if (e.volta && i == n - 1) {
    fim = { ...fim };
    for (const c of ['a', 'b', 'a2', 'b2'] as const) fim[c]! -= 360;
  }
  const p = mix(e.k[i], fim, t),
    pin = (p.pin || e.pin)!,
    L = 28,
    T = 40;
  let H = [0, 0];
  if (liso) Object.assign(p, passada(e.k, i, t));
  const ft = p.foot || e.foot,
    off = (
      {
        h: [0, 0],
        k: P(H, p.h || 0, L),
        f: P(P(H, p.h || 0, L), p.s || 0, L),
        sh: P(H, p.t, T),
      } as Record<string, Ponto2D>
    )[pin[0]];
  H = [pin[1] - off[0], pin[2] - off[1]];
  const S = P(H, p.t, T),
    hd = P(S, p.hd ?? p.t, 17);
  const leg = (h?: number, s?: number, f?: number[]) =>
      f ? ik(H, f, L, 1) : [P(H, h!, L), P(P(H, h!, L), s!, L)],
    arm = (a?: number, b?: number, h?: number[], c = cu) =>
      h ? ik(S, h, 20, -1) : [P(S, a!, 20 * c), P(P(S, a!, 20 * c), b!, 20 * (p.cb ?? c))];
  /* cu e cp2: braço ou perna "encurtados" no desenho porque abrem para o lado;
     cb: o mesmo, só no antebraço */
  const cu = p.cu ?? 1,
    cu2 = p.cu2 ?? cu,
    cp2 = p.cp2 ?? 1;
  const l1 = leg(p.h, p.s, ft),
    l2 =
      p.foot2 || e.foot2
        ? leg(p.h2, p.s2, p.foot2 || e.foot2)
        : [P(H, p.h2!, L * cp2), P(P(H, p.h2!, L * cp2), p.s2!, L * cp2)],
    a1 = arm(p.a, p.b, e.hand),
    a2 = arm(p.a2, p.b2, e.hand2, cu2);
  const ab = ABRE[id],
    A = [0, 1, 2, 3].map(j =>
      ab ? lerp(ab[i % ab.length][j] || 0, ab[((i + 1) % n) % ab.length][j] || 0, t) : 0,
    );
  /* lz2 e az2: afastamento extra da perna e do braço de trás (um lado só) */
  return { e, p, H, S, hd, l1, l2, a1, a2, A, lz2: p.lz2 || 0, az2: p.az2 || 0 };
}
function draw(id: string, time: number, giro = EX[id].giro ?? GIRO) {
  const mas = corpo == 'm',
    K = 'var(--k)',
    G = 'var(--longe)',
    V = 'var(--musc)',
    B = 'var(--pele)',
    hl = HL[id] || '';
  const { e, p, H, S, hd, l1, l2, a1, a2, A, lz2, az2 } = articular(id, time),
    T = 40;
  const QU = mas ? 5.6 : 6.4;
  /* câmera: levemente de cima, para o chão ter profundidade */
  const g = (giro * Math.PI) / 180,
    co = Math.cos(g),
    se = Math.sin(g),
    CX = 100,
    CHAO = 141.5,
    tela = (q: Ponto3D) => {
      const x = q[0] - CX,
        z = q[2] || 0,
        d = x * se + z * co;
      return [CX + x * co - z * se, q[1] + d * 0.16 * (q[3] ?? 1), d];
    };
  const pecas: [number, string][] = [],
    f1 = (v: number) => v.toFixed(1),
    caminho = (pts: Ponto2D[]) => 'M' + pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
  const contorno = (bolas: BolaDesenho[], enc = 1, dx = 0, dy = 0) => {
    const pts: Ponto2D[] = [];
    for (const [c, r] of bolas) {
      const q = tela(c);
      for (const [a, b] of RODA) pts.push([q[0] + a * r! * enc + dx, q[1] + b * r! * enc + dy]);
    }
    return caminho(casco(pts));
  };
  const prof = (bolas: BolaDesenho[]) => bolas.reduce((s, [c]) => s + tela(c)[2], 0) / bolas.length;
  const por = (d: number, svg: string) => pecas.push([d, svg]);
  /* corpo: músculos e roupa ficam em app/boneco/ */
  const peso = (q: Ponto3D, z: number) => {
    const a = [q[0], q[1], z - 5.5],
      b = [q[0], q[1], z + 5.5],
      r = prof([[a], [b]]),
      u = tela(a),
      w = tela(b);
    por(
      r + 2,
      `<path d="M${f1(u[0])} ${f1(u[1])}L${f1(w[0])} ${f1(w[1])}" stroke="` +
        `${K}" stroke-width="2.6"/>`,
    );
    for (const c of [a, b])
      por(
        tela(c)[2] + 2.1,
        `<path d="${contorno([[c, 4.6]])}" fill="${K}" stroke="${B}" stroke-width=".8"/>`,
      );
  };
  /* a mão apoiada num móvel não segura peso */
  const naMao = (livre: boolean) => e.w && e.um != 'meio' && livre && peso;
  const maos = Corpo.montar({
    limpo: id == '_mapa',
    por,
    tela,
    co,
    se,
    mas,
    hl,
    H,
    S,
    hd,
    T,
    ang: ((p.hd ?? p.t) * Math.PI) / 180,
    pernas: [
      { l: l1, z: QU, pe: p.fa!, abreJ: A[2], abreP: A[3] },
      { l: l2, z: -QU, pe: p.fa2!, abreJ: -A[2] - lz2, abreP: -A[3] - 2 * lz2 },
    ],
    bracos: [
      { a: a1, s: 1, abreC: A[0], abreM: A[1], peso: naMao(!e.hand) },
      { a: a2, s: -1, abreC: A[0] + az2, abreM: A[1] + 2 * az2, peso: naMao(!e.um && !e.hand2) },
    ],
  });
  /* o mesmo peso nas duas mãos fica no meio delas */
  if (e.w && e.um == 'meio') {
    const [a, b] = maos;
    peso([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], (a[2] + b[2]) / 2);
  }
  /* aparelhos */
  const m3 = (a: Ponto3D, b: Ponto3D, u: number) => [
    lerp(a[0], b[0], u),
    lerp(a[1], b[1], u),
    lerp(a[2] || 0, b[2] || 0, u),
  ];
  const PR = '#8791a0',
    barra = (a: Ponto3D, b: Ponto3D, w = 5, cor = PR) => {
      const u = tela(a),
        v = tela(b);
      por(
        (u[2] + v[2]) / 2,
        `<path d="M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}" stroke="` +
          `${cor}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`,
      );
    },
    par = (x1: number, y1: number, x2: number, y2: number, w: number, z = 13) => {
      for (const s of [z, -z]) barra([x1, y1, s], [x2, y2, s], w);
    },
    placa = (pts: Ponto3D[], cor: string, d?: number, op = 1) =>
      por(
        d ?? pts.reduce((s, q) => s + tela(q)[2], 0) / pts.length,
        `<path d="${caminho(pts.map(tela))}" fill="${cor}" stroke="${K}" ` +
          `stroke-width="1.6" stroke-linejoin="round" opacity="${op}"/>`,
      ),
    banco = (x1: number, x2: number, y: number, z = 12) =>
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
  aparelhos(e, { barra, par, placa, banco, G, K, tela, se, por, l1, maos, m3, PR });
  /* chão: sempre por baixo de tudo */
  const pr = e.prop;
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
const mid = (id: string) => (id == 'caminhada' || id == 'marcha' ? 0 : 1500);
const setFig = (el: HTMLElement | Element, id: string) => {
  el.dataset.fig = id;
  el.setAttribute('viewBox', EX[id].prop == 'mat' ? '16 60 168 92' : '20 -14 160 166');
  el.setAttribute('aria-label', 'Figura demonstrando: ' + EX[id].n);
  delete el.dataset.giro;
  el.dataset.t = mid(id);
  pintaFig(el);
  if (el.hasAttribute('data-live')) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-description', 'Arraste, toque ou use as setas para girar.');
  }
};
let ultimo = 0;
let figT0 = 0,
  figPausa: number | null = null,
  retomar: (() => void) | null = null;
/* desenho que alguém está vendo: fora de um "Ver como fazer" fechado, dentro da tela e, com uma
   janela aberta, dentro dela */
function aVista(el: Element, janelas: Element[]) {
  if (janelas.length && !janelas.some(j => j.contains(el))) return false;
  if (el.checkVisibility?.() === false) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}
/* sem nada para animar, o laço dorme em vez de acordar o aparelho a cada quadro */
const SONO = 250;
const dormir = () => setTimeout(() => requestAnimationFrame(tick), SONO);
function tick(t: number) {
  if (still.matches || document.hidden || $('treino-camera')?.open) return dormir();
  if (t - ultimo < 30) return requestAnimationFrame(tick);
  ultimo = t;
  const janelas = [...document.querySelectorAll('dialog:modal')];
  const vis = [...document.querySelectorAll('svg[data-live][data-fig]')].filter(el =>
    aVista(el, janelas),
  );
  if (!vis.length) return dormir();
  requestAnimationFrame(tick);
  for (const el of daVez(vis)) {
    if (el.id == 'pf' && figPausa != null && +el.dataset.t == figPausa) continue;
    el.dataset.t =
      el.id == 'pf' ? (figPausa ?? Math.max(0, t - figT0) * (window.Extra?.ritmo() ?? 1)) : t;
    pintaFig(el);
  }
}
/* boneco 3D custa caro: com muitos na tela, cada volta anima só alguns, em rodízio */
const TETO_3D = 3;
let rodizio = 0;
function daVez(vis: Element[]) {
  if (vis.length <= TETO_3D || !window.Boneco3D?.ligado()) return vis;
  rodizio = (rodizio + TETO_3D) % vis.length;
  return Array.from({ length: TETO_3D }, (_, i) => vis[(rodizio + i) % vis.length]);
}
const giroDe = (el: Element) => +(el.dataset.giro ?? EX[el.dataset.fig]?.giro ?? GIRO),
  pintaFig = (el: Element) => {
    const t = +el.dataset.t || 0;
    if (window.Boneco3D?.pintar(el, el.dataset.fig, t, giroDe(el))) return;
    el.innerHTML = draw(el.dataset.fig, t, giroDe(el));
  },
  girar = (el: Element, g: number) => {
    el.dataset.giro = ((Math.round(g) % 360) + 360) % 360;
    pintaFig(el);
  };
const proxima = (el: Element, g: number) => {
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
let pega: GiroDoDedo | null = null;
const figDe = (e: Event): Element | null | undefined =>
  e.target!.closest?.('svg[data-live][data-fig]');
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
