/* Preparo ilustrado: um desenho para cada passo da receita, no estilo "Mesa de verdade".
   Estes arquivos só precisam ser baixados quando a receita é aberta.
   Uso: Pratos.passos('Doure o frango. Sirva com arroz.', 'coxa arroz', 'Frango ensopado')
   devolve [{ texto, svg }]. */
(() => {
  const P = window.Pratos;
  const { sorteio, cenas, util, peca } = P;
  const { madeira } = P.mesa;

  /* Palavras da legenda que trazem cada ingrediente para a cena. */
  const NOMES = {
    arroz: /arroz/,
    integral: /arroz/,
    feijao: /feijão/,
    preto: /feijão/,
    fradinho: /fradinho|feijão/,
    lentilha: /lentilha/,
    grao: /grão|pasta/,
    macarrao: /macarrão|massa/,
    batata: /batata(?!-doce)/,
    doce: /batata-doce/,
    mandioca: /mandioca|macaxeira/,
    cara: /cará/,
    cuscuz: /cuscuz/,
    tapioca: /tapioca|goma/,
    paof: /pão|sanduíche/,
    pao: /pão|sanduíche/,
    aveia: /aveia/,
    ovo: /ovo|omelete/,
    coxa: /frango|coxa|galinha/,
    frango: /frango|filé|galinha/,
    carne: /carne|bife/,
    moida: /carne/,
    musculo: /carne/,
    porco: /lombo|porco/,
    peixe: /peixe|filé/,
    pintado: /peixe|pintado|posta/,
    atum: /atum/,
    sardinha: /sardinha/,
    linguica: /linguiça/,
    tofu: /tofu/,
    queijo: /queijo/,
    mussarela: /queijo|muçarela/,
    ricota: /ricota/,
    leite: /leite/,
    iogurte: /iogurte/,
    banana: /banana/,
    maca: /maçã/,
    mamao: /mamão/,
    laranja: /laranja/,
    morango: /morango/,
    goiaba: /goiaba/,
    caju: /caju/,
    acai: /açaí|polpa/,
    cupuacu: /cupuaçu|polpa/,
    amendoim: /amendoim/,
    castanha: /castanha/,
    tomate: /tomate/,
    cenoura: /cenoura/,
    cebola: /cebola/,
    abobora: /abóbora/,
    abobrinha: /abobrinha/,
    chuchu: /chuchu/,
    vagem: /vagem/,
    brocolis: /brócolis/,
    couve: /couve/,
    repolho: /repolho/,
    salada: /salada|folhas/,
    beterraba: /beterraba/,
    milho: /milho/,
    ervilha: /ervilha/,
    maxixe: /maxixe/,
    quiabo: /quiabo/,
    pequi: /pequi/,
    polenta: /polenta/,
    pinhao: /pinhão/,
    tucupi: /tucupi/,
  };
  const LEGUMES = 'batata cenoura cebola abobrinha chuchu abobora vagem tomate'.split(' ');

  const VERBOS =
    'doure|refogue|junte|cozinhe|sirva|tempere|tampe|misture|recheie|monte|cubra|amasse|' +
    'fatie|asse|grelhe|desfie|ponha|esfrie';

  /* Uma frase por passo; receita escrita numa frase só é quebrada nas vírgulas e verbos. */
  const separar = (preparo) => {
    let frases = preparo.split(/\.\s*/).filter(Boolean);
    if (frases.length < 2) {
      frases = preparo.split(new RegExp(`[.;]|,\\s+|\\s+e\\s+(?=(?:${VERBOS})\\b)`, 'i'));
    }
    return frases
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => t[0].toUpperCase() + t.slice(1));
  };

  const citados = (t, ing) => {
    if (/\btudo\b/.test(t)) return ing;
    const achados = ing.filter((k) => NOMES[k]?.test(t));
    if (t.includes('legumes')) achados.push(...ing.filter((k) => LEGUMES.includes(k)));
    return achados;
  };

  /* A primeira regra que combina com a legenda escolhe a cena. */
  const REGRAS = [
    [/liquidificador/, 'liquidificador'],
    [/geladeira|véspera/, 'geladeira'],
    [/^hidrate/, 'hidrate'],
    [/pressão/, 'pressao'],
    [/semitamp/, 'semitampada'],
    [/tampe|tampad/, 'tampada'],
    [/vapor/, 'vapor'],
    [/finalize/, 'finalize'],
    [/(^| )água|ferva/, 'agua'],
    [/forno|\basse\b|gratine|^unte/, 'asse'],
    [/grelhe|toste|\bsele\b/, 'grelhe'],
    [/^(lave|escorra|coe|seque)\b/, 'lave'],
    [/^(fatie|pique|desfie|corte|descasque|tire|rale|passe)\b/, 'fatie'],
    [/frigideira|salteie|^mexa|^frite|omelete|tapioca|doure os dois/, 'frigideira'],
    [/^tempere.*doure/, 'doure'],
    [/refogue|doure/, 'refogue'],
    [/cozinhe|aqueça/, 'cozinhe'],
    [/^tempere/, 'tempere'],
    [/amasse|esfarele/, 'amasse'],
    [/^bata os|bata a massa|bata ricota/, 'bata'],
    [/^bata/, 'liquidificador'],
    [/misture|engrosse/, 'misture'],
  ];
  /* "Junte a banana" sem outro aviso continua na mesma vasilha do passo anterior. */
  const escolher = (t, antes) =>
    REGRAS.find(([re]) => re.test(t))?.[1] || (/^junte/.test(t) && antes) || 'monte';

  /* Cenas no fogo, na mesma panela ou frigideira. */
  const NO_FOGO = /doure|refogue|frigideira|agua|cozinhe|tampada|pressao|finalize/;

  /* A vasilha só guarda o que já tinha quando o passo continua nela. */
  const continua = (t, cena, antes) => {
    if (cena === 'monte') return true;
    if (!NO_FOGO.test(cena) || !NO_FOGO.test(antes || '')) return false;
    return /^(junte|finalize|cozinhe|tampe)/.test(t);
  };

  /* O preparo muda o desenho: frango desfiado e banana em rodelas. */
  const preparado = (ing, t) =>
    ing.map((k) => {
      if (/desfi/.test(t) && (k === 'coxa' || k === 'frango')) return 'desfiado';
      if (/rodelas/.test(t) && k === 'banana') return 'rodelas';
      return k;
    });

  const moldura = (corpo) =>
    '<svg class="passo" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
    `${madeira}${corpo}</svg>`;

  P.passos = (preparo, ingredientes, nome) => {
    const ing = ingredientes.split(' ').filter((k) => k !== 'azeite' && peca[k]);
    const r = sorteio(nome);
    const escala = ing.length <= 2 ? 1.5 : ing.length === 3 ? 1.2 : 0.95;
    const s = { dentro: [], oleo: false, vermelho: false, cheiro: false, escala };
    return separar(preparo).map((texto) => {
      const t = texto.toLowerCase();
      if (/^sirva|^coma/.test(t)) return { texto, svg: P.svg(nome, ingredientes) };
      const cena = escolher(t, s.cena);
      const novos = citados(t, ing);
      if (continua(t, cena, s.cena)) s.dentro = [...new Set([...s.dentro, ...novos])];
      else if (novos.length) s.dentro = novos;
      if (!s.dentro.length) s.dentro = ing;
      s.cena = cena;
      s.desfiado ||= /desfi/.test(t) && !/^desfie/.test(t);
      s.oleo ||= /óleo|azeite/.test(t);
      s.vermelho ||= /colorau|extrato|molho de tomate/.test(t);
      s.cheiro ||= /cheiro-verde/.test(t);
      const como = s.desfiado ? `${t} desfiado` : t;
      const visivel = { ...s, dentro: preparado(s.dentro.slice(0, 5), como) };
      return {
        texto,
        svg: moldura(cenas[cena](visivel, r) + (cena === 'lave' ? '' : util.temperos(t, r))),
      };
    });
  };
})();
