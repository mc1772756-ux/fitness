// Desenho do boneco 2D na pose.
/* onde fica cada articulação no instante `time`; o desenho e o 3D usam a mesma conta */
function articular(id: string, time: number): ArtDesenho {
  const e = EX[id],
    n = e.k.length,
    x = (time / (e.ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500))) % n,
    i = Math.floor(x);
  let t = x - i;
  /* ritmo contínuo: quem anda não para em cada pose */
  const liso = id == 'caminhada' || id == 'marcha' || e.liso;
  const cru = t,
    ms = e.ms || 1500;
  if (!liso && !e.volta) t = Ritmo.trecho(id, ms, i, cru);
  let fim = e.k[(i + 1) % n];
  /* círculo: a última pose segue adiante até a primeira, sem voltar para trás */
  if (e.volta && i == n - 1) {
    fim = { ...fim };
    for (const c of ['a', 'b', 'a2', 'b2'] as const) fim[c]! -= 360;
  }
  const p = mix(e.k[i], fim, t);
  /* braço solto: o antebraço vem um instante depois do ombro, como num braço de verdade */
  if (!liso && !e.volta && !e.w && !e.cable && !e.hand && !e.hand2 && e.prop != 'mat') {
    const depois = Math.sin(Math.PI * cru) * 0.07;
    const atras = mix(e.k[i], fim, Ritmo.trecho(id, ms, i, clamp(cru - depois, 0, 1)));
    /* sem deixar o cotovelo passar do reto */
    for (const [c, a] of [
      ['b', 'a'],
      ['b2', 'a2'],
    ] as const)
      p[c] = Math.min(atras[c]!, Math.max(p[c]!, p[a]!));
  }
  const pin = (p.pin || e.pin)!,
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
  return { e, p, H, S, hd, l1, l2, a1, a2, A, lz2: p.lz2 || 0, az2: p.az2 || 0, tempo: time };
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
