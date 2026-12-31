/* Passa as articulações do desenho (as mesmas do app) para o esqueleto 3D. */
/* Desenho: x = frente, y = para baixo, z = lado direito. 3D: x = esquerda, y = cima, z = frente. */
B3D.mov = (() => {
  const { V, M } = B3D;
  /* uma unidade do desenho em unidades do boneco, e a altura do chão no desenho */
  const S = 0.135,
    CHAO = 141.5,
    FRENTE = [0, 0, 1],
    X = [1, 0, 0],
    CIMA = [0, 1, 0];
  const ponto = (q: number[], z = 0) => [-z * S, (CHAO - q[1]) * S, (q[0] - 100) * S];
  const dePonto = (p: number[]) => [p[2] / S + 100, CHAO - p[1] / S, -p[0] / S];
  const rumo = (a: PontoLado, b: PontoLado) => V.sub(ponto(b[0], b[1]), ponto(a[0], a[1]));

  /* para onde o joelho ou cotovelo dobra; reto: usa a frente do movimento */
  function dobra(a: number[], b: number[], c: number[], sinal: number) {
    const ac = V.uni(V.sub(c, a));
    const ab = V.sub(b, a);
    const fora = V.sub(ab, V.vezes(ac, V.ponto(ab, ac)));
    const d = V.uni(V.sub(b, a));
    /* frente do membro no plano do desenho */
    const frente = [0, d[2], -d[1]];
    const r = V.uni(V.soma(V.vezes(fora, sinal * 1.5), V.vezes(frente, 0.6)));
    /* joelho só dobra para a frente, mesmo que o desenho passe um pouco do reto */
    return sinal > 0 && V.ponto(r, frente) < 0.2 ? V.uni(frente) : r;
  }

  function tronco(c: Esqueleto3D, art: ArtDesenho) {
    const u = V.uni(rumo([art.H, 0], [art.S, 0]));
    const meio = (a: string, b: string) => V.vezes(V.soma(c.por[a].a, c.por[b].a), 0.5);
    const repouso = V.sub(meio('upperarm_l', 'upperarm_r'), meio('thigh_l', 'thigh_r'));
    const giro = M.mirar(repouso, X, u, X);
    c.girar('pelvis', giro);
    let h = V.uni(rumo([art.S, 0], [art.hd, 0]));
    /* em pé, a pessoa olha para a frente, não para o chão */
    if (u[1] > 0.5) h = V.uni(V.soma(h, [0, 0.6, 0]));
    c.girar('neck_01', M.mirar(CIMA, X, V.uni(V.soma(u, h)), X));
    c.girar('head', M.mirar(CIMA, X, h, X));
  }

  /* joelho que o desenho deixou um pouco para trás fica reto */
  function semVirar(c: Esqueleto3D, a: number[], b: number[], d: number[]) {
    const u = V.uni(V.sub(d, a));
    const no = V.soma(a, V.vezes(u, V.ponto(V.sub(b, a), u)));
    const frente = V.cruz(u, M.em(c.r.pelvis, [1, 0, 0]));
    return V.ponto(V.sub(b, no), frente) < 0 ? no : b;
  }

  /* ponto do desenho e o quanto ele se afasta para o lado */
  type PontoLado = [Ponto2D, number];
  function membro(c: Esqueleto3D, ossos: string[], pts: PontoLado[], sinal: number) {
    let [a, b, d] = pts.map(([q, z]) => ponto(q, z));
    if (sinal > 0) b = semVirar(c, a, b, d);
    const fr = dobra(a, b, d, sinal);
    const [cima, baixo, fim] = ossos;
    c.girar(cima, M.mirar(c.dir(cima, baixo), FRENTE, V.sub(b, a), fr));
    c.girar(baixo, M.mirar(c.dir(baixo, fim), FRENTE, V.sub(d, b), fr));
  }

  function pontas(art: ArtDesenho, mas: boolean) {
    const QU = mas ? 5.6 : 6.4,
      OM = mas ? 12 : 10,
      { H, S: ombro, l1, l2, a1, a2, A, lz2 = 0, az2 = 0 } = art;
    const perna = (l: Ponto2D[], k: number, z = 0): PontoLado[] => [
      [H, QU * k],
      [l[0], (QU + A[2] + z) * k],
      [l[1], (QU + A[3] + 2 * z) * k],
    ];
    const braco = (a: Ponto2D[], k: number, z = 0): PontoLado[] => [
      [ombro, OM * k],
      [a[0], (OM + 2 + A[0] + z) * k],
      [a[1], (OM + 2 + A[1] + 2 * z) * k],
    ];
    /* z positivo no desenho = lado direito da pessoa */
    return {
      perna: { r: perna(l1, 1), l: perna(l2, -1, lz2) },
      braco: { r: braco(a1, 1), l: braco(a2, -1, az2) },
    };
  }

  /* quanto cada ponto de apoio fica acima do chão */
  const APOIOS: [string, number][] = [
    ['foot', 0.95],
    ['ball', 0.28],
    ['calf', 0.6],
    ['lowerarm', 0.45],
    ['hand', 0.35],
    ['upperarm', 1.15],
    ['thigh', 1.2],
  ];
  const NO_ALTO = ['chair', 'bench', 'stool', 'low', 'press'];

  function assentar(c: Esqueleto3D, art: ArtDesenho, id: string) {
    const { e } = art;
    const pin = art.p.pin || e.pin;
    const bacia = c.inicio('pelvis');
    const alto = NO_ALTO.includes(e.prop!) || id == 'bicicleta' || id == 'degrau' || e.alto;
    const junta = (
      { f: 'foot_r', k: 'calf_r', sh: 'upperarm_r', h: 'thigh_r' } as Record<string, string>
    )[pin![0]];
    const meta = (pin![1] - 100) * S;
    const atual = c.onde(junta);
    let dy, dz;
    if (alto) {
      const quadril = ponto(art.H);
      /* em cima do degrau, a perna fica tão esticada quanto no desenho */
      if (e.foot && !e.prop) {
        const pe = ponto(e.foot);
        const perna = V.tam(c.dir('thigh_r', 'calf_r')) + V.tam(c.dir('calf_r', 'foot_r'));
        quadril[1] = pe[1] + (quadril[1] - pe[1]) * (perna / (56 * S)) - 0.25;
      }
      const coxas = V.vezes(V.soma(c.onde('thigh_l'), c.onde('thigh_r')), 0.5);
      dy = quadril[1] - coxas[1] + 0.25;
      dz = quadril[2] - coxas[2];
    } else {
      let fundo = Infinity;
      for (const [nome, raio] of APOIOS!)
        for (const s of ['l', 'r']) fundo = Math.min(fundo, c.onde(`${nome}_${s}`)[1] - raio);
      fundo = Math.min(fundo, c.onde('head')[1] - 1.1, bacia[1] - 1.3);
      dy = -fundo;
      dz = meta - atual[2];
    }
    c.mudou = [0, dy, dz];
  }

  /* pés e mãos presos num ponto fixo do cenário */
  function prender(c: Esqueleto3D, art: ArtDesenho, pts: ReturnType<typeof pontas>) {
    const { e, p } = art;
    const semDeslocar = (q: number[]) => V.sub(q, c.mudou);
    const pes: Record<string, number[] | undefined> = {
      r: p.foot || e.foot,
      l: p.foot2 || e.foot2,
    };
    const maos: Record<string, number[] | undefined> = { r: e.hand, l: e.hand2 };
    for (const [s, k] of [
      ['l', 1],
      ['r', -1],
    ] as ['l' | 'r', number][]) {
      if (pes[s]) {
        const alvo = ponto(pes[s]);
        alvo[0] = k * 1.25;
        alvo[1] = Math.max(alvo[1], 0.95);
        const d = dobra(
          ...(pts.perna[s].map(([q, z]) => ponto(q, z)) as [number[], number[], number[]]),
          1,
        );
        c.alcancar(`thigh_${s}`, `calf_${s}`, `foot_${s}`, semDeslocar(alvo), d, 1);
      }
      if (maos[s]) {
        const alvo = ponto(maos[s]);
        const noChao = alvo[1] < 1.8;
        alvo[0] = k * (noChao ? 2.2 : 2.1);
        alvo[1] = Math.max(alvo[1], 0.55);
        const d = noChao ? [0.6 * k, 0.1, -0.8] : [0.5 * k, -0.7, -0.5];
        c.alcancar(`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`, semDeslocar(alvo), d, -1);
      }
    }
  }

  function maosEPes(c: Esqueleto3D, art: ArtDesenho) {
    const { e, p } = art;
    for (const [s, k] of [
      ['l', 1],
      ['r', -1],
    ]) {
      const fa = (s == 'r' ? p.fa : p.fa2) ?? 22;
      c.girar(`foot_${s}`, M.x(((fa - 22) * Math.PI) / 180));
      /* de joelhos com a canela no ar, o pé acompanha a perna, de ponta esticada */
      const canela = (art.p.pin || e.pin)![0] == 'k';
      if (canela && c.onde(`foot_${s}`)[1] - c.onde(`calf_${s}`)[1] > 0.8)
        c.girar(`foot_${s}`, M.vezes(c.r[`calf_${s}`], M.x(1.05)));
      const apoiada = (s == 'r' ? e.hand : e.hand2) && !['low', 'press'].includes(e.prop!);
      const parede = e.prop == 'wall';
      const chao = apoiada && !parede && c.onde(`hand_${s}`)[1] < 1.6;
      if (!chao && !(apoiada && parede)) continue;
      const palma = V.sub(c.por[`index_01_${s}`].a, c.por[`pinky_01_${s}`].a);
      const dedos = parede ? CIMA : [0, -0.04, 1];
      c.girar(`hand_${s}`, M.mirar(c.dir(`hand_${s}`), palma, dedos, [-k, 0, 0]));
    }
  }

  function posar(c: Esqueleto3D, art: ArtDesenho, id: string, mas: boolean) {
    /* caminhada e marcha têm a própria passada */
    if (B3D.natural.andando(id)) return B3D.natural.andar(c, art, id);
    c.comeco();
    const pts = pontas(art, mas);
    tronco(c, art);
    const [r, l] = (['r', 'l'] as const).map(s => {
      const [ombro, cotovelo] = pts.braco[s].map(([q, z]) => ponto(q, z));
      return V.sub(cotovelo, ombro);
    });
    B3D.natural.corpo(c, art.tempo || 0, { r, l });
    for (const s of ['l', 'r'] as const) {
      membro(c, [`thigh_${s}`, `calf_${s}`, `foot_${s}`], pts.perna[s], 1);
      membro(c, [`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`], pts.braco[s], -1);
    }
    assentar(c, art, id);
    prender(c, art, pts);
    maosEPes(c, art);
  }
  /* depois de o corpo mudar de altura, leva mãos e pés de volta aos pontos presos */
  const refazer = (c: Esqueleto3D, art: ArtDesenho, mas: boolean) => {
    prender(c, art, pontas(art, mas));
    maosEPes(c, art);
  };
  return { posar, refazer, ponto, dePonto, S };
})();
