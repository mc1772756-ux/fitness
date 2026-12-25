/* Uma cena para cada tipo de passo. `s` é o estado da receita até ali. */
(() => {
  const P = window.Pratos;
  const { em, monte, peca, espalha, oval } = P;
  const { apoiado, comida, centro, louca } = P.mesa;
  const u = P.util;
  const { pedacos, caldo, veu } = P.panelada;

  /* A cor do caldo só muda quando um ingrediente explica. */
  const corCaldo = s => (s.vermelho ? '#d9832c' : '#e8c46a');
  const oleo = (s, r) =>
    s.oleo ? `<g opacity=".85">${monte(36, s.vermelho ? '#d9701c' : '#e8b62c', r, '')}</g>` : '';
  const itens = (s, r) => comida(pedacos(s.dentro, r, s.escala));
  const cheiro = (s, r) =>
    s.cheiro ? espalha(22, 44, r, (x, y) => oval(x, y, 3.2, 1.6, '#2f8f36', r() * 180, '')) : '';
  const fogao = (s, r, base) => base(s) + oleo(s, r) + itens(s, r) + cheiro(s, r);
  const molhado = (s, r, forca) =>
    caldo(corCaldo(s), 57) + itens(s, r) + veu(corCaldo(s), forca) + cheiro(s, r);

  const CENAS = {
    doure: (s, r) => fogao(s, r, () => u.panela('#3b332c')),
    refogue: (s, r) => fogao(s, r, () => u.panela('#3b332c')) + comida(u.colher()),
    frigideira: (s, r) => fogao(s, r, () => u.frigideira('#3a3f47')) + comida(u.colher()),
    grelhe: (s, r) => u.grelha() + itens(s, r),
    tempere: (s, r) => u.tabua() + itens(s, r),
    agua: (s, r) => u.panela('#4a3f35') + molhado(s, r, 0.42) + u.jarra(),
    cozinhe: (s, r) => u.panela(corCaldo(s)) + molhado(s, r, 0.28) + u.vapor(),
    /* Cuscuzeira: o cesto furado fica acima da água. */
    vapor: (s, r) => u.panela('#c3cad3') + u.cesto() + itens(s, r) + u.vapor(),
    tampada: (s, r) =>
      u.panela(corCaldo(s)) + `<g transform="translate(14 8)">${u.tampa()}</g>` + u.vapor(),
    semitampada: (s, r) =>
      u.panela(corCaldo(s)) +
      molhado(s, r, 0.28) +
      `<g transform="translate(42 24) scale(.86)">${u.tampa()}</g>` +
      u.vapor(),
    pressao: (s, r) =>
      u.panela(corCaldo(s)) +
      molhado(s, r, 0.28) +
      `<g transform="translate(42 24) scale(.86)">${u.tampa(true)}</g>`,
    finalize: (s, r) => u.panela(corCaldo(s), false) + molhado(s, r, 0.28),
    /* De molho na tigela, sem fogo. */
    hidrate: (s, r) => u.tigela('#cfe9f7') + itens(s, r) + u.jarra(),
    misture: (s, r) => u.tigela() + itens(s, r) + comida(u.colher()),
    amasse: (s, r) => u.tigela() + itens(s, r) + comida(u.garfo()),
    bata: (s, r) => u.tigela('#fff3cf') + itens(s, r) + u.fouet(),
    liquidificador: (s, r) => u.liquidificador('#fbefc4') + itens(s, r) + u.helice(),
    fatie: (s, r) => u.tabua() + itens(s, r) + u.faca(),
    asse: (s, r) => u.forno() + `<g transform="scale(.8)">${itens(s, r)}</g>`,
    lave: (s, r) => u.peneira() + itens(s, r),
    monte: (s, r) => louca(84) + centro() + itens(s, r),
    forma: (s, r) =>
      apoiado('<rect x="-94" y="-70" width="188" height="140" rx="26" fill="#aeb6c0"/>') +
      '<rect x="-82" y="-58" width="164" height="116" rx="18" fill="#8d96a2"/>' +
      itens(s, r),
    /* sanduíche aberto: o pão embaixo e o recheio em cima */
    pao: (s, r) => {
      const pao = s.dentro.find(k => k === 'pao' || k === 'paof');
      const base = pao === 'pao' ? em(0, 0, peca.fatia(r), 1.7) : em(0, 4, peca.paof(r), 2.3);
      const resto = s.dentro.filter(k => k !== pao);
      const cima = resto.map((k, i) => {
        const x = (i - (resto.length - 1) / 2) * 36;
        return em(x, 8 + (i % 2) * 14, peca[k](r), resto.length > 2 ? 0.8 : 1.05);
      });
      return louca(84) + comida(base + cima.join(''));
    },
    /* aviso de segurança: triângulo de atenção ao lado do ingrediente */
    aviso: (s, r) =>
      louca(84) +
      centro() +
      comida(em(-24, 10, peca[s.dentro[0]](r), 1.5)) +
      '<path d="M38-44L72 18H4Z" fill="#ffcc19" stroke="#3a2a1a" stroke-width="3"/>' +
      '<path d="M38-22v18M38 6v2" stroke="#3a2a1a" stroke-width="6" stroke-linecap="round"/>',
    geladeira: (s, r) =>
      apoiado('<rect x="-92" y="-78" width="184" height="156" rx="18" fill="#dcecf5"/>') +
      louca(62) +
      `<g transform="scale(.75)">${itens(s, r)}</g>`,
  };

  P.cenas = CENAS;
  P.pecaDe = peca;
})();
