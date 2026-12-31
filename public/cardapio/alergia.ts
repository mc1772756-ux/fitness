/* Alergia alimentar: bloqueio total. Diferente do "não como", nada com o alérgeno é sugerido,
   nem escondido dentro de um prato. Industrializado que costuma trazer "pode conter" também sai.
   Lista de alérgenos: ANVISA, RDC 727/2022 (fonte mostrada no Perfil). */
(() => {
  /* como cada alergia aparece num texto sem acento e em minúsculas (pedaços de regex) */
  const re = (...partes: string[]) => new RegExp(partes.join('|'));
  const TIPOS: [string, string, RegExp][] = [
    [
      'leite',
      'Leite',
      re(
        '\\bleite\\b(?! de (coco|soja|amendoa|amendoim|aveia|arroz|castanha))',
        'queijo|iogurte|ricota|mussarela|mozarela|muc?arela|requeijao|\\bnata\\b|parmesao',
        'manteiga(?! de amendoim)|whey|caseina|lactose|laticinio|lacte|cheddar|chocolate',
        'pudim|sorvete|hipercalorico|estrogonofe|strogonoff|lasanha|pizza|cream cheese',
        'coalhada|kefir|bechamel|brigadeiro|canjica|pamonha|nutella|barra de proteina',
        'linguica|salsicha|croissant|cookie|waffle|peixe a delicia|peixe delicia',
        'molho branco|gratinad|rocambole',
        'provolone|gorgonzola|catupiry',
      ),
    ],
    [
      'ovo',
      'Ovo',
      re(
        '\\bovos?\\b|omelete|crepioca|maionese|\\bgemas?\\b|gemada|\\bclaras?\\b|albumina',
        'quindim|pao de lo|rocambole|empada|\\bbolos?\\b|bolinho|empanad|croissant|cookie|waffle',
      ),
    ],
    [
      'gluten',
      'Trigo e glúten',
      re(
        'trigo|gluten|\\bpao\\b|\\bpaes\\b|paozinho|paezinhos|macarrao|espaguete|\\baveia',
        'cevada|centeio|\\bmalte|cerveja|pizza|\\bbolos?\\b|bolinho|biscoito|bolacha|torrada',
        'empada|empadao|esfiha|esfirra|\\btortas?\\b|lasanha|nhoque|sanduiche|hamburguer',
        'shoyu|quibe|kibe|coxinha|pastel|tabule|\\bwrap\\b|panqueca|cuscuz marroquino',
        'barra de proteina|linguica|salsicha|teriyaki|granola|empanad|macarronada|miojo',
        'yakisoba|croissant|cookie|waffle|peixe a delicia|peixe delicia',
        'molho branco|farinha de rosca|rocambole',
      ),
    ],
    [
      'peixe',
      'Peixe',
      re(
        'peixe|atum|sardinha|pintado|tilapia|salmao|bacalhau|pescad|merluza|anchova',
        'tambaqui|pirarucu|tucunare|\\bcacao\\b|corvina|lambari|abadejo|\\bpacu\\b|robalo|truta',
        'sushi|sashimi|niguiri|temaki|uramaki|hot roll|ceviche|caldeirada',
        'tainha|linguado|\\bdourado\\b(?! no)',
      ),
    ],
    [
      'frutos',
      'Camarão e frutos do mar',
      re(
        'camarao|camaroes|lagost|caranguejo|\\bsiri\\b|marisco|mexilh|\\bostra|\\blulas?\\b',
        '\\bpolvo\\b|\\bvieiras?\\b|sururu|frutos do mar|vatapa|acaraje|sushi|temaki|uramaki',
        'hot roll|berbigao|vongole|lambreta|\\bsepia\\b|\\bpitu\\b',
      ),
    ],
    ['amendoim', 'Amendoim', re('amendoim|pacoca|pe de moleque|vatapa|barra de proteina')],
    [
      'castanha',
      'Castanhas e nozes',
      re(
        'castanha|\\bnoz\\b(?! moscada)|\\bnozes\\b|amendoa|avela|pistache|macadamia',
        '\\bpeca\\b|pinoli|\\bcaju|nutella|barra de proteina|granola',
      ),
    ],
    [
      'soja',
      'Soja',
      re(
        '\\bsoja\\b|tofu|shoyu|misso\\b|edamame|teriyaki|proteina (vegetal|texturizada)',
        'barra de proteina|linguica|salsicha|nutella|miojo|yakisoba',
        'rocambole( de batata| recheado| salgado)* (de |com )?(carne|batata)',
      ),
    ],
    ['gergelim', 'Gergelim', re('gergelim|tahine|h[ou]m+us|pasta de grao')],
  ];

  /* o que cada alimento do cardápio tem, ou costuma poder conter, além do que o nome diz */
  const CHAVES: Record<string, string> = {
    paof: 'gluten leite ovo soja gergelim',
    pao: 'gluten leite ovo soja gergelim',
    macarrao: 'gluten ovo soja',
    farofa: 'gluten soja',
    aveia: 'gluten',
    ovof: 'ovo',
    linguica: 'leite soja gluten',
    atum: 'peixe soja',
    sardinha: 'peixe',
    pintado: 'peixe',
    amendoim: 'amendoim castanha',
    castanha: 'castanha amendoim',
    chocolate: 'leite soja amendoim castanha gluten',
    bolo: 'gluten ovo leite soja castanha',
    pizza: 'gluten leite soja',
    lanche: 'gluten leite ovo soja gergelim',
    whey: 'leite soja',
    hipercal: 'leite soja gluten',
    caseina: 'leite soja',
    vegetal: 'soja',
    barra: 'leite soja gluten amendoim castanha',
    empadaof: 'gluten leite ovo soja',
    empadaoc: 'gluten leite ovo soja',
    tortac: 'gluten leite ovo soja',
    cheddarc: 'leite',
  };

  const nz = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/-/g, ' ');

  /* plural e singular ficam iguais: "limões" e "limão", "morangos" e "morango" */
  const singular = (t: string) => t.replace(/(oes|aes)\b/g, 'ao').replace(/s\b/g, '');

  /* "Outra": o que foi escrito, item por item */
  const escritas = (p: Perfil) =>
    (p.alergiaOutra || '')
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim())
      .filter(s => /\p{L}{2}/u.test(s));

  /* A dieta pergunta a mesma coisa milhares de vezes, e procurar nas listas é lento no celular.
     Guarda o que já foi lido: só depende do texto e do que a pessoa marcou ou escreveu. */
  const lido = new Map<string, unknown>();
  function guardar<T>(chave: string, conta: () => T): T {
    if (lido.has(chave)) return lido.get(chave) as T;
    if (lido.size > 5000) lido.clear();
    const v = conta();
    lido.set(chave, v);
    return v;
  }
  const quem = (p: Perfil) => JSON.stringify([p.alergias, p.alergiaOutra || '']);

  /* as marcadas e as que o texto de "Outra" cita: "trigo" escrito vale como a caixa */
  const marcadas = (p: Perfil) =>
    guardar(quem(p), () => {
      const ditas = escritas(p).map(nz);
      return TIPOS.filter(([id, , re]) => p.alergias?.includes(id) || ditas.some(d => re.test(d)));
    });

  const tem = (p: Perfil) => p.temAlergia === 'sim' && !!(p.alergias?.length || escritas(p).length);

  /* o nome vem sozinho ou com a quantidade no fim: "Coxinha (2 × unidade)" */
  function daTabela(n: string): string[] {
    const tabela = window.ALERGIA_TABELA || {};
    return (tabela[n] || tabela[n.replace(/ \([^()]*\)$/, '')] || '').split(' ');
  }

  /* nomes das alergias da pessoa que aparecem no texto */
  function texto(p: Perfil, ...partes: (string | undefined)[]): string[] {
    if (!tem(p)) return [];
    const junto = partes.filter(Boolean).join(' . ');
    const { achadas, outras } = guardar(`${quem(p)}|${junto}`, () => {
      const t = nz(junto);
      const s = ` ${singular(t).replace(/[^a-z0-9]+/g, ' ')} `;
      return {
        achadas: marcadas(p)
          .filter(([, , re]) => re.test(t))
          .map(([id]) => id),
        outras: escritas(p).filter(o =>
          s.includes(` ${singular(nz(o)).replace(/[^a-z0-9]+/g, ' ')} `),
        ),
      };
    });
    /* alimento da tabela do IBGE: vale também o que ele pode conter além do nome */
    const marcas = partes.flatMap(n => daTabela(n || ''));
    const lista = marcadas(p)
      .filter(([id]) => marcas.includes(id) || achadas.includes(id))
      .map(x => x[1]);
    return [...lista, ...outras];
  }

  /* o mesmo para um alimento do cardápio, pela chave */
  function chave(p: Perfil, k: string): string[] {
    if (!tem(p)) return [];
    const marcas = (CHAVES[k] || '').split(' ');
    const lista = marcadas(p)
      .filter(([id]) => marcas.includes(id))
      .map(x => x[1]);
    return [...new Set([...lista, ...texto(p, window.FOOD?.[k]?.[0])])];
  }

  /* um nome anotado: o texto e o que o alimento do cardápio de mesmo nome costuma conter */
  function nomeado(p: Perfil, n: string): string[] {
    const chaves = Object.entries(window.FOOD || {})
      .filter(([, f]) => f[0] === n || window.Casar?.achar(f[0])?.[0] === n)
      .map(([k]) => k);
    return [...texto(p, n), ...chaves.flatMap(k => chave(p, k))];
  }

  /* refeição anotada: o nome de cada item e os ingredientes dele ("meu prato") */
  function itens(p: Perfil, lista: { n: string; ing?: string[] }[]): string[] {
    if (!tem(p)) return [];
    return [...new Set(lista.flatMap(x => [x.n, ...(x.ing || [])].flatMap(n => nomeado(p, n))))];
  }

  /* ingredientes digitados fora da tabela em que nada foi reconhecido: não é "liberado" */
  function duvidas(p: Perfil, lista: { ing?: string[] }[]): string[] {
    if (!tem(p)) return [];
    const fora = lista
      .flatMap(x => x.ing || [])
      .filter(n => !window.TABELA?.some(a => a[0] === n) && !nomeado(p, n).length);
    return [...new Set(fora)];
  }

  /* aviso de uma refeição: o que foi achado e o que não deu para conferir */
  function avisoItens(p: Perfil, lista: { n: string; ing?: string[] }[]): string {
    const nao = duvidas(p, lista);
    const duvida = nao.length
      ? `<p class="tip" role="alert">Não sei se ${esc(nao.join(', '))} tem algo da sua ` +
        'alergia. Confira antes de comer.</p>'
      : '';
    return aviso(p, itens(p, lista)) + duvida;
  }

  /* prato do cardápio: ingredientes, nome e modo de fazer */
  const prato = (p: Perfil, x: Prato): boolean =>
    tem(p) &&
    (x[4].split(' ').some(k => k && chave(p, k).length > 0) || texto(p, x[0], x[6]).length > 0);

  const chaves = (p: Perfil) =>
    tem(p) ? Object.keys(window.FOOD).filter(k => chave(p, k).length) : [];

  const nomes = (p: Perfil) => [
    ...TIPOS.filter(([id]) => p.alergias?.includes(id)).map(x => x[1]),
    ...escritas(p),
  ];

  /* aviso para o que a pessoa vai anotar (foto, busca, código de barras) */
  function aviso(p: Perfil, achados: string[]): string {
    const lista = [...new Set(achados)];
    if (!lista.length) return '';
    return (
      `<p class="tip" role="alert"><b>Atenção, alergia:</b> pode conter ` +
      `${esc(lista.join(', ').toLowerCase())}. Não coma sem conferir.</p>`
    );
  }

  const OPCOES = TIPOS.map(([id, nome]): [string, string] => [id, nome]);

  window.Alergia = {
    OPCOES,
    tem,
    texto,
    itens,
    chave,
    chaves,
    prato,
    nomes,
    aviso,
    duvidas,
    avisoItens,
  };
})();
