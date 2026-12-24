/* Monta o desenho de uma refeição a partir do nome e dos ingredientes.
   Uso: Pratos.svg('Arroz, feijão e coxa de frango', 'arroz feijao coxa salada') */
(() => {
  const P = window.Pratos;
  const { peca, em, circ, oval, caminho, linha, traco, espalha, monte, sorteio, K } = P;
  const FUNDOS = ['#ff4a1c', '#1557ff', '#00875a', '#ffb400', '#7b2ff7', '#e6195e'];
  /* Ordem no prato: primeiro a base, depois a proteína e por fim o resto. */
  const BASES = 'arroz integral macarrao cuscuz feijao preto fradinho lentilha grao'.split(' ');
  const CARNES =
    'frango coxa desfiado carne moida porco peixe atum sardinha linguica omelete pintado musculo'.split(
      ' ',
    );

  const semAcento = (t) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  /* O nome diz o preparo: desfiado, mexido, em rodelas etc. */
  const ajustar = (nome, lista) => {
    let f = lista.filter((k) => k !== 'azeite');
    const troca = (de, para) => (f = f.map((k) => (k === de ? para : k)));
    if (/desfiad|strogonoff|escondidinho/.test(nome)) troca('frango', 'desfiado');
    if (/omelete/.test(nome)) troca('ovo', 'omelete');
    if (/mexid/.test(nome) && !/tofu mexido/.test(nome)) troca('ovo', 'mexido');
    if (/frito/.test(nome)) troca('ovo', 'ovof');
    if (/pure de abobora/.test(nome)) troca('abobora', 'pure');
    if (/palitos/.test(nome)) troca('cenoura', 'palitos');
    if (/pasta de grao/.test(nome)) troca('grao', 'pasta');
    if (/banana (amassada|com)|com banana|e banana$/.test(nome) && !/uma banana/.test(nome))
      troca('banana', 'rodelas');
    if (/cafe com leite/.test(nome)) troca('leite', 'pingado');
    else if (/cafe/.test(nome)) f.push('cafe');
    if (/pipoca/.test(nome)) f.unshift('pipoca');
    if (/milho cozido/.test(nome)) f.unshift('espiga');
    if (/espinafre/.test(nome)) f.push('couve');
    if (/cebolad/.test(nome) && !f.includes('cebola')) f.push('cebola');
    if (/legumes/.test(nome) && !f.some((k) => /cenoura|abobora|abobrinha|brocolis|vagem/.test(k)))
      f.push('cenoura', 'vagem');
    return f;
  };

  const formato = (nome) => {
    if (/vitamina/.test(nome)) return 'copo';
    if (/sopa|caldo/.test(nome)) return 'sopa';
    if (/mingau|^acai|^iogurte|cuscuz com leite|banana amassada/.test(nome)) return 'tigela';
    if (/^(pao|misto|sanduiche)|pao frances com/.test(nome)) return 'pao';
    if (/tapioca|crepioca|panqueca/.test(nome)) return 'dobrado';
    if (/escondidinho/.test(nome)) return 'forno';
    return 'prato';
  };

  const peso = (k) => (BASES.includes(k) ? 0 : CARNES.includes(k) ? 1 : 2);

  /* Lugares no prato conforme a quantidade: [x, y, escala]. */
  const LUGARES = {
    1: [[0, 0, 1.75]],
    2: [
      [-30, -6, 1.25],
      [31, 10, 1.2],
    ],
    3: [
      [-31, -22, 1.08],
      [33, -16, 1.08],
      [2, 34, 1.12],
    ],
    4: [
      [-32, -30, 0.98],
      [32, -30, 0.98],
      [-30, 32, 0.98],
      [33, 31, 0.98],
    ],
    5: [
      [-36, -27, 0.88],
      [16, -42, 0.85],
      [43, 10, 0.85],
      [8, 42, 0.88],
      [-39, 25, 0.85],
    ],
  };
  const porcoes = (lista, r, escala = 1) => {
    const lugares = LUGARES[Math.min(lista.length, 5)] || [];
    return lista
      .slice(0, 5)
      .map((k, i) => [lugares[i], (peca[k] || peca.salada)(r)])
      .map(([[x, y, s], d]) => em(x * escala * 1.06, y * escala * 1.06, d, s * escala * 1.2))
      .join('');
  };

  const sombra = (d) => `<g fill="${K}" opacity=".28" transform="translate(7 8)">${d}</g>`;
  const disco = (raio) => sombra(`<circle r="${raio}"/>`) + circ(0, 0, raio, '#fff', traco(K, 3.4));
  const talher = (x, d) => em(x, 0, caminho(d, '#fff', traco(K, 2.6)), 1, 0);
  const GARFO =
    'M-6-46v24q0 8 4 9v55q2 5 4 0v-55q4-1 4-9v-24h-2v20h-2v-20h-2v20h-2v-20h-2v20h-2v-20Z';

  const prato = (f, r) => disco(84) + circ(0, 0, 68, 'none', traco(K, 1.6)) + porcoes(f, r);

  const tigela = (f, r, caldo) =>
    disco(82) +
    circ(0, 0, 68, caldo, traco(K, 3)) +
    porcoes(f, r, 0.9) +
    linha('M-52-30A60 60 0 0 1-12-59', '#fff', 4);

  const sopa = (f, r, nome) => {
    const caldo = /feijao/.test(nome)
      ? '#8a3a20'
      : /abobora|cenoura|legumes/.test(nome)
        ? '#f08a1d'
        : /lentilha/.test(nome)
          ? '#9a6a26'
          : '#e9a93a';
    const pedacos = f.filter((k) => !(k === 'abobora' && /creme|caldo de abobora/.test(nome)));
    return tigela(pedacos, r, caldo);
  };

  const copo = (f) => {
    const cor = f.includes('mamao')
      ? '#ff9a4a'
      : /morango|goiaba/.test(f.join())
        ? '#ff7d97'
        : '#ffe08a';
    return (
      sombra('<path d="M-44-62h88l-12 138h-64Z"/>') +
      caminho('M-44-62h88l-12 138h-64Z', '#fff', traco(K, 3.4)) +
      caminho('M-39-40h78l-9 108h-60Z', cor, traco(K, 2.4)) +
      oval(0, -40, 39, 9, '#fff4cf') +
      linha('M12-40L34-86', K, 11) +
      linha('M12-40L34-86', '#e6195e', 6) +
      em(
        -44,
        -54,
        peca[['mamao', 'goiaba'].find((k) => f.includes(k)) || 'rodelas'](sorteio(cor)),
        0.62,
      ) +
      linha('M-27-22l5 72', '#fff', 6)
    );
  };

  const pao = (f, r) => {
    const tipo = f.includes('pao') ? 'pao' : 'paof';
    const resto = f.filter((k) => k !== tipo);
    const fora = resto.filter((k) => ['cafe', 'pingado', 'leite', 'banana', 'maca'].includes(k));
    const dentro = resto.filter((k) => !fora.includes(k));
    const cima = dentro.map((k, i) => {
      const meio = (i - (dentro.length - 1) / 2) * 34;
      return em(meio - 8, 12 + (i % 2) * 10, peca[k](r), dentro.length > 1 ? 1.05 : 1.3);
    });
    const lado = fora.map((k, i) => em(fora.length > 1 ? -46 + i * 92 : 44, -46, peca[k](r), 0.9));
    const base = tipo === 'pao' ? em(-8, 2, peca.fatia(r), 1.35) : em(-4, 4, peca.paof(r), 1.95);
    return disco(84) + base + cima.join('') + lado.join('');
  };

  const dobrado = (nome, f, r) => {
    const massa =
      /tapioca(?!.*crepioca)/.test(nome) && !/crepioca/.test(nome) ? 'tapioca' : 'disco';
    const recheio = f.filter(
      (k) =>
        !(massa === 'tapioca' ? ['tapioca'] : ['aveia', 'leite']).includes(k) &&
        !(/crepioca/.test(nome) && (k === 'tapioca' || k === 'ovo')) &&
        !(/panqueca de banana/.test(nome) && k === 'ovo'),
    );
    const base =
      massa === 'tapioca' ? em(0, -18, peca.tapioca(r), 1.75) : em(-6, -10, peca.disco(r), 1.9);
    const passo = recheio.length > 2 ? 40 : 48;
    const itens = recheio.slice(0, 4).map((k, i) => {
      const x = (i - (Math.min(recheio.length, 4) - 1) / 2) * passo;
      return em(x, 30 + (i % 2) * 12, peca[k](r), 1.05);
    });
    return disco(84) + base + itens.join('');
  };

  const forno = (f, r) =>
    sombra('<rect x="-86" y="-64" width="172" height="128" rx="34"/>') +
    `<rect x="-86" y="-64" width="172" height="128" rx="34" fill="#c2410c" ${traco(K, 3.4)}/>` +
    `<rect x="-72" y="-50" width="144" height="100" rx="24" fill="#ffc94a" ${traco(K, 2.6)}/>` +
    espalha(20, 56, r, (x, y) => oval(x, y, 9, 5, '#e58c12', r() * 180, '')) +
    em(36, 16, peca.desfiado(r), 0.8) +
    em(-34, -12, peca.tomate(r), 0.7);

  const DESENHO = {
    prato: (f, r) => prato(f, r),
    tigela: (f, r, nome) =>
      tigela(
        f.filter((k) => !['iogurte', 'leite'].includes(k)),
        r,
        /mingau|banana amassada/.test(nome) ? '#f3ddab' : '#fffdf5',
      ),
    sopa: (f, r, nome) => sopa(f, r, nome),
    copo: (f) => copo(f),
    pao: (f, r) => pao(f, r),
    dobrado: (f, r, nome) => dobrado(nome, f, r),
    forno: (f, r) => forno(f, r),
  };

  const feitos = new Map();
  P.svg = (titulo, ingredientes) => {
    const chave = `${titulo}|${ingredientes}`;
    if (feitos.has(chave)) return feitos.get(chave);
    const nome = semAcento(titulo);
    const r = sorteio(nome);
    const fundo = FUNDOS[Math.floor(r() * FUNDOS.length)];
    const f = ajustar(nome, ingredientes.split(' ').filter(Boolean)).sort(
      (a, b) => peso(a) - peso(b),
    );
    const s =
      '<svg class="prato" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
      `<path d="M-110-100h220v200h-220Z" fill="${fundo}"/>` +
      caminho('M30-100h46L-20 100h-46Z', '#fff', 'opacity=".14"') +
      DESENHO[formato(nome)](f, r, nome) +
      '</svg>';
    feitos.set(chave, s);
    return s;
  };
  P.montar = { ajustar, formato };
})();
