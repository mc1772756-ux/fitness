/* Preparo ilustrado: um desenho para cada passo da receita, no estilo "Mesa de verdade".
   Tudo visto de cima. Este arquivo só precisa ser baixado quando a receita é aberta.
   Uso: Pratos.passos('Doure o frango. Sirva com arroz.', 'coxa arroz', 'Frango ensopado')
   devolve [{ texto, svg }]. */
(() => {
  const P = window.Pratos;
  const { peca, em, circ, oval, caminho, linha, traco, espalha, monte, sorteio } = P;
  const { madeira, apoiado, comida } = P.mesa;

  const VERBOS = 'doure|refogue|junte|cozinhe|sirva|tempere|tampe';
  const LEGUMES = 'batata cenoura cebola abobrinha chuchu abobora vagem tomate'.split(' ');
  const NOMES = {
    frango: ['coxa', 'frango'],
    cebola: ['cebola'],
    batata: ['batata'],
    cenoura: ['cenoura'],
  };

  /* Uma frase por passo; receita escrita numa frase só é quebrada nas vírgulas e verbos. */
  const separar = (preparo) => {
    let frases = preparo.split(/[.;]\s*/).filter(Boolean);
    if (frases.length < 2) {
      frases = preparo.split(new RegExp(`[.;]|,\\s*|\\s+e\\s+(?=(?:${VERBOS})\\b)`, 'i'));
    }
    return frases
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => t[0].toUpperCase() + t.slice(1));
  };

  /* Ingredientes que o passo põe na panela. */
  const citados = (t, ing) => {
    const achados = Object.entries(NOMES)
      .filter(([palavra]) => t.includes(palavra))
      .flatMap(([, chaves]) => chaves.filter((k) => ing.includes(k)));
    if (t.includes('legumes')) achados.push(...ing.filter((k) => LEGUMES.includes(k)));
    return achados;
  };

  /* Chama de gás: só as pontas aparecem, porque o fogo fica embaixo da panela. */
  const fogo = () =>
    Array.from({ length: 24 }, (_, i) => {
      const chama = caminho('M-5 0Q-5-6 0-11Q5-6 5 0Z', '#3fa9ff', '');
      return `<g transform="rotate(${i * 15}) translate(0 -69)">${chama}</g>`;
    }).join('');

  const panela = (fundo, aceso = true) =>
    (aceso ? fogo() : '') +
    apoiado(
      linha('M-92 0h24M68 0h24', '#4b525c', 17) +
        circ(0, 0, 72, '#aeb6c0', '') +
        circ(0, 0, 65, '#e3e7ec', '') +
        circ(0, 0, 59, fundo, ''),
    );

  /* Óleo já tingido pelo colorau: é daí que vem a cor do caldo. */
  const oleo = (r) => `<g opacity=".85">${monte(36, '#d9701c', r, '')}</g>`;

  const colher = () =>
    linha('M34 30L96 82', '#8a5a2b', 11) +
    linha('M34 30L96 82', '#d79a55', 7) +
    oval(30, 26, 17, 12, '#d79a55', 40);

  const potinho = (x, y, dentro) =>
    em(x, y, apoiado(circ(0, 0, 22, '#f4f1ea', '') + circ(0, 0, 17, '#ded7c9', '')) + dentro);
  const dente = caminho('M-6 6C-12-4-2-10 4-14C6-6 12 2 4 9C0 12-4 10-6 6Z', '#fbf3df');
  const sal = (r) =>
    circ(0, 0, 14, '#fff', '') + espalha(60, 14, r, (x, y) => circ(x, y, 0.7, '#c3bdb0', ''));
  const colorau = (r) =>
    monte(14, '#c8371c', r, '') + espalha(30, 12, r, (x, y) => circ(x, y, 0.8, '#8f1f0c', ''));
  const temperos = (r) =>
    potinho(-78, -66, sal(r)) +
    potinho(78, -66, comida(em(-5, -2, dente, 1, -20) + em(7, 3, dente, 0.9, 30))) +
    potinho(-78, 66, circ(0, 0, 14, '#e8b62c', '')) +
    potinho(78, 66, colorau(r));

  /* Jarra vista de cima: boca redonda, bico, alça e a água saindo. */
  const jarra = () =>
    linha('M-50-42Q-34-30-26-12', '#8fd3f5', 9) +
    linha('M-50-42Q-34-30-26-12', '#e4f6ff', 3) +
    em(
      -70,
      -60,
      apoiado(
        linha('M-22-8C-42-22-30-40-12-22', '#dfe9ee', 9) +
          caminho('M10 22L30 28L24 6Z', '#eef6f8', '') +
          circ(0, 0, 27, '#eef6f8', ''),
      ) + circ(0, 0, 20, '#8fd3f5', ''),
    );

  const vapor = () =>
    [-34, -6, 22]
      .map((x, i) => {
        const d = `M${x} ${-34 - i * 5}q-12-14 0-26t0-24`;
        return `<g opacity=".7">${linha(d, '#fff', 6)}</g>`;
      })
      .join('');

  const tampa = () =>
    apoiado(
      circ(0, 0, 66, '#c3cad3', '') +
        circ(0, 0, 54, '#dfe4ea', traco('#8b95a1', 1.5)) +
        circ(0, 0, 13, '#2f343c', ''),
    ) + linha('M-44-22A50 50 0 0 1-10-49', '#fff', 5);

  const moldura = (corpo) =>
    '<svg class="passo" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
    `${madeira}${corpo}</svg>`;

  const { pedacos, caldo, veu } = P.panelada;
  const refogado = (itens, r) => panela('#3b332c') + oleo(r) + comida(pedacos(itens, r));

  const CENAS = {
    tempere: (itens, r) => refogado(itens, r) + temperos(r),
    refogue: (itens, r) => refogado(itens, r) + comida(colher()),
    /* A água quase cobre os legumes e já pega a cor do refogado. */
    agua: (itens, r) =>
      panela('#4a3f35') +
      caldo('#e3a050', 55) +
      comida(pedacos(itens, r)) +
      veu('#e3a050', 0.42) +
      jarra(),
    cozinhe: (itens, r) =>
      panela('#d98a2b') +
      P.cozido(itens, r) +
      `<g transform="translate(42 24) scale(.86)">${tampa()}</g>` +
      vapor(),
    finalize: (itens, r) => panela('#d98a2b', false) + P.cozido(itens, r, true),
  };

  const escolher = (t) => {
    if (/água/.test(t)) return 'agua';
    if (/cozinhe/.test(t)) return 'cozinhe';
    if (/finalize|cheiro-verde/.test(t)) return 'finalize';
    if (/tempere/.test(t)) return 'tempere';
    return 'refogue';
  };

  P.passos = (preparo, ingredientes, nome) => {
    const ing = ingredientes.split(' ');
    const r = sorteio(nome);
    const dentro = [];
    return separar(preparo).map((texto) => {
      const t = texto.toLowerCase();
      if (/^sirva/.test(t)) return { texto, svg: P.svg(nome, ingredientes) };
      dentro.push(...citados(t, ing).filter((k) => !dentro.includes(k)));
      return { texto, svg: moldura(CENAS[escolher(t)](dentro.slice(0, 5), r)) };
    });
  };
})();
