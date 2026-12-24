/* Preparo ilustrado: um desenho para cada passo da receita, no estilo "Mesa de verdade".
   Uso: Pratos.passos('doure o frango, junte água e cozinhe', 'coxa batata')
   devolve [{ texto, svg }]. Este arquivo só precisa ser baixado quando a receita é aberta. */
(() => {
  const P = window.Pratos;
  const { peca, em, circ, caminho, linha, traco, sorteio } = P;
  const { madeira, apoiado, comida } = P.mesa;

  const VERBOS = 'doure|refogue|junte|cozinhe|sirva|tempere|tampe|mexa';
  const LEGUMES = 'batata cenoura cebola abobrinha chuchu abobora vagem tomate'.split(' ');
  const NOMES = { frango: ['coxa', 'frango'], batata: ['batata'], cenoura: ['cenoura'] };

  const separar = (preparo) =>
    preparo
      .split(new RegExp(`[.;]|,\\s*|\\s+e\\s+(?=(?:${VERBOS})\\b)`, 'i'))
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => t[0].toUpperCase() + t.slice(1));

  /* Ingredientes que o passo põe na panela. */
  const citados = (texto, ing) => {
    const t = texto.toLowerCase();
    const achados = Object.entries(NOMES)
      .filter(([palavra]) => t.includes(palavra))
      .flatMap(([, chaves]) => chaves.filter((k) => ing.includes(k)));
    if (t.includes('legumes')) achados.push(...ing.filter((k) => LEGUMES.includes(k)));
    return achados;
  };

  const roda = (x, y, r, cor, extra = '') => circ(x, y, r, cor, extra);
  const cabo = (d, cor, w) => linha(d, cor, w);

  const fogo = () =>
    Array.from({ length: 14 }, (_, i) => {
      const chama = caminho('M-7 0Q-8-12 0-22Q8-12 7 0Z', '#ff7a1a', '');
      const miolo = caminho('M-3 0Q-4-7 0-13Q4-7 3 0Z', '#ffd23f', '');
      const giro = (i * 360) / 14;
      return `<g transform="rotate(${giro}) translate(0 -70)">${chama}${miolo}</g>`;
    }).join('');

  const panela = (dentro) =>
    apoiado(
      cabo('M-92 0h24M68 0h24', '#4b525c', 17) +
        roda(0, 0, 72, '#aeb6c0') +
        roda(0, 0, 65, '#e3e7ec') +
        roda(0, 0, 59, dentro),
    );

  /* Alimentos em roda dentro da panela. */
  const conteudo = (lista, r) => {
    const n = lista.length;
    return lista
      .map((k, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const d = n > 1 ? 30 : 0;
        const escala = n > 2 ? 0.82 : 1.15;
        return em(Math.cos(a) * d, Math.sin(a) * d, peca[k](r), escala);
      })
      .join('');
  };

  const colher = () =>
    cabo('M34 30L96 82', '#8a5a2b', 11) +
    cabo('M34 30L96 82', '#d79a55', 7) +
    P.oval(30, 26, 17, 12, '#d79a55', 40);

  const jarra = () =>
    cabo('M-52-52Q-24-46-18-14', '#6cc6f0', 11) +
    cabo('M-52-52Q-24-46-18-14', '#d5f1ff', 4) +
    em(
      -72,
      -66,
      caminho('M-22-20h38l8-8v10l-8 10-4 30h-30Z', '#eef6f8') +
        caminho('M-18-4h30l-3 22h-24Z', '#6cc6f0', ''),
      1,
      24,
    );

  const vapor = () =>
    [-30, 4, 36]
      .map((x, i) => {
        const d = `M${x} ${-28 - i * 4}q-14-16 0-30t0-30`;
        return `<g opacity=".85">${linha(d, '#fff', 8)}</g>`;
      })
      .join('');

  const tampa = () =>
    apoiado(
      roda(0, 0, 66, '#c3cad3') +
        roda(0, 0, 54, '#dfe4ea', traco('#8b95a1', 1.5)) +
        roda(0, 0, 13, '#2f343c'),
    ) + linha('M-44-22A50 50 0 0 1-10-49', '#fff', 5);

  const moldura = (corpo) =>
    '<svg class="passo" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
    `${madeira}${corpo}</svg>`;

  const CENAS = {
    doure: (itens, r) => fogo() + panela('#3b332c') + comida(conteudo(itens, r)) + comida(colher()),
    junte: (itens, r) => fogo() + panela('#e9a93a') + comida(conteudo(itens, r)) + jarra(),
    cozinhe: (itens, r) =>
      fogo() +
      panela('#d9822b') +
      comida(conteudo(itens, r)) +
      `<g transform="translate(46 34) scale(.82)">${tampa()}</g>` +
      vapor(),
  };

  P.passos = (preparo, ingredientes) => {
    const ing = ingredientes.split(' ');
    const r = sorteio(preparo);
    const naPanela = [];
    return separar(preparo).map((texto) => {
      naPanela.push(...citados(texto, ing).filter((k) => !naPanela.includes(k)));
      const verbo = texto.split(' ')[0].toLowerCase();
      const cena = CENAS[verbo] || CENAS.junte;
      return { texto, svg: moldura(cena(naPanela.slice(0, 5), r)) };
    });
  };
})();
