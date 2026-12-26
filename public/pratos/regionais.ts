/* Ingredientes dos cardápios regionais. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, oval, circ, caminho, linha, em, traco } = P;
  const leve = (cor: string) => traco(cor, 1.2);

  const cubos = (cor: string, sombra: string) => () => {
    const um =
      caminho('M-10-8h16l4 6v13h-16l-4-5Z', cor) +
      caminho('M-10-8l4 6h16M-6-2v13', 'none', leve(sombra));
    return em(-13, -6, um, 1, -12) + em(12, -8, um, 0.95, 16) + em(0, 11, um, 1.05, 4);
  };
  peca.cara = cubos('#fbf6e6', '#c9bd93');

  peca.acai = () =>
    circ(0, 0, 28, '#4a1259') +
    linha('M-17 4c3-17 30-18 27-1c-3 13-19 10-16-1c2-6 9-5 9 0', '#8a3a9c', 4) +
    circ(-10, -12, 3, '#c98ad6', '');
  peca.cupuacu = (r: any) =>
    monte(24, '#fff3c9', r) +
    espalha(6, 14, r, (x: any, y: any) => oval(x, y, 6, 4, '#f0d98a', r() * 180, leve('#b59a45')));

  peca.pintado = (r: any) =>
    caminho('M-30-6C-14-22 18-20 32-4C24 16-14 22-30 8Z', '#f3e2c4') +
    linha('M-24-9Q2-21 27-7', '#7d8a93', 5) +
    espalha(10, 18, r, (x: any, y: number) => circ(x, y - 3, 1.8, '#4a555c', ''));
  peca.musculo = (r: any) =>
    monte(27, '#8e3f22', r) +
    linha('M-17-6q9 8 18 0t17 2', '#f0c9a0', 3) +
    linha('M-14 9q8-6 15 0t14-2', '#f0c9a0', 2.4);

  peca.tucupi = (r: any) =>
    monte(29, '#ffd000', r) +
    espalha(5, 17, r, (x: any, y: any) => oval(x, y, 9, 5, '#2f8f3e', r() * 180, leve('#14521f')));

  const gomo = () =>
    oval(0, 0, 16, 8.5, '#6faa2c') +
    circ(-6, -1, 1, '#d8f08a', '') +
    circ(0, 2, 1, '#d8f08a', '') +
    circ(6, -2, 1, '#d8f08a', '');
  peca.maxixe = () => em(-12, -7, gomo(), 1, -25) + em(13, -4, gomo(), 1, 30) + em(0, 12, gomo());

  const estrela =
    caminho('M0-13L12-4L8 11H-8L-12-4Z', '#4f9e2f') +
    circ(0, 1, 6, '#dcefb0', '') +
    circ(0, -2, 1.5, '#fff', leve('#7fae4a')) +
    circ(-3, 3, 1.5, '#fff', leve('#7fae4a')) +
    circ(3, 3, 1.5, '#fff', leve('#7fae4a'));
  peca.quiabo = () =>
    em(-13, -6, estrela) + em(12, -8, estrela, 0.9, 30) + em(2, 12, estrela, 1, 12);

  peca.caju = () =>
    caminho('M-13-9C-4-18 14-17 14-6C17 14 9 25 0 25C-10 25-18 8-13-9Z', '#ff6a1a') +
    caminho('M-10-12C-18-24-2-32 6-24C12-18 4-14 1-18C-2-22-6-18-1-13Z', '#8a6436') +
    linha('M-7-3q-2 10 2 17', '#ffc08a', 3);

  const meia =
    circ(0, 0, 15, '#8cc43a') +
    circ(0, 0, 11, '#ff6f7d', '') +
    espalha(
      9,
      7,
      () => 0.5,
      (x: any, y: any) => circ(x, y, 1.2, '#ffe0a0', ''),
    );
  peca.goiaba = () => em(-12, -4, meia) + em(13, 7, meia, 1.05);

  const fruto =
    circ(0, 0, 14, '#6f9a2e') + circ(0, 0, 10, '#ffb000', '') + circ(0, 0, 4, '#e07a00', '');
  peca.pequi = () => em(-13, -7, fruto) + em(13, -3, fruto, 0.95) + em(-1, 12, fruto);

  peca.polenta = (r: any) =>
    monte(30, '#ffcf33', r) + linha('M-17 2q9-13 19-3t15-5M-9 13q10-6 20 0', '#d29500', 2.6);

  const semente =
    caminho('M-15 0C-8-12 10-9 17-1C10 9-8 12-15 0Z', '#a8481f') +
    linha('M-8-2q9-4 18 1', '#e9a06a', 2);
  peca.pinhao = (r: any) => espalha(7, 20, r, (x: any, y: any) => em(x, y, semente, 1, r() * 180));
})();
