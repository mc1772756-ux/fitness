/* Ensopado: os mesmos pedaços, nas mesmas quantidades e lugares, do começo ao fim. */
(() => {
  const P = window.Pratos;
  const { peca, em, circ, espalha, oval } = P;
  const { comida } = P.mesa;

  /* Cada ingrediente tem um lugar fixo, na ordem em que entra na panela. */
  const pedacos = (itens: any, r: any, escala = 0.82) =>
    itens
      .map((k: string | number, i: number) => {
        const a = (i / Math.max(itens.length, 4)) * Math.PI * 2 - Math.PI / 2;
        const d = itens.length > 1 ? 30 : 0;
        return em(Math.cos(a) * d, Math.sin(a) * d, peca[k](r), escala);
      })
      .join('');

  const caldo = (cor: string, raio = 58) => circ(0, 0, raio, cor, '');
  const veu = (cor: string, forca: number) => circ(0, 0, 58, cor, `opacity="${forca}"`);
  const cheiro = (r: any) =>
    espalha(22, 44, r, (x: any, y: any) => oval(x, y, 3.2, 1.6, '#2f8f36', r() * 180, ''));

  /* Pronto: molho por baixo e um véu por cima; o cheiro-verde só entra no fim. */
  const cozido = (itens: any, r: any, finalizado = false) =>
    caldo('#dc8f34') +
    comida(pedacos(itens, r)) +
    veu('#d27a22', 0.28) +
    (finalizado ? cheiro(r) : '');

  P.panelada = { pedacos, caldo, veu };
  P.cozido = cozido;
})();
