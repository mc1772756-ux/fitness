/* Ovos, carnes, peixes, queijos e leite. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, oval, circ, caminho, linha, em, traco, K } = P;
  const leve = (cor: string) => traco(cor, 1.2);

  const metade =
    circ(0, 0, 0, 'none', '') +
    oval(0, 0, 15, 19, '#fff') +
    circ(0, 2, 8.5, '#ffad0a', leve('#c67500')) +
    circ(-2.5, -1, 2.4, '#ffe08a', '');
  peca.ovo = () => em(-13, -2, metade, 1, -25) + em(14, 4, metade, 1, 30);

  const frito = (r: any) =>
    monte(19, '#fff', r) + circ(1, 0, 8, '#ffad0a') + circ(-2, -3, 2.3, '#ffe08a', '');
  peca.ovof = frito;

  peca.mexido = (r: any) =>
    monte(27, '#ffd633', r) +
    espalha(9, 19, r, (x: any, y: any, i: number) =>
      em(x, y, monte(9, i % 2 ? '#ffe566' : '#ffc414', r, leve('#c28a00'))),
    );

  peca.omelete = (r: any) =>
    caminho('M-34 6C-30-28 30-30 34 4C20 18-20 20-34 6Z', '#ffc820') +
    linha('M-30 5C-10-6 14-4 31 3', '#c98a00', 2.5) +
    espalha(12, 20, r, (x: any, y: number, i: number) =>
      circ(x, y - 6, 2.4, i % 2 ? '#d9322b' : '#2f8f3e', ''),
    );

  const marcas = (d: string) => linha(d, '#7a3b0d', 3.6);
  peca.frango = () =>
    caminho('M-31 2C-32-18-8-24 10-19C30-14 36 0 26 12C14 25-30 22-31 2Z', '#eda548') +
    marcas('M-19-10L-6 14') +
    marcas('M-3-15L12 12') +
    marcas('M14-12L23 4');

  peca.coxa = () => {
    const uma =
      caminho('M-6 6L-17 19', 'none', traco(K, 9)) +
      caminho('M-6 6L-17 19', 'none', traco('#fff6e6', 4.6)) +
      circ(-19, 18, 3.8, '#fff6e6') +
      circ(-15, 23, 3.8, '#fff6e6') +
      caminho('M-10 8C-20-8-2-24 12-18C28-10 22 10 8 13C0 15-6 14-10 8Z', '#c96d1f') +
      linha('M0-12q10-2 15 8', '#f2a44c', 3.4);
    return em(-9, -6, uma, 1, -8) + em(13, 9, uma, 0.95, 24);
  };

  peca.desfiado = (r: any) => {
    let s = monte(27, '#e9b86a', r);
    for (let i = 0; i < 24; i++) {
      const x = r() * 36 - 22;
      const y = r() * 30 - 15;
      const d = `M${x} ${y}q${6 + r() * 4} ${r() * 10 - 5} ${11 + r() * 5} ${r() * 6 - 3}`;
      s += linha(d, '#9a641f', 4.4) + linha(d, i % 2 ? '#fbdc9c' : '#f3c477', 2.6);
    }
    return s;
  };

  peca.carne = () =>
    caminho(
      'M-32-4C-28-22-2-20 8-17C28-20 36-2 28 10C18 24-2 14-14 19C-30 22-36 10-32-4Z',
      '#7b2f16',
    ) +
    linha('M-22-9L-10 11', '#2e1006', 4) +
    linha('M-4-10L10 11', '#2e1006', 4) +
    linha('M14-10L22 3', '#2e1006', 4) +
    linha('M-24 8q4 6 12 5', '#c96a45', 2.4);

  peca.moida = (r: any) =>
    monte(29, '#8a3b1c', r) +
    espalha(26, 23, r, (x: any, y: any, i: number) =>
      circ(x, y, 4.2, i % 2 ? '#a9502a' : '#6e2c12', leve('#3d1607')),
    );

  peca.porco = () => {
    const fatia =
      caminho('M-19-6C-16-19 14-19 19-5C22 12-20 16-19-6Z', '#e59a5c') +
      linha('M-12-8C-4-13 8-12 13-6', '#fff1dc', 3.6) +
      linha('M-9 3L9 1', '#a35422', 2.6);
    return em(-11, -6, fatia, 1, -14) + em(11, 7, fatia, 1, 10);
  };

  const limao =
    circ(0, 0, 11, '#ffd21f') +
    circ(0, 0, 7.5, '#fff2a8', '') +
    linha('M-7 0H7M0-7V7M-5-5L5 5M-5 5L5-5', '#e0a800', 1.4);
  peca.peixe = () =>
    caminho('M-32 0C-20-20 14-22 30-6C34 6 16 18-6 17C-20 16-28 10-32 0Z', '#f6c9a0') +
    linha('M-15-10q8 10 1 20M0-13q9 12 1 27M15-10q7 9 1 21', '#b9703c', 2.6) +
    em(18, 13, limao);

  peca.atum = (r: any) =>
    monte(26, '#d98e76', r) +
    espalha(13, 19, r, (x: any, y: any) => oval(x, y, 7, 4, '#eeb09a', r() * 180, leve('#9c4f3a')));

  peca.sardinha = () => {
    const uma =
      caminho('M-25 0C-14-11 10-11 19-2L28-9V9L19 2C10 11-14 11-25 0Z', '#a8bcc9') +
      linha('M-18-2Q0-8 17-1', '#3f6478', 3.4) +
      circ(-17, 0, 2, K, '');
    return em(-1, -9, uma, 1, -6) + em(2, 10, uma, 1, 7);
  };

  peca.linguica = () => {
    const uma =
      caminho(
        'M-24 2C-20-14 20-14 25 2C27 11 18 12 15 6C6-3-6-3-15 6C-20 13-27 10-24 2Z',
        '#a8401f',
      ) + linha('M-14-5q10-5 22-2', '#e58a5c', 2.6);
    return em(0, -8, uma) + em(3, 12, uma, 1, 8);
  };

  const cubo = (cor: string, lado: string) =>
    caminho('M-10-6L3-11L13-4L0 2Z', cor) +
    caminho('M-10-6L0 2V13L-10 5Z', lado) +
    caminho('M0 2L13-4V7L0 13Z', lado);
  peca.tofu = () =>
    em(-13, -6, cubo('#fffbe8', '#e8dcae')) +
    em(12, -9, cubo('#fffbe8', '#e8dcae'), 0.9) +
    em(2, 11, cubo('#fffbe8', '#e8dcae'), 1.1);
  peca.queijo = () =>
    caminho('M-22-6L8-20L24-8L-6 7Z', '#fffdf2') +
    caminho('M-22-6L-6 7V19L-22 6Z', '#e9e2c8') +
    caminho('M-6 7L24-8V4L-6 19Z', '#f4eed8') +
    circ(2, -6, 2.4, '#ddd3b0', '') +
    circ(-7, -3, 1.6, '#ddd3b0', '');
  peca.mussarela = () => {
    const f =
      caminho('M-19-14L17-17L20 14L-16 17Z', '#ffdf6e') +
      circ(-5, -4, 3, '#efbe36', '') +
      circ(8, 6, 2.4, '#efbe36', '');
    return em(-4, -3, f, 1, -8) + em(8, 6, f, 0.85, 16);
  };
  peca.ricota = (r: any) =>
    monte(24, '#fffefa', r) +
    espalha(14, 17, r, (x: any, y: any) => circ(x, y, 2.6, '#ece7d8', ''));

  peca.leite = () =>
    circ(0, 0, 25, '#fff') +
    circ(0, 0, 18, '#fdf6e3', leve('#b9ac86')) +
    linha('M-9-7q8-7 17 0', '#e6dbba', 3);
  peca.iogurte = () =>
    circ(0, 0, 28, '#2f7fd1') +
    circ(0, 0, 21, '#fffdf7') +
    linha('M-12 3c0-16 25-15 22 1c-3 12-17 9-14-1c2-6 9-4 8 1', '#d8d0bb', 3);
})();
