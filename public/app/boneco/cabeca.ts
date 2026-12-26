/* ---------- Boneco: cabeça, cabelo, mãos e tênis ---------- */
const Cabeca = (() => {
  const { suave, f1 } = Forma;
  const forma = (tela: CameraDesenho['tela'], pts: number[][], cor: string, extra = '') =>
    `<path d="${suave(pts.map(tela))}" fill="${cor}" ${extra}/>`;
  const traco = (cor: string, w: number) =>
    `stroke="${cor}" stroke-width="${w}" stroke-opacity=".6" stroke-linejoin="round"`;
  /* olhos, sobrancelhas e boca sempre escuros, também no fundo de noite */
  const TRACOS = '#2a1d18';
  const PELO = 'var(--cabelo,#2a2422)';

  /* cab(sobe, frente, z) dá o ponto 3D; olha > 0 quando o rosto está para a câmera */
  function cabeca({ por, tela, cab, olha, co, d, mas }: PedidoCabeca) {
    const K = 'var(--k)',
      B = 'var(--pele)';
    const lado = (s: number, fr: number, z: number) => cab(s, fr, z);
    /* crânio e queixo: contorno de perfil que se arredonda de frente */
    const W = Math.abs(co);
    const rosto = [
      [8.6, -1],
      [7, 5],
      [3, 7.2],
      [0.6, 7.4],
      [-0.8, 8.9],
      [-2.4, 7.3],
      [-4.4, 7],
      [-6.8, 5.6],
      [-7.4, 2],
      [-5, -2.6],
      [-1, -6],
      [4, -6.8],
      [7.6, -4.6],
    ];
    const pontos = rosto.map(([s, fr]) => cab(s, fr * W, 0));
    const largo = [
      [8.8, 0],
      [7, 5],
      [3, 6.8],
      [-1, 6.6],
      [-4.6, 5],
      [-7.4, 2.2],
      [-7.4, -2.2],
      [-4.6, -5],
      [-1, -6.6],
      [3, -6.8],
      [7, -5],
    ];
    /* de viés, o contorno de perfil ficaria fino demais: vale o de frente */
    const deFrente = W < 0.75;
    const corpoCab = deFrente ? largo.map(([s, z]) => lado(s, 0, z)) : pontos;
    por(d, forma(tela, corpoCab, B, traco(K, 0.55)));
    /* orelha */
    for (const z of [6, -6]) {
      if (z * co <= 1 && !deFrente) continue;
      const o = deFrente
        ? [
            [1.6, z * 1.08],
            [0.4, z * 1.32],
            [-1.8, z * 1.18],
            [-2.2, z],
          ]
        : [
            [1.4, z],
            [1, z * 1.01],
            [-2, z],
            [-1.6, z],
          ];
      const fr = deFrente ? [0, 0, 0, 0] : [-0.6, -2.4, -2, -0.4];
      por(
        d + 0.05,
        forma(
          tela,
          o.map(([s, zz], i) => cab(s, fr[i], zz)),
          B,
          traco(K, 0.35),
        ),
      );
    }
    /* rosto: olhos, sobrancelhas e boca */
    for (const z of [2.7, -2.7]) {
      if (olha <= -0.3 || olha + (z / 9) * co <= 0.1) continue;
      const fr = deFrente ? 0 : 5.6 * W;
      const q = tela(cab(0.9, fr, z));
      const risco = (s: number, de: number, ate: number, w: number) => {
        const a = tela(cab(s, fr + de, z * 0.7)),
          b = tela(cab(s + 0.2, fr + ate, z * 1.45));
        return (
          `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" ` +
          `stroke="${TRACOS}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
        );
      };
      por(
        d + 0.1,
        `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r=".8" fill="${TRACOS}"/>` +
          risco(2.6, -0.2, -0.2, mas ? 0.6 : 0.45),
      );
    }
    if (olha > -0.3) {
      const fr = deFrente ? 0 : 6.2 * W;
      const a = tela(cab(-3.7, fr, deFrente ? 1.8 : 1.2));
      const m = tela(cab(-4.5, fr - (deFrente ? 0 : 0.8), deFrente ? 0 : 1.4));
      const b = tela(cab(-3.7, fr - (deFrente ? 0 : 2), deFrente ? -1.8 : 1.6));
      por(
        d + 0.1,
        `<path d="M${f1(a[0])} ${f1(a[1])}Q${f1(m[0])} ${f1(m[1])} ` +
          `${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${TRACOS}" stroke-width=".6" ` +
          'stroke-linecap="round"/>',
      );
    }
    cabelo({ por, tela, cab, olha, d, mas, deFrente, W });
  }

  function cabelo({
    por,
    tela,
    cab,
    olha,
    d,
    mas,
    deFrente,
    W,
  }: Omit<PedidoCabeca, 'co'> & { deFrente: boolean; W: number }) {
    const K = 'var(--k)',
      borda = traco(K, 0.45);
    const costas = olha < -0.3;
    if (deFrente) {
      const topo = costas
        ? [
            [10, 0],
            [8, 6],
            [3, 7.4],
            [-3, 6],
            [-5, 0],
            [-3, -6],
            [3, -7.4],
            [8, -6],
          ]
        : [
            [10, 0],
            [8.4, 5.8],
            [3.4, 7.2],
            [5.4, 4],
            [6.4, 0],
            [5.4, -4],
            [3.4, -7.2],
            [8.4, -5.8],
          ];
      por(
        d + 0.15,
        forma(
          tela,
          topo.map(([s, z]) => cab(s, 0, z)),
          PELO,
          borda,
        ),
      );
    } else {
      const topo = [
        [8.8, 4.6],
        [10.2, -0.5],
        [8.4, -6.4],
        [3.6, -8.2],
        [-1.6, -6.8],
        [-2.8, -4.4],
        [1, -3.6],
        [2.4, -1.4],
        [5.4, 0.6],
        [6.6, 3.6],
      ];
      por(
        d + 0.15,
        forma(
          tela,
          topo.map(([s, fr]) => cab(s, fr * W, 0)),
          PELO,
          borda,
        ),
      );
    }
    if (mas) return;
    /* rabo de cavalo */
    const atras = -7 * W;
    const rabo = [
      [6, atras],
      [6.4, atras - 4.4 * W - 1],
      [1, atras - 7 * W - 1.6],
      [-7, atras - 5.4 * W - 1],
      [-11, atras - 5 * W],
      [-5, atras - 2.6 * W],
      [1, atras - 1],
    ];
    const lateral = [
      [5, 6],
      [4, 10],
      [-2, 11],
      [-9, 9],
      [-11, 7.4],
      [-5, 7.6],
      [0, 6.4],
    ];
    const pts = deFrente
      ? lateral.map(([s, z]) => cab(s, 0, z))
      : rabo.map(([s, fr]) => cab(s, fr, 0));
    por(costas ? d + 1 : d - 0.3, forma(tela, pts, PELO, borda));
  }

  /* desenha no plano da tela: assim mão e pé não somem de frente */
  const plano = (pts: number[][], cor: string, w: number) =>
    `<path d="${suave(pts)}" fill="${cor}" ${traco('var(--k)', w)}/>`;

  /* mão fechada no fim do antebraço */
  function mao({
    por,
    tela,
    m,
    c,
    d,
    mas,
  }: Pick<PedidoCabeca, 'por' | 'tela' | 'd' | 'mas'> & { m: Ponto3D; c: Ponto3D }) {
    const a = tela(m),
      b = tela(c);
    const dx = a[0] - b[0],
      dy = a[1] - b[1],
      l = Math.hypot(dx, dy) || 1;
    const ux = dx / l,
      uy = dy / l,
      k = mas ? 1 : 0.85;
    const p = (u: number, v: number) => [
      a[0] + (ux * u - uy * v) * k,
      a[1] + (uy * u + ux * v) * k,
    ];
    const pts = [
      p(-1, 1.8),
      p(1.8, 2.5),
      p(4, 1.6),
      p(4.4, -0.4),
      p(2.6, -2.1),
      p(0.6, -3),
      p(-0.6, -1.8),
    ];
    por(d, plano(pts, 'var(--pele)', 0.4));
  }

  /* tênis: c = tornozelo, bico = ponta do pé */
  function tenis({
    por,
    tela,
    c,
    bico,
    d,
  }: Pick<PedidoCabeca, 'por' | 'tela' | 'd'> & { c: Ponto3D; bico: Ponto3D }) {
    const o = tela(c),
      t = tela(bico);
    const dx = t[0] - o[0],
      dy = t[1] - o[1],
      l = Math.hypot(dx, dy) || 1;
    /* pé apontado para a câmera: mostra a frente do tênis */
    if (l < 6) {
      const frente = [
        [-2.4, -1.6],
        [2.4, -1.6],
        [3.9, 2],
        [3.4, 4.6],
        [-3.4, 4.6],
        [-3.9, 2],
      ].map(([x, y]) => [o[0] + x, o[1] + y]);
      por(d, plano(frente, 'var(--tenis,#232a36)', 0.55));
      return;
    }
    const ux = dx / l,
      uy = dy / l;
    let sx = -uy,
      sy = ux;
    if (sy < 0) {
      sx = -sx;
      sy = -sy;
    }
    const p = (a: number, b: number) => [o[0] + ux * a + sx * b, o[1] + uy * a + sy * b];
    const cano = [
      p(-2.6, -2),
      p(0.6, -2.6),
      p(3.4, -0.8),
      p(7, 0.4),
      p(10, 2),
      p(9.4, 3.6),
      p(2, 3.8),
      p(-2.8, 3.4),
      p(-3.4, 0.8),
    ];
    const sola = [p(-3.2, 2.4), p(2, 2.6), p(9.8, 2.2), p(9.2, 4.2), p(2, 4.8), p(-2.8, 4.4)];
    por(d, plano(cano, 'var(--tenis,#232a36)', 0.55) + plano(sola, '#f3f4f6', 0.4));
  }
  return { cabeca, mao, tenis };
})();
