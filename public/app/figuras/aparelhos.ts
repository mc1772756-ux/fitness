// Desenho dos aparelhos.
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
