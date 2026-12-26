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
    musculo: /carne|músculo/,
    porco: /lombo|porco/,
    peixe: /peixe|filé/,
    pintado: /peixe|pintado|posta/,
    atum: /atum/,
    sardinha: /sardinha/,
    linguica: /linguiça/,
    tofu: /tofu/,
    queijo: /queijo/,
    mussarela: /queijo|muçarela|mussarela/,
    ricota: /ricota/,
    leite: /leite/,
    iogurte: /iogurte/,
    banana: /banana/,
    maca: /maçã/,
    mamao: /mamão/,
    manga: /manga/,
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
    pipoca: /milho|pipoca/,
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
  const separar = preparo => {
    let frases = preparo.split(/\.\s*/).filter(Boolean);
    if (frases.length < 2) {
      frases = preparo.split(new RegExp(`[.;]|,\\s+|\\s+e\\s+(?=(?:${VERBOS})\\b)`, 'i'));
    }
    return frases
      .map(t => t.trim())
      .filter(Boolean)
      .map(t => t[0].toUpperCase() + t.slice(1));
  };

  const citados = (t, ing) => {
    if (/\btudo\b/.test(t)) return ing;
    const achados = ing.filter(k => NOMES[k]?.test(t));
    if (t.includes('legumes')) achados.push(...ing.filter(k => LEGUMES.includes(k)));
    return achados;
  };

  /* A primeira regra que combina com a legenda escolhe a cena. */
  const REGRAS = [
    [/^não (morda|coma)/, 'aviso'],
    [/liquidificador/, 'liquidificador'],
    [/^(monte|recheie|abra)\b.*pão|^passe .*no pão/, 'pao'],
    [/^lave e (corte|pique)/, 'fatie'],
    [/geladeira|véspera/, 'geladeira'],
    [/^hidrate/, 'hidrate'],
    [/pressão/, 'pressao'],
    [/semitamp/, 'semitampada'],
    [/tampe|tampad/, 'tampada'],
    [/vapor/, 'vapor'],
    [/finalize/, 'finalize'],
    [/(^| )água|ferva/, 'agua'],
    [/forno|\basse\b|gratine|^unte/, 'asse'],
    [/\bforma\b|forminhas|assadeira/, 'forma'],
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

  /* "Cozinhe os ovos" depois do refogado pede outra panela */
  const outraPanela = (t, novos, dentro) =>
    /à parte/.test(t) || (/^cozinhe (o|a|os|as) /.test(t) && !novos.some(k => dentro.includes(k)));

  /* A vasilha só guarda o que já tinha quando o passo continua nela. */
  const continua = (t, cena, antes, novos, dentro) => {
    /* na forma entra também o que já foi preparado antes */
    if (cena === 'monte' || (cena === 'forma' && antes)) return true;
    /* misturar, cobrir e regar não tiram da vasilha o que já estava */
    if (antes && /\b(misture|cubra|regue|recheie)\b|^passe\b/.test(t)) return true;
    if (antes && /\bao (macarrão|cuscuz|creme|iogurte)\b/.test(t)) return true;
    if (!NO_FOGO.test(cena) || !NO_FOGO.test(antes || '')) return false;
    if (novos.length && outraPanela(t, novos, dentro)) return false;
    return /^(junte|finalize|cozinhe|tampe)/.test(t);
  };

  /* O preparo muda o desenho: frango desfiado e banana em rodelas. */
  const preparado = (ing, t) =>
    ing.map(k => {
      if (/desfi/.test(t) && (k === 'coxa' || k === 'frango')) return 'desfiado';
      if (/rodelas/.test(t) && k === 'banana') return 'rodelas';
      return k;
    });

  const CRUS = 'frango coxa carne moida musculo porco peixe pintado'.split(' ');
  const COZE = /doure|grelhe|\basse\b|cozinhe|refogue|frite|pressão|salteie|ferva|^sirva/;
  const MOLES = 'abobora batata mandioca cara banana feijao doce'.split(' ');

  /* carnes que entram cruas; as "já cozidas" ou de sobra não */
  const cruas = (frases, ing) =>
    new Set(
      ing.filter(
        k =>
          CRUS.includes(k) &&
          !frases.some(f => citados(f.toLowerCase(), [k]).length && /já (cozid|assad)/.test(f)),
      ),
    );

  /* quais ingredientes o passo pica ou amassa */
  const cortes = (t, ing, noFogo) => {
    const mudou = {};
    const marcar = (lista, como) => lista.forEach(k => (mudou[k] = como));
    const picou = /^(pique|corte|rale|lave e (pique|corte))/.test(t) && !/ao meio/.test(t);
    if (picou) marcar(citados(t, ing), 'p');
    if (/^amasse/.test(t)) {
      const moles = noFogo && /parte/.test(t) ? ing : citados(t, ing);
      marcar(
        moles.filter(k => MOLES.includes(k)),
        'a',
      );
    }
    if (/ e amasse/.test(t))
      marcar(
        citados(t, ing).filter(k => MOLES.includes(k)),
        'a',
      );
    for (const trecho of t.split(/,| e (?=o |a |os |as )/)) {
      if (/picad|em cubos|ralad/.test(trecho)) marcar(citados(trecho, ing), 'p');
      if (/amassad/.test(trecho)) marcar(citados(trecho, ing), 'a');
    }
    return mudou;
  };

  const chaves = (lista, s) =>
    lista.map(k => {
      if (s.cru.has(k)) return P.estado(k, s.estado[k] === 'p' ? 'pcru' : 'cru');
      return s.estado[k] ? P.estado(k, s.estado[k]) : k;
    });

  const semAcento = t =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const moldura = corpo =>
    '<svg class="passo" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
    `${madeira}${corpo}</svg>`;

  const MODELA = /modele|faça bolinh|bolinhas/;
  const MASSA = ['moida', 'lentilha', 'grao', 'sardinha', 'banana', 'aveia'];
  const FORA_DA_MASSA = ['pao', 'paof', 'salada', 'tomate', 'arroz', 'iogurte', 'mussarela'];

  /* junta o que foi modelado numa chave só, para aparecer como bolinhos */
  const modelar = s => {
    const massa = MASSA.find(k => s.dentro.includes(k));
    if (!massa) return;
    s.absorvidos = s.dentro.filter(k => !FORA_DA_MASSA.includes(k));
    s.bolo = massa;
  };

  const modelados = (lista, s) => {
    if (!s.bolo) return chaves(lista, s);
    const resto = lista.filter(k => !s.absorvidos.includes(k));
    const temMassa = lista.some(k => s.absorvidos.includes(k));
    return [...(temMassa ? [P.estado(s.bolo, 'bolo')] : []), ...chaves(resto, s)];
  };

  /* o prato pronto, com os cortes feitos e os temperos que a legenda cita */
  const servir = (nome, todos, t, s, r) => {
    const lista = todos.split(' ').map(k => (s.estado[k] ? P.estado(k, s.estado[k]) : k));
    /* no preparo, o prato pronto é mais um passo */
    return P.svg(nome, lista.join(' '))
      .replace('class="prato"', 'class="passo"')
      .replace('</svg>', `${util.temperos(t, r)}</svg>`);
  };

  /* passos em que o sanduíche ou a tapioca já aparecem montados */
  const MONTA = /^(monte|recheie|abra|dobre|cubra|passe .*no pão)\b/;
  const CORTADO = ['fatie', 'lave', 'grelhe', 'asse'];

  /* a cena depende também de onde a comida estava no passo anterior */
  const ajustarCena = (cena, t, antes, s) => {
    const junta = /^(junte|misture)\b/.test(t);
    if (junta && antes === 'liquidificador' && !/liquidificador/.test(t)) return 'finalize';
    if (/^junte/.test(t) && CORTADO.includes(antes)) return s.panela ? 'cozinhe' : 'monte';
    if (cena === 'monte' && /camadas/.test(t)) return 'finalize';
    if (/^bata os? ovos? .*leite/.test(t)) return 'bata';
    if (antes === 'forma' && cena === 'monte') return 'forma';
    /* regar não muda a vasilha de lugar */
    if (/^regue/.test(t) && cena === 'monte' && NO_FOGO.test(antes || '')) return antes;
    /* quem entra numa panela tampada precisa aparecer: abre a panela */
    if (cena === 'pressao' && !/pressão/.test(t)) return 'cozinhe';
    return cena;
  };

  /* o sanduíche não leva o que só aparece na hora de servir ao lado */
  const dentroDoPao = (frases, ing) => {
    const lado = frases.filter(f => /\bsirva\b/i.test(f) && !MONTA.test(f.toLowerCase()));
    const resto = frases.filter(f => !lado.includes(f));
    const achou = (lista, k) => lista.some(f => citados(f.toLowerCase(), [k]).length);
    return ing.filter(k => !achou(lado, k) || achou(resto, k));
  };

  P.passos = (preparo, ingredientes, nome) => {
    const ing = ingredientes.split(' ').filter(k => k !== 'azeite' && peca[k]);
    const r = sorteio(nome);
    const escala = ing.length <= 2 ? 1.5 : ing.length === 3 ? 1.2 : 0.95;
    const frases = separar(preparo);
    const s = { dentro: [], oleo: false, vermelho: false, cheiro: false, escala };
    Object.assign(s, { cru: cruas(frases, ing), estado: {}, absorvidos: [] });
    return frases.map(texto => {
      const t = texto.toLowerCase();
      const antes = s.cena;
      const noFogo = NO_FOGO.test(antes || '');
      Object.assign(s.estado, cortes(t, ing, noFogo));
      if (COZE.test(t)) for (const k of [...citados(t, ing), ...s.dentro]) s.cru.delete(k);
      const montado = ['pao', 'dobrado'].includes(P.montar.formato(semAcento(nome)));
      if (montado && (MONTA.test(t) || (s.montou && /^(tempere|toste)\b/.test(t)))) {
        s.montou = true;
        const lista = dentroDoPao(frases, ing);
        return { texto, svg: servir(nome, lista.join(' '), t, s, r), mostra: lista };
      }
      if (/\bsirva\b|^coma/.test(t)) {
        s.cru.clear();
        return { texto, svg: servir(nome, ingredientes, t, s, r), mostra: ing };
      }
      let cena = escolher(t, antes);
      cena = ajustarCena(cena, t, antes, s);
      if (/^amasse/.test(t) && noFogo) cena = 'finalize';
      /* o que foi batido vai para a forma como creme */
      if (cena === 'forma' && antes === 'liquidificador') {
        for (const k of s.dentro) s.estado[k] = 'a';
      }
      const novos = citados(t, ing);
      if (cena === 'aviso') {
        const alvo = novos.length ? novos : ing;
        const visivel = { ...s, dentro: chaves(alvo, s) };
        return { texto, svg: moldura(cenas.aviso(visivel, r)), mostra: alvo };
      }
      if (continua(t, cena, antes, novos, s.dentro))
        s.dentro = [...new Set([...novos, ...s.dentro])];
      else if (cena === 'pao') s.dentro = [...new Set([...novos, ...s.dentro])];
      else if (novos.length) s.dentro = novos;
      if (!s.dentro.length) s.dentro = ing;
      /* só o alho na panela: os outros ingredientes ainda não entraram */
      if (/^(refogue|doure) o alho/.test(t) && !novos.length) s.dentro = [];
      s.panela ||= NO_FOGO.test(cena);
      if (MODELA.test(t)) modelar(s);
      s.cena = cena;
      s.desfiado ||= /desfi/.test(t) && !/^desfie/.test(t);
      s.oleo ||= /óleo|azeite/.test(t);
      s.vermelho ||= /colorau|extrato|molho de tomate/.test(t);
      s.cheiro ||= /cheiro-verde/.test(t);
      const como = s.desfiado ? `${t} desfiado` : t;
      const mostra = s.dentro.slice(0, 6);
      const visivel = { ...s, dentro: modelados(preparado(mostra, como), s) };
      /* bolinhos não são mexidos com a colher */
      const desenho = s.bolo && cena === 'refogue' ? cenas.doure : cenas[cena];
      return {
        texto,
        svg: moldura(desenho(visivel, r) + (cena === 'lave' ? '' : util.temperos(t, r))),
        mostra,
      };
    });
  };
})();
