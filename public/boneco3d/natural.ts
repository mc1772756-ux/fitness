/* Acabamento do movimento no 3D: ombros e respiração, mãos relaxadas, pesos fora do corpo. */
B3D.natural = (() => {
  const { V, M } = B3D;
  const DEDOS = ['index', 'middle', 'ring', 'pinky'];
  const lim = (x: number) => Math.min(1, Math.max(0, x));
  const suave = (x: number) => x * x * (3 - 2 * x);

  /* gira o osso, além do que o pai já girou, em torno de um eixo */
  const gira = (c: Esqueleto3D, osso: string, eixo: number[], ang: number) => {
    c.resolver(osso);
    c.girar(osso, M.vezes(M.eixo(eixo, ang), c.r[osso]));
  };

  /* aponta o osso (até o filho) para um rumo, sem torcer */
  function apontar(c: Esqueleto3D, osso: string, rumo: number[], filho?: string) {
    c.resolver(osso);
    const r = c.r[osso];
    const de = V.uni(M.em(r, c.dir(osso, filho))),
      para = V.uni(rumo),
      eixo = V.cruz(de, para),
      s = V.tam(eixo);
    const g = s < 1e-6 ? M.um : M.eixo(V.uni(eixo), Math.atan2(s, V.ponto(de, para)));
    c.girar(osso, M.vezes(g, r));
  }

  /* respiração no peito e ombro que sobe junto quando o braço passa da linha do ombro.
     `bracos`: para onde cada braço (ombro ao cotovelo) vai apontar */
  function corpo(c: Esqueleto3D, tempo: number, bracos: Record<string, number[]>) {
    const folego = Math.sin((tempo / 3600) * 2 * Math.PI);
    gira(c, 'spine_02', [1, 0, 0], -0.012 * folego);
    gira(c, 'spine_03', [1, 0, 0], -0.008 * folego);
    gira(c, 'neck_01', [1, 0, 0], 0.014 * folego);
    c.resolver('spine_03');
    const acima = V.uni(M.em(c.r.spine_03, [0, 1, 0]));
    for (const [s, k] of [
      ['l', 1],
      ['r', -1],
    ] as [string, number][]) {
      /* 0 com o braço para baixo, 1 com ele apontado para cima */
      const alto = suave(lim((V.ponto(V.uni(bracos[s]), acima) + 0.1) / 1.05));
      if (alto <= 0) continue;
      const frente = M.em(c.r.spine_03, [0, 0, 1]);
      gira(c, `clavicle_${s}`, frente, k * 0.24 * alto);
    }
  }

  /* direção dos dedos e para onde a palma olha, no repouso */
  function palma(c: Esqueleto3D, s: string) {
    const ini = (n: string) => c.por[`${n}_${s}`].a;
    const ao = V.uni(V.sub(ini('middle_01'), ini('hand')));
    const atraves = V.sub(ini('index_01'), ini('pinky_01'));
    let n = V.uni(V.cruz(ao, atraves));
    if (V.ponto(n, V.sub(ini('thumb_02'), ini('hand'))) < 0) n = V.vezes(n, -1);
    return { ao, n };
  }

  /* dedos um pouco dobrados, mais no mindinho que no indicador */
  function curvar(c: Esqueleto3D, s: string) {
    const { ao, n } = palma(c, s);
    c.resolver(`hand_${s}`);
    const mao = c.r[`hand_${s}`];
    const a = M.em(mao, ao),
      dentro = M.em(mao, n);
    DEDOS.forEach((dedo, j) =>
      [0.16, 0.42, 0.62].forEach((g, i) => {
        const ang = g * (1 + 0.14 * j);
        const rumo = V.soma(V.vezes(a, Math.cos(ang)), V.vezes(dentro, Math.sin(ang)));
        const nome = `${dedo}_0${i + 1}_${s}`;
        apontar(c, nome, rumo);
      }),
    );
  }

  /* mão no ar: punho reto, palma para o corpo (ou para baixo com o braço à frente) */
  function soltar(c: Esqueleto3D, s: string) {
    const k = s == 'l' ? 1 : -1;
    const ossos = [`lowerarm_${s}`, `hand_${s}`];
    const eixo = V.uni(V.sub(c.onde(ossos[1]), c.onde(ossos[0])));
    apontar(c, ossos[1], eixo, `middle_01_${s}`);
    const antes = ossos.map(o => (c.resolver(o), c.r[o]));
    const plano = (v: number[]) => V.sub(v, V.vezes(eixo, V.ponto(v, eixo)));
    const aFrente = suave(lim(eixo[2]));
    const quer = plano([-k * (1 - aFrente), -aFrente, 0]);
    const tem = V.uni(plano(M.em(antes[1], palma(c, s).n)));
    /* perto de não haver direção certa, a torção vai sumindo em vez de pular */
    const forca = lim(V.tam(quer) * 2);
    const q = V.uni(quer);
    const ang = Math.atan2(V.ponto(V.cruz(tem, q), eixo), V.ponto(tem, q)) * forca;
    ossos.forEach((o, i) => c.girar(o, M.vezes(M.eixo(eixo, ang * [0.6, 1][i]), antes[i])));
    curvar(c, s);
  }

  /* pesos das mãos não entram no corpo: afasta o braço só o necessário */
  function folga(c: Esqueleto3D, k: PeleContato, art: ArtDesenho, pegadas: () => Pegada3D[]) {
    if (!art.e.w || art.e.um) return;
    const nomes = c.ossos;
    const dono = (v: number) => {
      let m = 0;
      for (let i = 1; i < 4; i++) if (k.d.peso[4 * v + i] > k.d.peso[4 * v + m]) m = i;
      return nomes[k.d.osso[4 * v + m]].n;
    };
    k.semBracos ||= k.g.solto.filter(
      v => !/arm|hand|thumb|index|middle|ring|pinky|clavicle/.test(dono(v)),
    );
    const pele = B3D.contato.pele(c, k, k.semBracos);
    ['r', 'l'].forEach((s, lado) => {
      for (let volta = 0; volta < 5; volta++) {
        const { centro, eixo, presa } = pegadas()[lado];
        if (presa) return;
        /* quanto falta, somado na direção que sai do corpo */
        let falta = 0,
          sai = [0, 0, 0];
        for (const x of [-0.89, -0.72, -0.55, 0.55, 0.72, 0.89]) {
          const a = V.soma(centro, V.vezes(eixo, x));
          for (const q of pele) {
            const d = V.sub(a, q);
            if (Math.abs(d[1]) > 0.7) continue;
            const perto = 0.7 - V.tam(d);
            if (perto > falta) [falta, sai] = [perto, d];
          }
        }
        if (falta < 0.02) return;
        /* para o lado e um pouco à frente: nunca para dentro */
        const fora = s == 'l' ? 1 : -1;
        /* deitado, o peso apoiado no quadril sobe */
        const deitado = art.e.prop == 'mat';
        const rumo = V.uni(deitado ? [fora * 0.3, 1, 0] : [fora, 0, sai[2] >= 0 ? 0.5 : -0.3]);
        const ossos = [`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`];
        const cotovelo = V.sub(c.onde(ossos[1]), c.mudou),
          mao = V.sub(c.onde(ossos[2]), c.mudou),
          ombro = c.inicio(ossos[0]);
        const u = V.uni(V.sub(mao, ombro));
        const ab = V.sub(cotovelo, ombro);
        const dobra = V.soma(V.sub(ab, V.vezes(u, V.ponto(ab, u))), [0, 0, -0.05]);
        const punho = c.r[ossos[2]];
        const alvo = V.soma(mao, V.vezes(rumo, falta));
        c.alcancar(ossos[0], ossos[1], ossos[2], alvo, dobra, -1);
        c.girar(ossos[2], punho);
        B3D.contato.dedos(c, s, 'fecha');
      }
    });
  }

  /* curva fechada e lisa por pontos [fase, valor] (ângulos de um passo) */
  function volta(pts: number[][], f: number) {
    f = ((f % 1) + 1) % 1;
    const n = pts.length;
    let i = n - 1;
    while (i > 0 && pts[i][0] > f) i--;
    const em = (j: number) => {
      const m = ((j % n) + n) % n;
      return [pts[m][0] + Math.floor(j / n), pts[m][1]];
    };
    const [a, b, d, e] = [em(i - 1), em(i), em(i + 1), em(i + 2)];
    const h = d[0] - b[0],
      u = (f - b[0]) / h;
    const m1 = ((d[1] - a[1]) / (d[0] - a[0])) * h,
      m2 = ((e[1] - b[1]) / (e[0] - b[0])) * h;
    const u2 = u * u,
      u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * b[1] +
      (u3 - 2 * u2 + u) * m1 +
      (3 * u2 - 2 * u3) * d[1] +
      (u3 - u2) * m2
    );
  }

  const rad = (g: number) => (g * Math.PI) / 180;
  /* [fase, graus] do quadril, joelho e pé ao longo de uma passada; o braço vem em graus */
  const PASSOS: Record<string, Passada> = {
    caminhada: {
      quadril: [
        [0, 26],
        [0.12, 20],
        [0.3, 2],
        [0.5, -10],
        [0.62, -4],
        [0.75, 18],
        [0.87, 28],
      ],
      joelho: [
        [0, 6],
        [0.12, 18],
        [0.3, 6],
        [0.5, 12],
        [0.62, 40],
        [0.75, 60],
        [0.87, 26],
      ],
      pe: [
        [0, -16],
        [0.12, 0],
        [0.3, 0],
        [0.5, 8],
        [0.62, 28],
        [0.75, 8],
        [0.87, -8],
      ],
      braco: [2, 22],
      cotovelo: [22, 12],
      giro: 0.07,
    },
    marcha: {
      quadril: [
        [0, 2],
        [0.2, 45],
        [0.35, 78],
        [0.5, 45],
        [0.65, 4],
        [0.82, 0],
      ],
      joelho: [
        [0, 4],
        [0.2, 70],
        [0.35, 92],
        [0.5, 66],
        [0.65, 10],
        [0.82, 3],
      ],
      pe: [
        [0, 0],
        [0.2, 14],
        [0.35, 8],
        [0.5, 12],
        [0.65, 2],
        [0.82, 0],
      ],
      braco: [6, 34],
      cotovelo: [70, 18],
      giro: 0.05,
    },
  };
  const andando = (id: string) => id in PASSOS;

  /* passada de verdade: um pé sempre no chão, braço contrário à perna */
  function andar(c: Esqueleto3D, art: ArtDesenho, id: string) {
    const j = PASSOS[id];
    const f = (art.tempo || 0) / (id == 'caminhada' ? 1520 : 1920),
      gr = 2 * Math.PI * f;
    c.comeco();
    c.girar('pelvis', M.vezes(M.eixo([0, 1, 0], j.giro * Math.cos(gr)), M.x(rad(3))));
    gira(c, 'spine_02', [0, 1, 0], -j.giro * Math.cos(gr));
    gira(c, 'spine_03', [0, 1, 0], -j.giro * 0.7 * Math.cos(gr));
    gira(c, 'neck_01', [0, 1, 0], j.giro * 0.7 * Math.cos(gr));
    const vai = [0, 1].map(i => Math.cos(2 * Math.PI * (f + (1 - i) * 0.5)));
    ['l', 'r'].forEach((s, i) => {
      const lado = s == 'l' ? 1 : -1,
        fase = f + i * 0.5;
      const q = rad(volta(j.quadril, fase)),
        jo = rad(volta(j.joelho, fase));
      apontar(c, `thigh_${s}`, [lado * 0.035, -Math.cos(q), Math.sin(q)], `calf_${s}`);
      apontar(c, `calf_${s}`, [lado * 0.02, -Math.cos(q - jo), Math.sin(q - jo)], `foot_${s}`);
      c.girar(`foot_${s}`, M.x(rad(volta(j.pe, fase))));
      const ombro = rad(j.braco[0] + j.braco[1] * vai[i]),
        ante = ombro + rad(j.cotovelo[0] + j.cotovelo[1] * vai[i]);
      const abre = 0.25;
      const cima = [
        lado * Math.sin(abre),
        -Math.cos(abre) * Math.cos(ombro),
        Math.cos(abre) * Math.sin(ombro),
      ];
      apontar(c, `upperarm_${s}`, cima, `lowerarm_${s}`);
      const baixo = [lado * 0.14, -Math.cos(ante), Math.sin(ante)];
      apontar(c, `lowerarm_${s}`, baixo, `hand_${s}`);
      soltar(c, s);
    });
    c.mudou = [0.09 * Math.sin(gr), 0, 0];
  }

  /* depois de andar, a sola mais baixa encosta no chão */
  function pisar(c: Esqueleto3D, k: PeleContato) {
    const pts = [...B3D.contato.pele(c, k, k.g.pe_l), ...B3D.contato.pele(c, k, k.g.pe_r)];
    c.mudou[1] -= Math.min(...pts.map(p => p[1]));
  }

  return { corpo, soltar, folga, andando, andar, pisar };
})();
