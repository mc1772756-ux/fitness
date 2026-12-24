/* ---------- Boneco: medidas do corpo [altura, frente, costas, lado] ---------- */
const Medidas = (() => {
  const escala = (p, k, mais = 0) =>
    p.map(([u, f, c, l]) => [u, f * k + mais, c * k + mais, l * k + mais]);
  const trecho = (p, ate) => p.filter((r) => r[0] <= ate);
  const m = {
    tronco: [[-.12, 3.6, 4.6, 4.6], [0, 4.8, 6.6, 8], [.16, 4.8, 5.8, 7.8],
      [.34, 4.6, 4.2, 6.6], [.5, 5.2, 4.9, 8], [.68, 7.6, 6.2, 11.4],
      [.82, 7.4, 6.6, 13.6], [.92, 4.8, 5.6, 12.6], [1.02, 3.2, 4, 5.4]],
    coxa: [[0, 5.6, 5.8, 5.4], [.2, 6.6, 6, 6], [.45, 6.4, 5.2, 5.6],
      [.72, 5.4, 3.8, 4.6], [.88, 3.8, 3, 3.5], [1, 3.9, 3.1, 3.5]],
    canela: [[0, 3.8, 3.3, 3.5], [.1, 3.4, 4.6, 4], [.3, 3, 6.1, 4.5],
      [.52, 2.7, 4.2, 3.4], [.76, 2.2, 2.2, 2.3], [1, 2.1, 2.3, 2.2]],
    braco: [[-.1, 3.8, 4, 4.4], [.14, 4.9, 4.9, 6], [.34, 3.8, 3.8, 4.1],
      [.58, 5, 4.4, 4.2], [.82, 3.6, 3.4, 3.2], [1, 2.8, 2.8, 2.7]],
    antebraco: [[0, 2.8, 2.9, 2.8], [.2, 3.9, 3.9, 3.7], [.48, 3.3, 3.2, 3],
      [.78, 2.1, 2.1, 2], [1, 1.7, 1.7, 2.2]],
  };
  const f = {
    tronco: [[-.12, 3.6, 4.8, 5], [0, 4.8, 7, 9.4], [.16, 4.6, 6, 8.8],
      [.34, 3.8, 3.6, 5.6], [.5, 4.6, 4.2, 6.6], [.66, 8, 5, 8.6],
      [.82, 5.6, 5.2, 10.4], [.92, 4, 4.6, 9.8], [1.02, 2.8, 3.4, 4]],
    coxa: [[0, 5.8, 6, 5.6], [.2, 6.4, 6.2, 5.8], [.45, 5.8, 5, 5.2],
      [.72, 4.6, 3.4, 4], [.88, 3.3, 2.7, 3.1], [1, 3.4, 2.8, 3.1]],
    canela: escala(m.canela, .9),
    braco: escala(m.braco, .8),
    antebraco: escala(m.antebraco, .85),
  };
  /* bermuda: acompanha quadril e começo da coxa, um pouco mais larga */
  for (const x of [m, f]) {
    x.calcao = escala(trecho(x.tronco, .34), 1, .25);
    x.perna = escala(trecho(x.coxa, .45), 1, .3);
  }
  /* regata no homem, top na mulher: recorte do tronco */
  const recorte = (p, alturas) =>
    alturas.map((u) => [u, ...[1, 2, 3].map((j) => meia(p, u, j) + .25)]);
  m.blusa = recorte(m.tronco, [.34, .5, .68, .82, .92]);
  f.blusa = recorte(f.tronco, [.57, .66, .74, .82, .9]);
  function meia(p, u, j) {
    let i = 1;
    while (i < p.length - 1 && p[i][0] < u) i++;
    const a = p[i - 1], b = p[i];
    return lerp(a[j], b[j], (u - a[0]) / (b[0] - a[0]));
  }
  return { m, f, escala };
})();
