/* Quadril e glúteos. */
novo(
  'romeno',
  { nivel: 2, musc: 'gct', eq: ['halteres'], evitar: ['coluna', 'gest'] },
  {
    n: 'Terra com pesos rente às pernas',
    m: 'Parte de trás da coxa e glúteos',
    w: 1,
    pin: ['f', 92, 134],
    k: [
      emPe({ a: 86, b: 84, a2: 90, b2: 88 }),
      { t: -12, a: 90, b: 90, a2: 90, b2: 90, h: 76, s: 94, h2: 79, s2: 96, fa: 22, fa2: 22 },
    ],
    s: [
      'Em pé, pesos na frente das coxas.',
      'Empurre o quadril para trás.',
      'Desça com as costas retas.',
      'Volte apertando os glúteos.',
    ],
    e: 'Curvar as costas.',
    l: 'Desça até o joelho.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'terrasumo',
  { nivel: 2, musc: 'gtc', eq: ['halteres'], evitar: ['coluna', 'gest'] },
  {
    n: 'Terra com pernas abertas',
    m: 'Glúteos, parte de trás da coxa e pernas',
    w: 1,
    um: 'meio',
    abre: [
      [1, -7, 6, 13],
      [1, -7, 12, 14],
    ],
    pin: ['f', 92, 134],
    k: [
      emPe({ a: 86, b: 84, a2: 90, b2: 88 }),
      { t: -40, a: 90, b: 90, a2: 90, b2: 90, h: 40, s: 105, h2: 44, s2: 108, fa: 22, fa2: 22 },
    ],
    s: [
      'Pés afastados, pontas para fora.',
      'Segure o peso entre as pernas.',
      'Leve o quadril para trás.',
      'Suba estendendo quadril e joelhos.',
    ],
    e: 'Joelhos para dentro.',
    l: 'Use menos peso.',
    d: 'Pare um segundo perto do chão.',
  },
);
novo(
  'bomdiapeso',
  { nivel: 3, musc: 'gct', eq: ['halteres'], evitar: ['coluna', 'gest', 'pressao'] },
  {
    n: 'Inclinar o tronco com peso no peito',
    m: 'Parte de trás da coxa e costas',
    w: 1,
    um: 'meio',
    pin: ['f', 92, 134],
    k: [
      emPe({ a: 62, b: -58, a2: 66, b2: -54 }),
      { t: -18, a: 120, b: -20, a2: 124, b2: -16, h: 72, s: 93, h2: 75, s2: 95, fa: 22, fa2: 22 },
    ],
    s: [
      'Segure um peso junto do peito.',
      'Joelhos um pouco dobrados.',
      'Incline o tronco, costas retas.',
      'Volte empurrando o quadril.',
    ],
    e: 'Arredondar as costas.',
    l: 'Faça sem peso.',
    d: 'Desça em três segundos.',
  },
);
novo(
  'balanco',
  { nivel: 3, musc: 'gcat', eq: ['halteres'], evitar: ['coluna', 'ombro', 'gest', 'pressao'] },
  {
    n: 'Balanço com peso',
    m: 'Glúteos, parte de trás da coxa e coração',
    w: 1,
    um: 'meio',
    ms: 900,
    pin: ['f', 94, 134],
    k: [
      { t: -40, a: 110, b: 110, a2: 112, b2: 112, h: 52, s: 100, h2: 55, s2: 102, fa: 22, fa2: 22 },
      emPe({ a: 8, b: 4, a2: 12, b2: 8 }),
    ],
    s: [
      'Peso nas duas mãos, pés afastados.',
      'Leve o quadril para trás.',
      'Empurre o quadril à frente e deixe o peso subir.',
      'Deixe descer e repita.',
    ],
    e: 'Levantar o peso com os braços.',
    l: 'Use peso leve e amplitude curta.',
    d: 'Aumente o peso aos poucos.',
  },
);
novo(
  'dobradica',
  { nivel: 1, musc: 'gct', eq: [] as any[], evitar: ['gest'] },
  {
    n: 'Dobrar o quadril em pé',
    m: 'Parte de trás da coxa e glúteos',
    /* mãos juntas sobre o peito */
    abre: [
      [2, -9],
      [2, -9],
    ],
    pin: ['f', 92, 134],
    k: [
      emPe({ a: 95, b: -65, a2: 98, b2: -62 }),
      { t: -35, a: 150, b: -10, a2: 153, b2: -7, h: 76, s: 94, h2: 79, s2: 96, fa: 22, fa2: 22 },
    ],
    s: [
      'Mãos cruzadas no peito.',
      'Empurre o quadril para trás.',
      'Incline até sentir a coxa esticar.',
      'Volte.',
    ],
    e: 'Dobrar as costas em vez do quadril.',
    l: 'Incline pouco.',
    d: 'Segure um peso no peito.',
  },
);
novo(
  'pontepeso',
  { nivel: 2, musc: 'g', eq: ['halteres'], evitar: ['gest'] },
  {
    n: 'Ponte com peso no quadril',
    m: 'Glúteos',
    w: 1,
    prop: 'mat',
    pin: ['sh', 58, 128],
    foot: [128, 132],
    foot2: [132, 132],
    abre: [
      [4, -6],
      [4, -6],
    ],
    k: [
      { t: 180, a: 10, b: -42, a2: 10, b2: -42, hd: 180, fa: 10, fa2: 10 },
      { t: 153, a: -15, b: -70, a2: -15, b2: -70, hd: 180, fa: 10, fa2: 10 },
    ],
    s: [
      'Deite com os joelhos dobrados.',
      'Apoie um peso em cada lado do quadril.',
      'Suba apertando os glúteos.',
      'Desça devagar.',
    ],
    e: 'Arquear a lombar.',
    l: 'Faça sem peso.',
    d: 'Segure três segundos no alto.',
  },
);
novo(
  'ponteaberta',
  { nivel: 2, musc: 'g', eq: [] as any[], evitar: ['gest'] },
  {
    n: 'Ponte com joelhos abertos',
    m: 'Glúteos',
    giro: 100,
    abre: [
      [1, 1, 7, 2],
      [1, 1, 8, 2],
    ],
    prop: 'mat',
    pin: ['sh', 58, 128],
    foot: [128, 132],
    foot2: [132, 132],
    k: [
      { t: 180, a: 8, b: 0, a2: 8, b2: 0, hd: 180, fa: 10, fa2: 10 },
      { t: 153, a: 10, b: 2, a2: 10, b2: 2, hd: 180, fa: 10, fa2: 10 },
    ],
    s: [
      'Deite com os joelhos dobrados e os pés no chão.',
      'Deixe os joelhos abertos.',
      'Suba o quadril.',
      'Desça sem fechar os joelhos.',
    ],
    e: 'Empurrar com a lombar.',
    l: 'Suba pouco.',
    d: 'Segure dois segundos no alto.',
  },
);
novo(
  'pontecadeira',
  { nivel: 2, musc: 'gt', eq: [] as any[], evitar: ['gest', 'pressao'] },
  {
    n: 'Ponte com os pés na cadeira',
    m: 'Glúteos e parte de trás da coxa',
    prop: 'mat',
    pin: ['sh', 58, 128],
    foot: [136, 104],
    foot2: [138, 104],
    apar: PZ.cadeiraFrente,
    k: [
      { t: 180, a: 8, b: 0, a2: 8, b2: 0, hd: 180, fa: -20, fa2: -20 },
      { t: 147, a: 12, b: 4, a2: 12, b2: 4, hd: 180, fa: -20, fa2: -20 },
    ],
    s: [
      'Deite com os calcanhares numa cadeira firme.',
      'Braços ao lado do corpo.',
      'Suba o quadril.',
      'Desça devagar.',
    ],
    e: 'Cadeira que escorrega.',
    l: 'Faça a ponte no chão.',
    d: 'Use uma perna de cada vez.',
  },
);
novo(
  'hidrante',
  { nivel: 1, musc: 'g', eq: [] as any[], evitar: [] as any[] },
  {
    n: 'Abrir a perna em quatro apoios',
    m: 'Glúteos, lateral do quadril',
    giro: 300,
    prop: 'mat',
    side: 1,
    pin: ['k', 78, 133],
    hand: [116, 136],
    hand2: [118, 136],
    k: [
      {
        t: -8,
        a: 92,
        b: 92,
        a2: 92,
        b2: 92,
        fa: 170,
        fa2: 170,
        h: 90,
        s: 180,
        h2: 92,
        s2: 180,
        lz2: 0,
        cp2: 1,
      },
      {
        t: -8,
        a: 92,
        b: 92,
        a2: 92,
        b2: 92,
        fa: 170,
        fa2: 170,
        h: 90,
        s: 180,
        h2: 92,
        s2: 180,
        lz2: 18,
        cp2: 0.6,
      },
    ],
    s: [
      'Fique de quatro apoios.',
      'Mantenha o joelho dobrado.',
      'Abra uma perna para o lado.',
      'Volte e repita. Troque no fim.',
    ],
    e: 'Girar o tronco junto.',
    l: 'Abra pouco.',
    d: 'Segure dois segundos.',
  },
);
novo(
  'coiceteto',
  { nivel: 2, musc: 'g', eq: [] as any[], evitar: ['gest'] },
  {
    n: 'Empurrar o pé para o teto',
    m: 'Glúteos',
    prop: 'mat',
    side: 1,
    pin: ['k', 78, 133],
    hand: [116, 136],
    hand2: [118, 136],
    k: [
      { t: -8, a: 92, b: 92, a2: 92, b2: 92, fa: 170, h: 90, s: 180, fa2: 170, h2: 92, s2: 180 },
      { t: -8, a: 92, b: 92, a2: 92, b2: 92, fa: 170, h: 90, s: 180, fa2: 260, h2: 188, s2: 268 },
    ],
    s: [
      'De quatro apoios.',
      'Joelho dobrado a 90 graus.',
      'Empurre o pé em direção ao teto.',
      'Desça sem encostar o joelho.',
    ],
    e: 'Arquear a lombar.',
    l: 'Suba menos.',
    d: 'Faça pulsos curtos no alto.',
  },
);
PZ.familia('terra', ['romeno', 'terrasumo', 'bomdiapeso', 'balanco', 'dobradica']);
PZ.familia('ponte', ['pontepeso', 'ponteaberta', 'pontecadeira', 'hidrante', 'coiceteto']);
