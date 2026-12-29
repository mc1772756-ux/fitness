/* Preparo ilustrado: um desenho para cada passo da receita, no estilo "Mesa de verdade".
   Estes arquivos só precisam ser baixados quando a receita é aberta.
   Uso: Pratos.passos('Doure o frango. Sirva com arroz.', 'coxa arroz', 'Frango ensopado')
   devolve [{ texto, svg }]. */
(() => {
  const P = window.Pratos;
  const { sorteio, cenas, util, peca } = P;
  const { madeira } = P.mesa;

  /* Palavras da legenda que trazem cada ingrediente para a cena. */
  const NOMES: Record<string, RegExp> = {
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
  const separar = (preparo: string) => {
    let frases = preparo.split(/\.\s*/).filter(Boolean);
    if (frases.length < 2) {
      frases = preparo.split(new RegExp(`[.;]|,\\s+|\\s+e\\s+(?=(?:${VERBOS})\\b)`, 'i'));
    }
    return frases
      .map(t => t.trim())
      .filter(Boolean)
      .map(t => t[0].toUpperCase() + t.slice(1));
  };

  const citados = (t: string, ing: string[]): string[] => {
    if (/\btudo\b/.test(t)) return ing;
    const achados = ing.filter(k => NOMES[k]?.test(t));
    /* o purê é a mandioca ou a abóbora já amassada */
    if (/purê/.test(t))
      achados.push(...ing.filter(k => /mandioca|abobora/.test(k) && !achados.includes(k)));
    if (t.includes('legumes')) achados.push(...ing.filter(k => LEGUMES.includes(k)));
    return achados;
  };

  /* A primeira regra que combina com a legenda escolhe a cena. */
  const REGRAS: [RegExp, string][] = [
    [/^não (morda|coma)/, 'aviso'],
    [/liquidificador/, 'liquidificador'],
    [/^(monte|recheie|abra)\b.*pão|^passe .*no pão/, 'pao'],
    [/^asse\b.*air fryer/, 'airfryer'],
    /* esfriar na água gelada não vai ao fogo */
    [/^deixe na água gelada/, 'hidrate'],
    [/^lave e (corte|pique)/, 'fatie'],
    [/geladeira|véspera/, 'geladeira'],
    [/^hidrate/, 'hidrate'],
    /* "bata com a água do cozimento" é no liquidificador, não na panela */
    [/^bata (?!os? ovo).*água/, 'liquidificador'],
    [/pressão/, 'pressao'],
    [/semitamp/, 'semitampada'],
    [/tampe|tampad/, 'tampada'],
    [/vapor/, 'vapor'],
    [/finalize/, 'finalize'],
    [/(^| )água/, 'agua'],
    [/forno|\basse\b|gratine|^unte/, 'asse'],
    [/\bforma\b|forminhas|assadeira/, 'forma'],
    [/grelhe|toste|\bsele\b/, 'grelhe'],
    [/^(lave|escorra|coe|seque)\b/, 'lave'],
    [/^(fatie|pique|desfie|corte|descasque|tire|rale|passe)\b/, 'fatie'],
    [/\bchapa\b|frigideira|salteie|^mexa|^frite|omelete|tapioca|doure os dois/, 'frigideira'],
    [/^tempere.*doure/, 'doure'],
    [/refogue|doure/, 'refogue'],
    [/cozinhe|aqueça|ferva|ao fogo/, 'cozinhe'],
    [/^tempere/, 'tempere'],
    [/amasse|esfarele/, 'amasse'],
    [/^bata os|bata a massa|bata ricota/, 'bata'],
    [/^bata/, 'liquidificador'],
    [/misture|engrosse/, 'misture'],
  ];
  /* "Junte a banana" sem outro aviso continua na mesma vasilha do passo anterior. */
  const escolher = (t: string, antes?: string) =>
    REGRAS.find(([re]) => re.test(t))?.[1] || (/^junte/.test(t) && antes) || 'monte';

  /* Cenas no fogo, na mesma panela ou frigideira. */
  const NO_FOGO = /doure|refogue|frigideira|agua|cozinhe|tampada|pressao|finalize/;

  /* "Cozinhe os ovos" depois do refogado pede outra panela */
  const outraPanela = (t: string, novos: string[], dentro: string[]) =>
    /à parte/.test(t) || (/^cozinhe (o|a|os|as) /.test(t) && !novos.some(k => dentro.includes(k)));

  /* A vasilha só guarda o que já tinha quando o passo continua nela. */
  const continua = (
    t: string,
    cena: string,
    antes: string | undefined,
    novos: string[],
    dentro: string[],
  ) => {
    /* na forma entra também o que já foi preparado antes */
    if (cena === 'monte' || (cena === 'forma' && antes)) return true;
    /* misturar, cobrir e regar não tiram da vasilha o que já estava */
    if (antes && /\b(misture|cubra|regue|recheie|quebre)\b|^passe\b/.test(t)) return true;
    if (antes && /\bao (macarrão|cuscuz|creme|iogurte)\b/.test(t)) return true;
    /* o que sai da panela para bater ou amassar é o que estava nela */
    if (antes && /^bata (com|até|metade)\b|^amasse parte\b/.test(t)) return true;
    if (!NO_FOGO.test(cena) || !NO_FOGO.test(antes || '')) return false;
    if (novos.length && outraPanela(t, novos, dentro)) return false;
    return /^(junte|finalize|cozinhe|tampe)/.test(t);
  };

  /* O preparo muda o desenho: frango desfiado e banana em rodelas. */
  const preparado = (ing: string[], t: string) =>
    ing.map(k => {
      if (/desfi/.test(t) && (k === 'coxa' || k === 'frango')) return 'desfiado';
      if (/rodelas/.test(t) && k === 'banana') return 'rodelas';
      return k;
    });

  const CRUS = 'frango coxa carne moida musculo porco peixe pintado'.split(' ');
  const COZE = /doure|grelhe|\bsele\b|\basse\b|cozinhe|refogue|frite|pressão|salteie|ferva|^sirva/;
  const MOLES = 'abobora batata mandioca cara banana feijao doce'.split(' ');

  /* carnes que entram cruas; as "já cozidas" ou de sobra não */
  const cruas = (frases: string[], ing: string[]) =>
    new Set(
      ing.filter(
        k =>
          CRUS.includes(k) &&
          !frases.some(f => citados(f.toLowerCase(), [k]).length && /já (cozid|assad)/.test(f)),
      ),
    );

  /* quais ingredientes o passo pica ou amassa */
  const cortes = (t: string, ing: string[], noFogo: boolean) => {
    const mudou: Record<string, string> = {};
    const marcar = (lista: string[], como: string) => lista.forEach(k => (mudou[k] = como));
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
    /* "a sardinha com o tomate picado": quem está picado é só o tomate */
    if (/^fatie a maçã/.test(t)) marcar(['maca'], 'p');
    for (const trecho of t.split(/,| (?:e|com) (?=o |a |os |as )/)) {
      if (/picad|em cubos|ralad/.test(trecho)) marcar(citados(trecho, ing), 'p');
      if (/amassad/.test(trecho)) marcar(citados(trecho, ing), 'a');
    }
    return mudou;
  };

  const chaves = (lista: string[], s: ReceitaEmPassos) =>
    lista.map(k => {
      if (s.cru.has(k)) return P.estado(k, s.estado[k] === 'p' ? 'pcru' : 'cru');
      return s.estado[k] ? P.estado(k, s.estado[k]) : k;
    });

  const semAcento = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const moldura = (corpo: string) =>
    '<svg class="passo" viewBox="-110 -100 220 200" aria-hidden="true" focusable="false">' +
    `${madeira}${corpo}</svg>`;

  const MODELA = /modele|faça bolinh|bolinhas/;
  const MASSA = ['moida', 'lentilha', 'grao', 'sardinha', 'banana', 'aveia'];
  const FORA_DA_MASSA = ['pao', 'paof', 'salada', 'tomate', 'arroz', 'iogurte', 'mussarela'];

  /* junta o que foi modelado numa chave só, para aparecer como bolinhos */
  const modelar = (s: ReceitaEmPassos) => {
    const massa = MASSA.find(k => s.dentro.includes(k));
    if (!massa) return;
    s.absorvidos = s.dentro.filter(k => !FORA_DA_MASSA.includes(k));
    s.bolo = massa;
  };

  const modelados = (lista: string[], s: ReceitaEmPassos) => {
    if (!s.bolo) return chaves(lista, s);
    const resto = lista.filter(k => !s.absorvidos.includes(k));
    const temMassa = lista.some(k => s.absorvidos.includes(k));
    return [...(temMassa ? [P.estado(s.bolo, 'bolo')] : []), ...chaves(resto, s)];
  };

  const BATE_OVO = /^bata\b.*\bovos?\b|ovos batidos/;
  /* massa misturada no pote: o ovo vai junto com a aveia ou a sardinha */
  const MASSA_CRUA = /^misture\b(?=.*\bovos?\b)(?=.*(aveia|sardinha))/;
  const MEXE_OVO = /mexa os ovos|ovos e mexa/;
  const AO_FOGO = /doure|\basse\b|frigideira|^mexa|tampe|frite|micro-ondas/;
  /* o que entra na massa e some nela depois de ir ao fogo */
  const NA_MASSA = ['leite', 'aveia', 'tapioca'];

  /* ovo batido não volta a ser ovo inteiro: vira omelete, mexido ou a própria massa */
  const baterOvos = (s: ReceitaEmPassos, t: string, nome: string) => {
    if (MEXE_OVO.test(t)) {
      s.ovo = 'mexido';
      return;
    }
    if (BATE_OVO.test(t) || MASSA_CRUA.test(t)) {
      s.ovo = 'batido';
      s.massa = NA_MASSA.filter(k => NOMES[k].test(t));
      /* a banana amassada antes também faz parte da massa */
      if (/panqueca|caneca/i.test(nome)) s.massa.push('banana');
      if (/^(bata|misture)/.test(t)) return;
    }
    if (/^molhe/.test(t)) s.molhou = true;
    if (s.ovo === 'batido' && AO_FOGO.test(t)) s.ovo = /^mexa/.test(t) ? 'mexido' : 'pronto';
  };

  /* nestes o ovo é a massa: depois do fogo vira um disco assado */
  const EM_DISCO = /crepioca|panqueca|torta|caneca/i;

  /* sobre = o disco já está por baixo (prato pronto) ou fora da panela (recheio) */
  const comOvos = (lista: string[], s: ReceitaEmPassos, nome: string, sobre: boolean) => {
    /* o que foi modelado no bolinho não volta à parte na hora de servir */
    if (sobre) lista = lista.filter(k => k === s.bolo || !s.absorvidos.includes(k));
    else if (s.absorvidos.includes('ovo')) return lista;
    if (!s.ovo) return lista;
    const sem = lista.filter(k => !s.massa.includes(k));
    if (s.ovo === 'batido') return sem.map(k => (k === 'ovo' ? P.estado(k, 'batido') : k));
    /* a rabanada é o pão: o ovo e o leite ficaram dentro dele */
    const disco = EM_DISCO.test(nome);
    if (s.molhou || (disco && sobre)) return sem.filter(k => k !== 'ovo');
    const pronto = disco ? 'disco' : s.ovo === 'mexido' ? 'mexido' : 'omelete';
    return sem.map(k => (k === 'ovo' ? pronto : k));
  };

  /* o prato pronto, com os cortes feitos e os temperos que a legenda cita */
  const servir = (nome: string, todos: string, t: string, s: ReceitaEmPassos, r: Sorteio) => {
    /* o frango que a receita desfiou não volta inteiro na hora de servir */
    const ing = todos.split(' ').map(k => (s.desfiado && k === 'frango' ? 'desfiado' : k));
    const lista = comOvos(ing, s, nome, true).map(k =>
      s.estado[k] && k !== s.bolo ? P.estado(k, s.estado[k]) : k,
    );
    /* no preparo, o prato pronto é mais um passo */
    return P.svg(nome, lista.join(' '))
      .replace('class="prato"', 'class="passo"')
      .replace('</svg>', `${util.temperos(t, r)}</svg>`);
  };

  /* passos em que o sanduíche ou a tapioca já aparecem montados */
  const MONTA = /^(monte|recheie|abra|dobre|cubra|passe .*no pão)\b/;
  const CORTADO = ['fatie', 'lave', 'grelhe', 'asse'];

  /* a cena depende também de onde a comida estava no passo anterior */
  const ajustarCena = (cena: string, t: string, antes: string, s: ReceitaEmPassos) => {
    const junta = /^(junte|misture)\b/.test(t);
    if (junta && antes === 'liquidificador' && !/liquidificador/.test(t)) return 'finalize';
    /* a água já está na panela: a jarra só volta se o passo falar nela */
    if (junta && cena === 'agua' && !/água/.test(t)) return 'cozinhe';
    if (/^junte/.test(t) && CORTADO.includes(antes)) return s.panela ? 'cozinhe' : 'monte';
    if (cena === 'monte' && /camadas/.test(t)) return 'finalize';
    if (/^bata os? ovos? .*leite/.test(t)) return 'bata';
    if (antes === 'forma' && cena === 'monte') return 'forma';
    /* regar ou quebrar ovos sobre o molho não muda a vasilha de lugar */
    const naPanela = /^regue|^quebre os ovos sobre/.test(t);
    if (naPanela && cena === 'monte' && NO_FOGO.test(antes || '')) return antes;
    /* quem entra numa panela tampada precisa aparecer: abre a panela */
    if (cena === 'pressao' && !/pressão/.test(t)) return 'cozinhe';
    return cena;
  };

  /* o sanduíche não leva o que só aparece na hora de servir ao lado */
  const dentroDoPao = (frases: string[], ing: string[]) => {
    const lado = frases.filter(f => /\bsirva\b/i.test(f) && !MONTA.test(f.toLowerCase()));
    const resto = frases.filter(f => !lado.includes(f));
    const achou = (lista: string[], k: string) =>
      lista.some(f => citados(f.toLowerCase(), [k]).length);
    return ing.filter(k => !achou(lado, k) || achou(resto, k));
  };

  P.passos = (preparo: string, ingredientes: string, nome: string) => {
    const ing = ingredientes.split(' ').filter(k => k !== 'azeite' && peca[k]);
    const r = sorteio(nome);
    const escala = ing.length <= 2 ? 1.5 : ing.length === 3 ? 1.2 : 0.95;
    const frases = separar(preparo);
    const s = {
      dentro: [] as string[],
      massa: [] as string[],
      oleo: false,
      vermelho: false,
      cheiro: false,
      escala,
    } as ReceitaEmPassos;
    Object.assign(s, { cru: cruas(frases, ing), estado: {}, absorvidos: [] });
    return frases.map(texto => {
      const t = texto.toLowerCase();
      const antes = s.cena;
      const noFogo = NO_FOGO.test(antes || '');
      Object.assign(s.estado, cortes(t, ing, noFogo));
      baterOvos(s, t, nome);
      /* sai da panela para desfiar: guarda o que ficou lá */
      if (/^desfie/.test(t) && noFogo) s.guardado = s.dentro;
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
      cena = ajustarCena(cena, t, antes!, s);
      /* só fica na panela o que se amassa dentro do caldo */
      if (/^amasse/.test(t) && noFogo && /parte|caldo/.test(t)) cena = 'finalize';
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
      if (s.guardado && NO_FOGO.test(cena)) {
        s.dentro = [...new Set([...s.dentro, ...s.guardado])];
        s.guardado = null;
      }
      /* só o alho na panela: os outros ingredientes ainda não entraram */
      if (/^(refogue|doure) o alho/.test(t) && !novos.length) s.dentro = [];
      s.panela ||= NO_FOGO.test(cena);
      if (MODELA.test(t)) modelar(s);
      s.cena = cena;
      s.desfiado ||= /desfi/.test(t);
      s.oleo ||= /óleo|azeite/.test(t);
      s.vermelho ||= /colorau|extrato|molho de tomate/.test(t);
      s.cheiro ||= /cheiro-verde/.test(t);
      const como = s.desfiado ? `${t} desfiado` : t;
      const mostra = s.dentro.slice(0, 6);
      /* batendo, o ovo ainda aparece inteiro na tigela */
      const naTigela = BATE_OVO.test(t) && ['bata', 'liquidificador'].includes(cena);
      /* banana fatiada segue em rodelas nos passos seguintes */
      s.fatiou ||= /^fatie a banana/.test(t);
      const vistos = preparado(mostra, s.fatiou ? `${como} rodelas` : como);
      /* milho cozido é a espiga, como no prato pronto */
      const itens = /milho cozido/i.test(nome)
        ? vistos.map((k: string) => (k === 'milho' ? 'espiga' : k))
        : vistos;
      const visivel = {
        ...s,
        dentro: modelados(naTigela ? itens : comOvos(itens, s, nome, /^refogue/.test(t)), s),
      };
      /* bolinhos não são mexidos com a colher */
      const desenho = s.bolo && cena === 'refogue' ? cenas.doure : cenas[cena];
      const jarra = desenho === cenas.agua || desenho === cenas.hidrate;
      const potes = cena === 'lave' ? '' : util.temperos(t, r, jarra ? 1 : 0);
      return {
        texto,
        svg: moldura(desenho(visivel, r) + potes),
        mostra,
      };
    });
  };
})();
