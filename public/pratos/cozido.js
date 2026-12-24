/* Ensopado: pedaços cozidos, misturados e meio cobertos pelo caldo. */
(() => {
  const P = window.Pratos;
  const { peca, em, circ, espalha, oval } = P;
  const { comida } = P.mesa;

  P.cozido = (itens, r, raio) => {
    /* Cada ingrediente vai em dois montinhos, em lados diferentes. */
    const dois = [...itens, ...itens];
    const pedacos = dois
      .map((k, i) => {
        const a = (i / dois.length) * Math.PI * 2 + r() * 0.5;
        const d = raio * (i % 2 ? 0.6 : 0.32) * (dois.length > 2 ? 1 : 0);
        const escala = (raio / 66) * (i % 2 ? 0.8 : 0.9);
        const giro = r() * 90 - 45;
        return em(Math.cos(a) * d, Math.sin(a) * d, peca[k](r), escala, giro);
      })
      .join('');
    const veu = circ(0, 0, raio, '#c9661a', 'opacity=".3"');
    const bolhas = espalha(9, raio * 0.85, r, (x, y) =>
      circ(x, y, 1.6 + r() * 2, '#ffd27a', 'opacity=".75"'),
    );
    const cheiro = espalha(14, raio * 0.8, r, (x, y) =>
      oval(x, y, 2.8, 1.5, '#3f8f3a', r() * 180, ''),
    );
    return circ(0, 0, raio, '#d98a2b', '') + comida(pedacos) + veu + bolhas + cheiro;
  };
})();
