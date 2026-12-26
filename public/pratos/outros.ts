/* Frutas, pães, tapioca, bebidas e complementos. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, oval, circ, caminho, linha, em, traco, K } = P;
  const leve = (cor: string) => traco(cor, 1.2);

  const rodelaBanana =
    circ(0, 0, 10, '#ffe9a0') +
    circ(0, 0, 6.5, '#fff3c4', '') +
    circ(-2, -1, 1.2, '#8a6a1f', '') +
    circ(2, -1, 1.2, '#8a6a1f', '') +
    circ(0, 2.5, 1.2, '#8a6a1f', '');
  peca.rodelas = () =>
    em(-17, -4, rodelaBanana) +
    em(1, -10, rodelaBanana) +
    em(17, 0, rodelaBanana) +
    em(-6, 10, rodelaBanana) +
    em(11, 14, rodelaBanana, 0.9);
  peca.banana = () =>
    caminho('M-28-12C-22 14 8 24 28 8L30 2C10 10-12 4-19-17Z', '#ffd91a') +
    linha('M-23-9C-15 9 6 15 26 6', '#c99a00', 2.2) +
    caminho('M-28-12l2-8 8 1-1 2Z', '#6b4a12');

  peca.maca = () =>
    caminho(
      'M0-13C12-22 28-12 25 5C22 22 9 27 0 21C-9 27-22 22-25 5C-28-12-12-22 0-13Z',
      '#e0312b',
    ) +
    linha('M0-13q0-9 6-13', '#5a3410', 3) +
    oval(11, -21, 8, 4, '#3f9e3a', -25) +
    linha('M-17-4q2-8 9-9', '#ff9d8a', 3);
  peca.laranja = () =>
    circ(0, 0, 25, '#ff8c00') +
    circ(0, 0, 20, '#ffe3b0', '') +
    circ(0, 0, 17, '#ffa52e', '') +
    linha('M-17 0H17M0-17V17M-12-12L12 12M-12 12L12-12', '#ffe3b0', 2.4) +
    circ(0, 0, 3, '#ffe3b0', '');
  const cubo = (cor: string, lado: string) => () => {
    const c =
      caminho('M-9-7h16l4 5v12h-16l-4-5Z', cor) +
      caminho('M-9-7l4 5h16M-5-2v12', 'none', leve(lado));
    return (
      em(-13, -6, c, 1, -14) +
      em(11, -9, c, 0.95, 18) +
      em(-2, 10, c, 1.05, 3) +
      em(17, 9, c, 0.85, -22)
    );
  };
  peca.mamao = cubo('#ff7a2f', '#b8450a');
  peca.manga = cubo('#ffc21a', '#b57f00');
  const morango =
    caminho('M0 15C-17 4-16-10-6-11Q0-8 6-11C16-10 17 4 0 15Z', '#e52b3a') +
    caminho('M-8-11l4-5 4 4 4-4 4 5-8 3Z', '#3f9e3a') +
    circ(-4, -1, 1, '#ffd9a0', '') +
    circ(4, 0, 1, '#ffd9a0', '') +
    circ(0, 6, 1, '#ffd9a0', '');
  peca.morango = () =>
    em(-14, -5, morango, 1, -20) + em(13, -8, morango, 0.95, 22) + em(1, 12, morango, 1.05, 6);

  peca.paof = () =>
    caminho(
      'M-34 4C-32-18-8-20 2-19C22-19 36-8 34 5C32 18 14 19 0 19C-16 19-35 18-34 4Z',
      '#e39a3c',
    ) +
    linha('M-21 1Q0-11 22-1', '#fbd58c', 6) +
    linha('M-21 1Q0-11 22-1', '#a8621a', 1.6);
  const fatiaPao =
    caminho('M-19-8C-29-24-8-28 0-22C8-28 29-24 19-8V20H-19Z', '#a8641f') +
    caminho('M-13-9C-19-19-6-21 0-16C6-21 19-19 13-9V14H-13Z', '#e6bd7c', '') +
    circ(-5, -4, 1.4, '#8a5418', '') +
    circ(6, 4, 1.4, '#8a5418', '') +
    circ(-2, 9, 1.4, '#8a5418', '');
  peca.pao = () => em(-9, -5, fatiaPao, 1, -12) + em(10, 5, fatiaPao, 1, 9);
  peca.fatia = () => em(0, 0, fatiaPao, 1.55);

  peca.tapioca = (r: any) =>
    caminho('M-36 8C-34-30 34-30 36 8Q0 18-36 8Z', '#fff9ea') +
    linha('M-32 8Q0 17 32 8', '#d8c9a0', 3) +
    espalha(11, 22, r, (x: any, y: number) => circ(x, y - 8, 2, '#ecd9a6', ''));
  peca.disco = (r: any) =>
    circ(0, 0, 30, '#f0b23c') +
    circ(0, 0, 23, '#ffca55', '') +
    espalha(10, 20, r, (x: any, y: any) => oval(x, y, 4.5, 3, '#c97f1a', r() * 180, ''));

  peca.amendoim = () =>
    caminho('M-21 2C-20-17 2-21 14-12C27-2 17 16 1 17C-13 18-22 13-21 2Z', '#c8862f') +
    linha('M-11 3c0-13 21-12 19 1c-2 9-14 8-12 0c1-4 7-3 6 1', '#8a5416', 3);
  peca.castanha = (r: any) =>
    espalha(8, 20, r, (x: any, y: any) =>
      em(
        x,
        y,
        caminho('M-11 0C-8-9 8-9 11 0C8 9-8 9-11 0Z', '#a9672b') +
          linha('M-6 0q6-3 12 0', '#e2b074', 1.6),
        1,
        r() * 180,
      ),
    );
  peca.azeite = () => '';

  const xicara = (cor: string, borda: string) => () =>
    caminho('M17-9c14-3 14 19 0 17', 'none', traco(K, 8)) +
    caminho('M17-9c14-3 14 19 0 17', 'none', traco('#fff', 3.6)) +
    circ(0, 0, 21, '#fff') +
    circ(0, 0, 14.5, cor, leve(borda)) +
    linha('M-8-5q7-6 13-1', '#e8c39a', 3);
  peca.cafe = xicara('#4a2210', '#2a1206');
  peca.pingado = xicara('#b9834f', '#7a4f26');

  peca.pipoca = (r: any) =>
    espalha(
      15,
      24,
      r,
      (x: number, y: number) =>
        em(x, y, monte(8.5, '#fff6cf', r, traco(K, 1.6))) + circ(x + 2, y + 1, 2.2, '#f2b51f', ''),
    );
  peca.espiga = (r: any) => {
    let s = oval(0, 0, 34, 15, '#ffc814', -14);
    for (let i = 0; i < 24; i++) {
      const x = -25 + (i % 8) * 7;
      const y = -7 + Math.floor(i / 8) * 7;
      s += oval(x, y - x * 0.25, 3, 3, i % 2 ? '#ffe25c' : '#f2a900', 0, '');
    }
    return s;
  };
  peca.pasta = (r: any) =>
    circ(0, 0, 27, '#0d0f14') +
    circ(0, 0, 22, '#e3b866') +
    linha('M-12 2c2-14 24-13 22 1c-3 11-15 8-13 0', '#a9782c', 3) +
    espalha(5, 12, r, (x: any, y: any) => circ(x, y, 2, '#c4471b', ''));
})();
