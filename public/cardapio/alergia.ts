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
        '\\bleite\\b(?! de (coco|soja|amendoa|aveia|arroz|castanha))',
        'queijo|iogurte|ricota|mussarela|mozarela|muc?arela|requeijao|\\bnata\\b|parmesao',
        'manteiga(?! de amendoim)|whey|caseina|lactose|laticinio|lacte|cheddar|chocolate',
        'pudim|sorvete|hipercalorico|estrogonofe|strogonoff|lasanha|pizza',
      ),
    ],
    ['ovo', 'Ovo', re('\\bovos?\\b|omelete|crepioca|maionese|\\bgemas?\\b|\\bclaras?\\b|albumina')],
    [
      'gluten',
      'Trigo e glúten',
      re(
        'trigo|gluten|\\bpao\\b|\\bpaes\\b|macarrao|\\baveia|cevada|centeio|\\bmalte|cerveja',
        'pizza|\\bbolos?\\b|biscoito|bolacha|torrada|empada|empadao|\\btortas?\\b|lasanha',
        'nhoque|sanduiche|hamburguer|shoyu|quibe|coxinha|pastel|tabule|\\bwrap\\b|panqueca',
        'cuscuz marroquino',
      ),
    ],
    [
      'peixe',
      'Peixe',
      re(
        'peixe|atum|sardinha|pintado|tilapia|salmao|bacalhau|pescad|merluza|anchova',
        'tambaqui|pirarucu|sushi|sashimi|niguiri|temaki|uramaki|hot roll|ceviche|caldeirada',
      ),
    ],
    [
      'frutos',
      'Camarão e frutos do mar',
      re(
        'camarao|camaroes|lagosta|caranguejo|\\bsiri\\b|marisco|mexilh|\\bostra|\\blulas?\\b',
        '\\bpolvo\\b|frutos do mar|vatapa|acaraje|sushi|temaki|uramaki|hot roll',
      ),
    ],
    ['amendoim', 'Amendoim', re('amendoim|pacoca|pe de moleque|vatapa')],
    [
      'castanha',
      'Castanhas e nozes',
      re(
        'castanha|\\bnoz\\b|\\bnozes\\b|amendoa|avela|pistache|macadamia|\\bpeca\\b|pinoli|\\bcaju',
      ),
    ],
    ['soja', 'Soja', re('\\bsoja\\b|tofu|shoyu|misso\\b|edamame|proteina vegetal')],
    ['gergelim', 'Gergelim', re('gergelim|tahine|homus|pasta de grao')],
  ];

  /* o que cada alimento do cardápio tem, ou costuma poder conter, além do que o nome diz */
  const CHAVES: Record<string, string> = {
    paof: 'gluten leite ovo soja gergelim',
    pao: 'gluten leite ovo soja gergelim',
    macarrao: 'gluten ovo soja',
    farofa: 'gluten soja',
    aveia: 'gluten',
    ovof: 'ovo',
    linguica: 'leite soja',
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
      .replace(/[\u0300-\u036f]/g, '');

  /* "Outra": cada palavra escrita, sem o "s" do plural */
  const outras = (p: Perfil) =>
    nz(p.alergiaOutra || '')
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim().replace(/s$/, ''))
      .filter(s => s.length > 1);

  const tem = (p: Perfil) => p.temAlergia === 'sim' && !!(p.alergias?.length || outras(p).length);

  /* nomes das alergias da pessoa que aparecem no texto */
  function texto(p: Perfil, ...partes: (string | undefined)[]): string[] {
    if (!tem(p)) return [];
    const t = nz(partes.filter(Boolean).join(' . '));
    const lista = TIPOS.filter(([id, , re]) => p.alergias.includes(id) && re.test(t)).map(
      x => x[1],
    );
    return [...lista, ...outras(p).filter(s => t.includes(s))];
  }

  /* o mesmo para um alimento do cardápio, pela chave */
  function chave(p: Perfil, k: string): string[] {
    if (!tem(p)) return [];
    const marcas = (CHAVES[k] || '').split(' ');
    const lista = TIPOS.filter(([id]) => p.alergias.includes(id) && marcas.includes(id)).map(
      x => x[1],
    );
    return [...new Set([...lista, ...texto(p, window.FOOD?.[k]?.[0])])];
  }

  /* prato do cardápio: ingredientes, nome e modo de fazer */
  const prato = (p: Perfil, x: Prato): boolean =>
    tem(p) &&
    (x[4].split(' ').some(k => k && chave(p, k).length > 0) || texto(p, x[0], x[6]).length > 0);

  const chaves = (p: Perfil) =>
    tem(p) ? Object.keys(window.FOOD).filter(k => chave(p, k).length) : [];

  const nomes = (p: Perfil) => [
    ...TIPOS.filter(([id]) => p.alergias?.includes(id)).map(x => x[1]),
    ...outras(p),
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

  window.Alergia = { OPCOES, tem, texto, chave, chaves, prato, nomes, aviso };
})();
