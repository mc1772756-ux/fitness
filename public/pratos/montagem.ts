/* Monta o desenho de uma refeição a partir do nome e dos ingredientes.
   Uso: Pratos.svg('Arroz, feijão e coxa de frango', 'arroz feijao coxa salada') */
(() => {
  const P = window.Pratos;
  const { peca, em, oval, caminho, linha, traco, espalha, monte, sorteio } = P;
  const { madeira, louca, centro, apoiado, comida, suave } = P.mesa;
  /* Ordem no prato: primeiro a base, depois a proteína e por fim o resto. */
  const BASES = 'arroz integral macarrao cuscuz feijao preto fradinho lentilha grao'.split(' ');
  const CARNES =
    'frango coxa desfiado carne moida porco peixe atum sardinha linguica omelete pintado musculo'.split(
      ' ',
    );

  const semAcento = (t: any) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  /* O nome diz o preparo: desfiado, mexido, em rodelas etc. */
  const ajustar = (nome: string, lista: string[]) => {
    let f = lista.filter((k: any) => k !== 'azeite');
    const troca = (de: string, para: string) => (f = f.map((k: any) => (k === de ? para : k)));
    const modelar = (k: string) => f.includes(k) && troca(k, P.estado(k, 'bolo'));
    if (/hamburguer|almondega|bolinho/.test(nome)) {
      const massa = ['moida', 'lentilha', 'grao', 'sardinha'].find(k => f.includes(k));
      if (massa) modelar(massa);
      f = f.filter((k: any) => k !== 'aveia');
    }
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
    if (/pipoca/.test(nome) && !f.includes('pipoca')) f.unshift('pipoca');
    if (/milho cozido/.test(nome)) f = ['espiga', ...f.filter((k: any) => k !== 'milho')];
    if (/espinafre/.test(nome)) f.push('couve');
    if (/cebolad/.test(nome) && !f.includes('cebola')) f.push('cebola');
    if (
      /legumes/.test(nome) &&
      !f.some((k: any) => /cenoura|abobora|abobrinha|brocolis|vagem/.test(k))
    )
      f.push('cenoura', 'vagem');
    return f;
  };

  const formato = (nome: any) => {
    if (/vitamina/.test(nome)) return 'copo';
    if (/\bsopa|caldo/.test(nome)) return 'sopa';
    if (/ensopad|guisad/.test(nome)) return 'ensopado';
    if (/mingau|^acai|^iogurte|cuscuz com leite|banana amassada/.test(nome)) return 'tigela';
    if (/^(pao|misto|sanduiche|hamburguer)|pao frances com/.test(nome)) return 'pao';
    if (/tapioca|crepioca|panqueca/.test(nome)) return 'dobrado';
    if (/escondidinho/.test(nome)) return 'forno';
    return 'prato';
  };

  const peso = (chave: any) => {
    const k = chave.split('~')[0];
    return BASES.includes(k) ? 0 : CARNES.includes(k) ? 1 : 2;
  };

  /* Lugares no prato conforme a quantidade: [x, y, escala]. */
  const LUGARES: Record<string, number[][]> = {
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
    6: [
      [-26, -40, 0.75],
      [26, -40, 0.75],
      [47, 2, 0.75],
      [26, 41, 0.75],
      [-26, 41, 0.75],
      [-47, 2, 0.75],
    ],
    7: [
      [-26, -40, 0.72],
      [26, -40, 0.72],
      [47, 2, 0.72],
      [26, 41, 0.72],
      [-26, 41, 0.72],
      [-47, 2, 0.72],
      [0, 0, 0.72],
    ],
  };
  const porcoes = (lista: any, r: any, escala = 1) => {
    const lugares: any = LUGARES[Math.min(lista.length, 7)] || [];
    return lista
      .slice(0, 7)
      .map((k: string | number, i: string | number) => [lugares[i], (peca[k] || peca.salada)(r)])
      .map(([[x, y, s], d]: any) => em(x * escala * 0.97, y * escala * 0.97, d, s * escala * 1.3))
      .join('');
  };

  const prato = (f: any, r: any) => louca(84) + centro() + comida(porcoes(f, r));

  const tigela = (f: any, r: any, caldo: string) =>
    louca(82) + centro(caldo) + comida(porcoes(f, r, 0.9));

  const sopa = (f: any, r: any, nome: string) => {
    const caldo = /feijao/.test(nome)
      ? '#8a3a20'
      : /abobora|cenoura|legumes/.test(nome)
        ? '#f08a1d'
        : /lentilha/.test(nome)
          ? '#9a6a26'
          : '#e9a93a';
    const pedacos = f.filter((k: any) => !(k === 'abobora' && /creme|caldo de abobora/.test(nome)));
    return tigela(pedacos, r, caldo);
  };

  /* Arroz de um lado e o ensopado, já misturado ao molho, do outro. */
  const SECOS = 'arroz integral cuscuz macarrao feijao preto'.split(' ');
  /* Montinho solto, sem contorno liso, para o arroz não parecer uma tigela. */
  const montinho = (k: string, r: any) => {
    if (k !== 'arroz' && k !== 'integral') return peca[k](r);
    const [base, grao, borda] =
      k === 'arroz' ? ['#f3e7c6', '#fffdf6', '#c4b287'] : ['#d9b978', '#ecd29a', '#a58446'];
    const solto = (x: any, y: any) => oval(x, y, 4.6, 2, grao, r() * 180, traco(borda, 0.9));
    return (
      `<g transform="translate(2 4)" opacity=".18">${monte(31, '#3a2a1a', r, '')}</g>` +
      monte(29, base, r, '') +
      espalha(70, 32, r, solto)
    );
  };

  const ensopado = (f: any, r: any) => {
    const secos = f.filter((k: any) => SECOS.includes(k));
    const molho = P.cozido(
      f.filter((k: any) => !SECOS.includes(k)),
      r,
      true,
    );
    const lado = secos
      .map((k: any, i: number) => em(-35, -12 + i * 32, montinho(k, r), 0.95))
      .join('');
    const onde = secos.length ? 'translate(24 6) scale(.74)' : 'scale(1.05)';
    return louca(84) + centro() + `<g transform="${onde}">${molho}</g>` + suave(lado);
  };

  const copo = (f: any) => {
    const cor = f.includes('mamao')
      ? '#ff9a4a'
      : /morango|goiaba/.test(f.join())
        ? '#ff7d97'
        : '#ffe08a';
    const vidro = 'M-44-62h88l-12 138h-64Z';
    const fruta = ['mamao', 'goiaba'].find(k => f.includes(k)) || 'rodelas';
    return (
      apoiado(caminho(vidro, '#eef6f8', 'opacity=".85"')) +
      comida(
        caminho('M-39-40h78l-9 108h-60Z', cor, '') +
          oval(0, -40, 39, 9, '#fff4cf', 0, '') +
          linha('M12-40L34-86', '#e6195e', 7) +
          em(-44, -54, peca[fruta](sorteio(cor)), 0.62),
      ) +
      caminho(vidro, 'none', traco('#fff', 2.4)) +
      linha('M-27-22l5 72', '#fff', 6)
    );
  };

  const pao = (f: string[], r: any) => {
    const tipo = f.includes('pao') ? 'pao' : 'paof';
    const resto = f.filter((k: any) => k !== tipo);
    const fora = resto.filter((k: any) =>
      ['cafe', 'pingado', 'leite', 'banana', 'maca'].includes(k),
    );
    const dentro = resto.filter((k: any) => !fora.includes(k));
    const cima = dentro.map((k: string | number, i: number) => {
      const meio = (i - (dentro.length - 1) / 2) * 34;
      return em(meio - 8, 12 + (i % 2) * 10, peca[k](r), dentro.length > 1 ? 1.05 : 1.3);
    });
    const lado = fora.map((k: string | number, i: number) =>
      em(fora.length > 1 ? -46 + i * 92 : 44, -46, peca[k](r), 0.9),
    );
    const base = tipo === 'pao' ? em(-8, 2, peca.fatia(r), 1.35) : em(-4, 4, peca.paof(r), 1.95);
    return louca(84) + comida(base + cima.join('') + lado.join(''));
  };

  const dobrado = (nome: string, f: any, r: any) => {
    const massa =
      /tapioca(?!.*crepioca)/.test(nome) && !/crepioca/.test(nome) ? 'tapioca' : 'disco';
    const recheio = f.filter(
      (k: any) =>
        !(massa === 'tapioca' ? ['tapioca'] : ['aveia', 'leite']).includes(k) &&
        !(/crepioca/.test(nome) && (k === 'tapioca' || k === 'ovo')) &&
        !(/panqueca de banana/.test(nome) && k === 'ovo'),
    );
    const base =
      massa === 'tapioca' ? em(0, -18, peca.tapioca(r), 1.75) : em(-6, -10, peca.disco(r), 1.9);
    const passo = recheio.length > 4 ? 34 : recheio.length > 2 ? 40 : 48;
    const itens = recheio.slice(0, 5).map((k: string | number, i: number) => {
      const x = (i - (Math.min(recheio.length, 5) - 1) / 2) * passo;
      return em(x, 30 + (i % 2) * 12, peca[k](r), 1.05);
    });
    return louca(84) + comida(base + itens.join(''));
  };

  const assadeira = (x: number, y: number, w: number, h: number, raio: number, cor: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${raio}" fill="${cor}"/>`;
  /* o purê já é a cor da travessa; o acompanhamento vai num pratinho ao lado */
  const AO_LADO = ['arroz', 'integral', 'feijao', 'preto', 'salada'];
  const travessa = (f: any, r: any) => {
    const dentro = f.filter((k: any) => {
      const base = k.split('~')[0];
      return !AO_LADO.includes(base) && !['mandioca', 'abobora', 'leite'].includes(base);
    });
    return (
      apoiado(assadeira(-86, -64, 172, 128, 34, '#b4440f')) +
      comida(
        assadeira(-72, -50, 144, 100, 24, '#ffc94a') +
          espalha(20, 56, r, (x: any, y: any) => oval(x, y, 9, 5, '#e58c12', r() * 180, '')) +
          porcoes(dentro, r, 0.85),
      )
    );
  };
  const forno = (f: any, r: any) => {
    const lado = f.filter((k: any) => AO_LADO.includes(k.split('~')[0]));
    if (!lado.length) return travessa(f, r);
    return (
      `<g transform="translate(24 8) scale(.76)">${travessa(f, r)}</g>` +
      `<g transform="translate(-62 -38) scale(.46)">${prato(lado, r)}</g>`
    );
  };

  const DESENHO = {
    prato: (f: any, r: any) => prato(f, r),
    tigela: (f: string[], r: any, nome: string) =>
      tigela(
        f.filter((k: any) => !['iogurte', 'leite'].includes(k)),
        r,
        /mingau|banana amassada/.test(nome) ? '#f3ddab' : '#fffdf5',
      ),
    sopa: (f: any, r: any, nome: any) => sopa(f, r, nome),
    ensopado: (f: any, r: any) => ensopado(f, r),
    copo: (f: any) => copo(f),
    pao: (f: any, r: any) => pao(f, r),
    dobrado: (f: any, r: any, nome: any) => dobrado(nome, f, r),
    forno: (f: any, r: any) => forno(f, r),
  };

  const feitos = new Map();
  P.svg = (titulo: any, ingredientes: string) => {
    const chave = `${titulo}|${ingredientes}`;
    if (feitos.has(chave)) return feitos.get(chave);
    const nome = semAcento(titulo);
    const r = sorteio(nome);
    const f = ajustar(nome, ingredientes.split(' ').filter(Boolean)).sort(
      (a: any, b: any) => peso(a) - peso(b),
    );
    const s =
      '<svg class="prato" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
      madeira +
      DESENHO[formato(nome)](f, r, nome) +
      '</svg>';
    feitos.set(chave, s);
    return s;
  };
  P.montar = { ajustar, formato };
  P.louca = { porcoes };
})();
