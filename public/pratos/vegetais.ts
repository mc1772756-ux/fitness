/* Verduras, legumes e raízes. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, oval, circ, caminho, linha, em, traco } = P;
  const leve = (cor: string) => traco(cor, 1.2);

  const folha = (cor: string) =>
    caminho('M0-19C14-13 15 9 0 19C-15 9-14-13 0-19Z', cor) +
    linha('M0-12V17M0-2l7-6M0 7l-7-6', '#c9efb0', 1.4);
  const verdes = ['#2f9e44', '#66c23a', '#17753a', '#8ad13f'];
  peca.salada = (r: Sorteio) =>
    espalha(9, 20, r, (x, y, i) => em(x, y, folha(verdes[i % 4]), 0.95, r() * 360));

  const rodela =
    circ(0, 0, 13, '#e2362b') +
    circ(0, 0, 8.5, '#ff6f5c', '') +
    linha('M-8 0H8M0-8V8', '#e2362b', 2.6) +
    circ(-4, -4, 1.3, '#ffd9a0', '') +
    circ(4, 4, 1.3, '#ffd9a0', '') +
    circ(4, -4, 1.3, '#ffd9a0', '') +
    circ(-4, 4, 1.3, '#ffd9a0', '');
  peca.tomate = () => em(-13, -5, rodela) + em(12, -8, rodela, 0.92) + em(2, 12, rodela, 1.05);

  peca.cenoura = (r: Sorteio) =>
    espalha(
      8,
      21,
      r,
      (x, y) => circ(x, y, 9, '#ff8a14') + circ(x, y, 4.2, '#ffb95c', leve('#e07000')),
    );
  peca.palitos = (r: Sorteio) => {
    let s = '';
    for (let i = 0; i < 7; i++) {
      const palito = caminho('M-4-26h8l-1 52h-6Z', '#ff8a14') + linha('M0-18v34', '#ffc277', 1.6);
      s += em(-21 + i * 7, r() * 8 - 4, palito, 1, r() * 14 - 7);
    }
    return s;
  };

  const arvore = (r: Sorteio) =>
    caminho('M-4 2L-6 17Q0 20 6 17L4 2Z', '#a6d65a') +
    em(0, -5, monte(14, '#1f8a3c', r)) +
    circ(-6, -8, 3.4, '#3fae4f', '') +
    circ(4, -9, 3, '#3fae4f', '') +
    circ(2, -1, 3, '#3fae4f', '');
  peca.brocolis = (r: Sorteio) =>
    em(-15, -4, arvore(r), 1, -28) + em(14, -7, arvore(r), 0.95, 24) + em(1, 10, arvore(r), 1.05);

  peca.couve = (r: Sorteio) => {
    let s = monte(28, '#1d6b32', r);
    for (let i = 0; i < 22; i++) {
      const x = r() * 36 - 22;
      const y = r() * 28 - 14;
      s += linha(
        `M${x} ${y}q6 ${r() * 8 - 4} 12 ${r() * 6 - 3}`,
        i % 2 ? '#4fae4a' : '#8fce5a',
        2.8,
      );
    }
    return s;
  };

  const meiaLua =
    caminho('M-17-6C-8 8 8 8 17-6C18 20-18 20-17-6Z', '#ff9a1f') +
    linha('M-17-6C-18 20 18 20 17-6', '#2f6b2a', 4.4);
  peca.abobora = () =>
    em(-12, -8, meiaLua, 1, -18) + em(12, -2, meiaLua, 1, 26) + em(-3, 11, meiaLua, 0.95, 4);

  const disco = (casca: string, miolo: string) =>
    circ(0, 0, 12.5, casca) +
    circ(0, 0, 9, miolo, '') +
    circ(-3, -2, 1.5, '#9bbf62', '') +
    circ(3, -1, 1.5, '#9bbf62', '') +
    circ(0, 4, 1.5, '#9bbf62', '');
  const rodelas = (casca: string, miolo: string) => () =>
    em(-14, -5, disco(casca, miolo)) +
    em(11, -9, disco(casca, miolo), 0.9) +
    em(2, 11, disco(casca, miolo));
  peca.abobrinha = rodelas('#2f7d32', '#e9f3c4');
  peca.chuchu = rodelas('#8cc152', '#e6f2cd');

  peca.repolho = (r: Sorteio) => {
    let s = monte(28, '#cfe6a0', r);
    for (let i = 0; i < 16; i++) {
      const x = r() * 34 - 21;
      const y = r() * 28 - 14;
      s += linha(
        `M${x} ${y}q7 ${r() * 12 - 6} 14 ${r() * 8 - 4}`,
        i % 3 ? '#eef7d0' : '#7fae4a',
        3,
      );
    }
    return s;
  };

  const fatia =
    circ(0, 0, 13, '#9e1b4f') +
    circ(0, 0, 8, 'none', leve('#d4568a')) +
    circ(0, 0, 3.5, 'none', leve('#d4568a'));
  peca.beterraba = () => em(-12, -6, fatia) + em(12, -4, fatia, 0.92) + em(0, 11, fatia);

  peca.vagem = (r: Sorteio) => {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const bago = caminho('M-24 3Q0-10 24 1Q2-1-24 9Z', i % 2 ? '#4f9e2f' : '#6fbb3a');
      s += em(r() * 8 - 4, -15 + i * 6, bago, 1, r() * 20 - 10);
    }
    return s;
  };

  const anel =
    circ(0, 0, 11, 'none', traco('#8e3a7a', 3.6)) + circ(0, 0, 5.5, 'none', traco('#c77bb4', 2.6));
  peca.cebola = () => em(-10, -5, anel) + em(10, -3, anel, 0.85) + em(0, 9, anel, 0.9);

  const gomo = (cor: string, miolo: string) => (x: number, y: number, g: number) =>
    em(
      x,
      y,
      caminho('M-15-3C-12-15 12-15 15-3C16 12-16 12-15-3Z', cor) +
        linha('M-7-2h4M3 3h4M2-6h3', miolo, 2),
      1,
      g,
    );
  const tres = (f: (x: number, y: number, g: number) => string) => () =>
    f(-12, -7, -20) + f(13, -3, 28) + f(-2, 12, 4);
  const cubo = () =>
    caminho('M-11-8h17l5 6v13h-17l-5-5Z', '#ffe9a3') +
    caminho('M-11-8l5 6h17M-6-2v13', 'none', leve('#d3b25c'));
  peca.batata = () =>
    em(-13, -8, cubo(), 1, -14) + em(13, -6, cubo(), 0.95, 18) + em(-1, 12, cubo(), 1.05, 4);
  peca.doce = tres(gomo('#f2a33a', '#8c2f55'));
  peca.mandioca = () => {
    const tora =
      caminho('M-19-9h32v18h-32Z', '#fdf0c4') +
      oval(13, 0, 6, 9, '#fff8de') +
      circ(13, 0, 1.8, '#c9a94e', '');
    return em(-3, -13, tora, 1, -8) + em(2, 8, tora, 1, 10);
  };
  peca.pure = (r: Sorteio) =>
    monte(29, '#ffb53a', r) + linha('M-17 3q8-14 18-4t16-5M-10 13q10-6 22 0', '#c97c0c', 2.6);
})();
