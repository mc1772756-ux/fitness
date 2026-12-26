/* Grãos e massas. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, oval, circ, linha, traco } = P;
  const leve = (cor: string) => traco(cor, 1);

  const arroz = (fundo: string, grao: string, borda: string) => (r: any) =>
    monte(30, fundo, r) +
    espalha(34, 24, r, (x: any, y: any) => oval(x, y, 4.6, 2, grao, r() * 180, leve(borda)));
  peca.arroz = arroz('#fffaf0', '#fff', '#c9bb94');
  peca.integral = arroz('#d9b978', '#ecd29a', '#9d7c3f');

  const feijao = (caldo: string, grao: string, brilho: string) => (r: any) =>
    monte(31, caldo, r) +
    espalha(17, 24, r, (x: any, y: any) => {
      const g = r() * 180;
      return oval(x, y, 6.2, 4.2, grao, g, leve(brilho));
    });
  peca.feijao = feijao('#7a2e1a', '#9c4328', '#3f150b');
  peca.preto = feijao('#2c1a18', '#1c1214', '#8a6a66');
  peca.fradinho = (r: any) =>
    feijao('#c9975a', '#f0dcae', '#8a6a3a')(r) +
    espalha(9, 20, r, (x: any, y: any) => circ(x, y, 1.4, P.K, ''));

  peca.lentilha = (r: any) =>
    monte(30, '#8b5a22', r) +
    espalha(30, 24, r, (x: any, y: any) => circ(x, y, 3.3, '#b3822f', leve('#5c3a12')));
  peca.grao = (r: any) =>
    monte(29, '#c98a32', r) +
    espalha(16, 23, r, (x: any, y: any) => circ(x, y, 5.4, '#f0c062', leve('#8d5d17')));

  peca.macarrao = (r: any) => {
    let s = monte(31, '#f2b632', r);
    for (let i = 0; i < 11; i++) {
      const y = -20 + i * 4 + r() * 3;
      const d = `M${-23 + r() * 6} ${y}q11 ${-13 + r() * 26} 23 0t${20 - r() * 6} ${r() * 6 - 3}`;
      s += linha(d, '#b9760f', 4.6) + linha(d, '#ffd45c', 2.6);
    }
    return s;
  };

  peca.cuscuz = (r: any) =>
    monte(31, '#ffc61a', r) +
    espalha(46, 25, r, (x: any, y: any, i: number) =>
      circ(x, y, 1.9, i % 3 ? '#ffe27a' : '#e59a00', ''),
    );

  peca.aveia = (r: any) =>
    espalha(20, 21, r, (x: any, y: any) =>
      oval(x, y, 5.6, 3.8, '#eecb8b', r() * 180, leve('#8a6229')),
    );

  peca.milho = (r: any) =>
    espalha(19, 22, r, (x: any, y: any) =>
      oval(x, y, 4.6, 5.2, '#ffcf1f', r() * 60, leve('#a86f00')),
    );
  peca.ervilha = (r: any) =>
    espalha(19, 22, r, (x: any, y: any) => circ(x, y, 4.6, '#62b32e', leve('#2e6410')));
})();
