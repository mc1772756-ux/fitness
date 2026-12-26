/* ---------- Boneco: medidas do corpo [altura, frente, costas, lado] ---------- */
const Medidas = (() => {
  const escala = (p: PerfilTubo, k: number, mais = 0) =>
    p.map(([u, f, c, l]) => [u, f * k + mais, c * k + mais, l * k + mais]);
  const trecho = (p: PerfilTubo, ate: number) => p.filter(r => r[0] <= ate);
  const m: Record<string, PerfilTubo> = {
    tronco: [
      [-0.12, 3.6, 4.6, 4.6],
      [0, 4.8, 6.6, 8],
      [0.16, 4.8, 5.8, 7.8],
      [0.34, 4.6, 4.2, 6.6],
      [0.5, 5.2, 4.9, 8],
      [0.68, 7.6, 6.2, 11.4],
      [0.82, 7.4, 6.6, 13.6],
      [0.92, 4.8, 5.6, 12.6],
      [1.02, 3.2, 4, 5.4],
    ],
    coxa: [
      [0, 5.6, 5.8, 5.4],
      [0.2, 6.6, 6, 6],
      [0.45, 6.4, 5.2, 5.6],
      [0.72, 5.4, 3.8, 4.6],
      [0.88, 3.8, 3, 3.5],
      [1, 3.9, 3.1, 3.5],
    ],
    canela: [
      [0, 3.8, 3.3, 3.5],
      [0.1, 3.4, 4.6, 4],
      [0.3, 3, 6.1, 4.5],
      [0.52, 2.7, 4.2, 3.4],
      [0.76, 2.2, 2.2, 2.3],
      [1, 2.1, 2.3, 2.2],
    ],
    braco: [
      [-0.1, 3.8, 4, 4.4],
      [0.14, 4.9, 4.9, 6],
      [0.34, 3.8, 3.8, 4.1],
      [0.58, 5, 4.4, 4.2],
      [0.82, 3.6, 3.4, 3.2],
      [1, 2.8, 2.8, 2.7],
    ],
    antebraco: [
      [0, 2.8, 2.9, 2.8],
      [0.2, 3.9, 3.9, 3.7],
      [0.48, 3.3, 3.2, 3],
      [0.78, 2.1, 2.1, 2],
      [1, 1.7, 1.7, 2.2],
    ],
  };
  const f: Record<string, PerfilTubo> = {
    tronco: [
      [-0.12, 3.6, 4.8, 5],
      [0, 4.8, 7, 9.4],
      [0.16, 4.6, 6, 8.8],
      [0.34, 3.8, 3.6, 5.6],
      [0.5, 4.6, 4.2, 6.6],
      [0.66, 8, 5, 8.6],
      [0.82, 5.6, 5.2, 10.4],
      [0.92, 4, 4.6, 9.8],
      [1.02, 2.8, 3.4, 4],
    ],
    coxa: [
      [0, 5.8, 6, 5.6],
      [0.2, 6.4, 6.2, 5.8],
      [0.45, 5.8, 5, 5.2],
      [0.72, 4.6, 3.4, 4],
      [0.88, 3.3, 2.7, 3.1],
      [1, 3.4, 2.8, 3.1],
    ],
    canela: escala(m.canela, 0.9),
    braco: escala(m.braco, 0.8),
    antebraco: escala(m.antebraco, 0.85),
  };
  /* tronco um pouco mais cheio: frente e costas 18%, lados 24% */
  for (const x of [m, f])
    x.tronco = x.tronco.map(([u, a, c, l]) => [u, a * 1.18, c * 1.18, l * 1.24]);
  /* bermuda: acompanha quadril e começo da coxa, um pouco mais larga */
  for (const x of [m, f]) {
    x.calcao = escala(trecho(x.tronco, 0.34), 1, 0.25);
    x.perna = escala(trecho(x.coxa, 0.45), 1, 0.3);
  }
  /* regata no homem, top na mulher: recorte do tronco */
  const recorte = (p: number[][], alturas: number[]) =>
    alturas.map(u => [u, ...[1, 2, 3].map(j => meia(p, u, j) + 0.25)]);
  m.blusa = recorte(m.tronco, [0.34, 0.5, 0.68, 0.82, 0.92]);
  f.blusa = recorte(f.tronco, [0.57, 0.66, 0.74, 0.82, 0.9]);
  function meia(p: number[][], u: number, j: number) {
    let i = 1;
    while (i < p.length - 1 && p[i][0] < u) i++;
    const a = p[i - 1],
      b = p[i];
    return lerp(a[j], b[j], (u - a[0]) / (b[0] - a[0]));
  }
  return { m, f, escala };
})();
