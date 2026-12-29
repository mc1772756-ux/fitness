/* Utensílios do preparo, todos vistos de cima. */
(() => {
  const P = window.Pratos;
  const { em, circ, oval, caminho, linha, traco, espalha, monte } = P;
  const { apoiado, comida } = P.mesa;

  /* Chama de gás: só as pontas aparecem, porque o fogo fica embaixo. */
  const fogo = () =>
    Array.from({ length: 24 }, (_, i) => {
      const chama = caminho('M-5 0Q-5-6 0-11Q5-6 5 0Z', '#3fa9ff', '');
      return `<g transform="rotate(${i * 15}) translate(0 -69)">${chama}</g>`;
    }).join('');

  const aro = (fundo: string) =>
    circ(0, 0, 72, '#aeb6c0', '') + circ(0, 0, 65, '#e3e7ec', '') + circ(0, 0, 59, fundo, '');
  const panela = (fundo: string, aceso = true) =>
    (aceso ? fogo() : '') + apoiado(linha('M-92 0h24M68 0h24', '#4b525c', 17) + aro(fundo));

  const frigideira = (fundo: string, aceso = true) =>
    (aceso ? fogo() : '') +
    apoiado(
      linha('M50 50L96 88', '#22262d', 18) +
        circ(0, 0, 70, '#2b3038', '') +
        circ(0, 0, 60, fundo, ''),
    );

  const grelha = () =>
    frigideira('#3a3f47') +
    [-36, -18, 0, 18, 36].map(x => linha(`M${x} -40v80`, '#565d68', 6)).join('');

  const tigela = (fundo = '#f4f1ea') =>
    apoiado(circ(0, 0, 78, '#e9e4da', '') + circ(0, 0, 64, fundo, ''));

  const colher = () =>
    linha('M34 30L96 82', '#8a5a2b', 11) +
    linha('M34 30L96 82', '#d79a55', 7) +
    oval(30, 26, 17, 12, '#d79a55', 40);

  const garfo = () =>
    em(
      58,
      42,
      caminho(
        'M-8-34v18q0 8 5 9v42q3 6 6 0v-42q5-1 5-9v-18h-3v15h-2v-15h-3v15h-2v-15h-3v15h-1v-15Z',
        '#cfd5dd',
        traco('#7d8794', 1),
      ),
      1,
      -48,
    );

  const fouet = () =>
    linha('M40 36L94 84', '#8a5a2b', 11) +
    [8, 15, 22].map(b => oval(24, 20, 27, b, 'none', 42, traco('#8b95a1', 2.6))).join('');

  const tabua = () =>
    apoiado(
      '<rect x="-94" y="-70" width="172" height="140" rx="16" fill="#d9a666"/>' +
        circ(62, -54, 7, '#6b4226', ''),
    ) + linha('M-80-40H50M-82 6H60M-76 46H40', '#c08a4a', 2);

  const faca = () =>
    em(
      72,
      4,
      caminho('M-7-72Q14-40 8 8H-7Z', '#e6ebf0', traco('#7d8794', 1.2)) +
        '<rect x="-8" y="8" width="17" height="52" rx="7" fill="#2b3038"/>',
      1,
      14,
    );

  /* Copo do liquidificador visto de cima, com a hélice e a alça. */
  const liquidificador = (fundo: string) =>
    apoiado(
      linha('M62-22C100-34 100 34 62 22', '#c3cad3', 13) +
        circ(0, 0, 70, '#dfe9ee', '') +
        circ(0, 0, 58, fundo, ''),
    );
  const helice = () => linha('M-22-9L22 9M-9 22L9-22', '#9aa4b0', 7) + circ(0, 0, 8, '#4b525c', '');

  const forno = () =>
    apoiado('<rect x="-100" y="-86" width="200" height="172" rx="14" fill="#2b3038"/>') +
    '<rect x="-86" y="-72" width="172" height="144" rx="8" fill="#16191e"/>' +
    linha('M-76-60H76M-76 60H76', '#ff6a1a', 7) +
    '<rect x="-70" y="-46" width="140" height="92" rx="20" fill="#aeb6c0"/>' +
    '<rect x="-60" y="-37" width="120" height="74" rx="14" fill="#8d96a2"/>';

  /* cesto da air fryer visto de cima, com o puxador e a grade */
  const airfryer = () =>
    apoiado(
      linha('M60 0H96', '#16191e', 26) +
        '<rect x="-84" y="-84" width="168" height="168" rx="40" fill="#2b3038"/>',
    ) +
    '<rect x="-68" y="-68" width="136" height="136" rx="28" fill="#4b525c"/>' +
    linha('M-60-34H60M-64 0H64M-60 34H60', '#8b95a1', 4);

  const peneira = () =>
    apoiado(linha('M58 40L96 72', '#8b95a1', 12) + circ(0, 0, 70, '#c3cad3', '')) +
    circ(0, 0, 60, '#e3e7ec', '') +
    espalha(
      70,
      54,
      () => 0.5,
      (x, y) => circ(x, y, 2, '#8b95a1', ''),
    );

  const cesto = () =>
    circ(0, 0, 54, '#aeb6c0', '') +
    circ(0, 0, 48, '#d5dae0', '') +
    espalha(
      40,
      42,
      () => 0.5,
      (x, y) => circ(x, y, 2.4, '#8b95a1', ''),
    );

  const vapor = () =>
    [-34, -6, 22]
      .map((x, i) => {
        const d = `M${x} ${-34 - i * 5}q-12-14 0-26t0-24`;
        return `<g opacity=".7">${linha(d, '#fff', 6)}</g>`;
      })
      .join('');

  const tampa = (pressao = false) =>
    apoiado(
      circ(0, 0, 66, '#c3cad3', '') +
        circ(0, 0, 54, '#dfe4ea', traco('#8b95a1', 1.5)) +
        (pressao ? linha('M-78 0H78', '#22262d', 14) : '') +
        circ(0, 0, 13, pressao ? '#d9322b' : '#2f343c', ''),
    ) + linha('M-44-22A50 50 0 0 1-10-49', '#fff', 5);

  /* Jarra vista de cima: boca redonda, bico, alça e o líquido saindo. */
  const jarra = (liquido = '#8fd3f5') =>
    linha('M-50-42Q-34-30-26-12', liquido, 9) +
    linha('M-50-42Q-34-30-26-12', '#eef9ff', 3) +
    em(
      -70,
      -60,
      apoiado(
        linha('M-22-8C-42-22-30-40-12-22', '#dfe9ee', 9) +
          caminho('M10 22L30 28L24 6Z', '#eef6f8', '') +
          circ(0, 0, 27, '#eef6f8', ''),
      ) + circ(0, 0, 20, liquido, ''),
    );

  /* Potinhos de tempero: só aparece o que o passo cita. */
  const po = (cor: string, grao: string) => (r: Sorteio) =>
    monte(14, cor, r, '') + espalha(40, 13, r, (x, y) => circ(x, y, 0.8, grao, ''));
  const dente = caminho('M-6 6C-12-4-2-10 4-14C6-6 12 2 4 9C0 12-4 10-6 6Z', '#fbf3df');
  const liquido = (cor: string) => () => circ(0, 0, 14, cor, '');
  const limao = () =>
    circ(0, 0, 14, '#8cc43a', '') +
    circ(0, 0, 10, '#eaf7b0', '') +
    linha('M-9 0H9M0-9V9M-6-6L6 6M-6 6L6-6', '#8cc43a', 1.5);
  const TEMPEROS: [RegExp, PecaPrato][] = [
    [/\bsal\b/, po('#ffffff', '#c3bdb0')],
    [/alho/, () => comida(em(-5, -2, dente, 1, -20) + em(7, 3, dente, 0.9, 30))],
    [/óleo|azeite/, liquido('#e8b62c')],
    [/colorau/, po('#c8371c', '#8f1f0c')],
    [/açafrão/, po('#f0a800', '#b87800')],
    [/orégano|ervas|tempero verde/, po('#6f8f3a', '#3f5a1a')],
    [/extrato|molho de tomate/, liquido('#b3261a')],
    [/limão/, limao],
    [/canela/, po('#a8602a', '#6e3a14')],
    [/pimenta/, po('#4a4038', '#1f1a16')],
    [/vinagre/, liquido('#d9c27a')],
  ];
  const CANTOS = [
    [-78, -66],
    [78, -66],
    [-78, 66],
    [78, 66],
  ];
  /* de = primeiro canto livre (a jarra ocupa o canto 0) */
  const temperos = (texto: string, r: Sorteio, de = 0) =>
    TEMPEROS.filter(([re]) => re.test(texto))
      .slice(0, 4)
      .map(([, fazer], i) => {
        const pote = circ(0, 0, 22, '#f4f1ea', '') + circ(0, 0, 17, '#ded7c9', '');
        const [x, y] = CANTOS[(i + de) % 4];
        return em(x, y, apoiado(pote) + fazer(r));
      })
      .join('');

  P.util = {
    panela,
    frigideira,
    grelha,
    tigela,
    colher,
    garfo,
    fouet,
    tabua,
    faca,
    liquidificador,
    helice,
    forno,
    airfryer,
    peneira,
    vapor,
    cesto,
    tampa,
    jarra,
    temperos,
  };
})();
