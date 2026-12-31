// Frase livre: transforma cada pedaço num fato. Na dúvida, não é fato. Puro.
(() => {
  const OUTRO = new RegExp(
    '\\b(meu|minha) (filh\\w+|marido|esposa|mulher|mae|pai|amig\\w+|chefe|irm\\w+|namorad\\w+|' +
      'av[oa]|vizinh\\w+|cachorro|gato)\\b|' +
      '\\b(o|a) (cachorro|gato|bebe|vizinh\\w+|filh\\w+|' +
      'amig\\w+|chefe|mae|pai|marido|esposa)\\b|' +
      '\\b(ele|ela|eles|elas|alguem)\\b|' +
      '\\b(dormiu|comeu|bebeu|tomou|almocou|jantou|treinou|malhou|pulou|acordou|correu)\\b',
  );
  /* notícia, conselho, dúvida ou vontade: nada disso aconteceu */
  const NAO_FOI = new RegExp(
    '\\bse (eu )?\\w+r\\b|^se |\\b(vou|vamos|irei|quero|queria|preciso|devia|deveria|posso|pretendo|' +
      'acho que|li que|diz que|dizem|noticia|amanha)\\b|' +
      '^(quanto|quantos|quantas|qual|como|quando|onde|por ?que|o que|oq)\\b|' +
      '\\b(engorda|emagrece|faz mal|faz bem)\\b',
  );
  const NEGA = /\b(nao|nem|nunca|sem|parei de)\b/;
  const VERBO = new RegExp(
    '\\b(comi|comemos|almocei|jantei|lanchei|merendei|tomei|bebi|belisquei|rangamos|rangar|' +
      'rango|mandei ver|lanche)\\b',
  );
  const REFEICAO: [RegExp, number][] = [
    [/\b(cafe da manha|no cafe|desjejum)\b/, 0],
    [/\b(almoco|almocei|almocar)\b/, 1],
    [/\b(lanche|lanchei|merendei|lanchar)\b/, 2],
    [/\b(jantar|jantei|janta)\b/, 3],
  ];
  const NUM: Record<string, number> = {
    um: 1,
    uma: 1,
    dois: 2,
    duas: 2,
    tres: 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
    oito: 8,
    nove: 9,
    dez: 10,
  };
  const N = '\\d+(?:\\.\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez';
  const num = (s: string) => NUM[s] ?? +s;
  const SO_COPOS = new RegExp(`^(uns |umas )?(${N}) copos?( de agua)?$`);
  const PARTE = new RegExp(
    '\\b(joelho|ombro|costas|lombar|quadril|tornozelo|punho|cotovelo|pescoco|canela|panturrilha|pe)s?\\b',
  );

  const refeicaoDe = (t: string) => REFEICAO.find(([re]) => re.test(t))?.[1];

  function sono(t: string): Fato | null {
    const h = new RegExp(
      `\\bdormi(?: so| umas| apenas| cerca de| tipo)? (${N}) ?(h|hs|hrs|horas?)\\b`,
    ).exec(t);
    if (h && num(h[1]) >= 1 && num(h[1]) <= 14) return { tipo: 'sono', h: num(h[1]) };
    if (/\b(noite (ruim|pessima|horrivel)|insonia|virei a noite|preguei o olho)\b/.test(t))
      return { tipo: 'sono', como: 'mal' };
    if (/\b(nao|nem) dormi (direito|bem|nada)\b|\bdormi (mal|pouco|muito mal|pessimo)\b/.test(t))
      return { tipo: 'sono', como: 'mal' };
    if (/\b(dormi mais ou menos)\b/.test(t)) return { tipo: 'sono', como: 'medio' };
    if (/\b(dormi (muito )?bem|noite (boa|otima)|dormi que nem pedra)\b/.test(t))
      return { tipo: 'sono', como: 'bem' };
    return null;
  }

  function agua(t: string): Fato | null {
    if (!/\bagua\b/.test(t) || !/\b(bebi|tomei|bebendo)\b|\b(copo|litro|garrafa)/.test(t))
      return null;
    if (NEGA.test(t)) return null;
    const m = new RegExp(`\\b(${N}|meio|meia) (copos?|litros?|garrafas?|garrafinhas?)\\b`).exec(t);
    if (!m) return { tipo: 'agua', n: 1 };
    const q = /mei[oa]/.test(m[1]) ? 0.5 : num(m[1]);
    const um = m[2].startsWith('litro') ? 4 : m[2].startsWith('garraf') ? 2 : 1;
    const n = Math.round(q * um);
    return n > 0 && n <= 20 ? { tipo: 'agua', n } : null;
  }

  const CANSADO = new RegExp(
    '\\b(cansad[oa]|cansaco|exaust[oa]|quebrad[oa]|sem energia|acabad[oa]|(?<!carne )moid[oa]|' +
      'so o po|morto de)\\b',
  );
  const TREINEI = new RegExp(
    '\\b(treinei|malhei|fiz (o |meu )?treino|fiz (a )?(academia|caminhada|musculacao)|' +
      'fui (na|a|pra) academia|caminhei|corri|dei uma corrida|puxei ferro|pedalei|nadei|' +
      'fiz (\\d+ min(utos)? de )?(bike|pilates|yoga|esteira))\\b',
  );

  const PULOU = new RegExp(
    '\\b(nao (almocei|jantei|lanchei|tomei cafe)|' +
      'pulei (o |a )?(almoco|jantar|janta|cafe|lanche)|fiquei sem (almocar|jantar|lanchar)|' +
      'sem (janta|jantar|almoco))',
  );
  const CONVERSA = new RegExp(
    '\\b(belisquei|lanchei|merendei|bati um rango de|bati um|rango de|mandei ver no|' +
      'mandei ver na|fiz um lanche|rangamos|hoje|ontem|um pouco de)\\b',
    'g',
  );

  /* os fatos de um pedaço que não é comida */
  function outros(t: string): Fato[] {
    const l: Fato[] = [];
    const pulou = PULOU.exec(t);
    if (pulou) {
      const x = pulou[0];
      const i = /almoc/.test(x) ? 1 : /jant/.test(x) ? 3 : /lanch/.test(x) ? 2 : 0;
      l.push({ tipo: 'pulou', i });
      return l;
    }
    const s = sono(t);
    if (s) l.push(s);
    const a = agua(t);
    if (a) l.push(a);
    if (CANSADO.test(t) && !/\b(nao|nem) \w+ (cansad|exaust)|\b(nao|nem) (cansad|exaust)/.test(t))
      l.push({ tipo: 'cansaco' });
    if (TREINEI.test(t) && !NEGA.test(t)) l.push({ tipo: 'treino' });
    const p = PARTE.exec(t);
    if (p && /\b(dor|doi|doendo|doeu|dolorid[oa]|machuquei)\b/.test(t) && !NEGA.test(t))
      l.push({ tipo: 'dor', parte: p[1] });
    if (
      /\b(me atrasei|atrasei|cheguei tarde|cheguei atrasad[oa]|estou atrasad[oa])\b/.test(t) &&
      !NEGA.test(t)
    )
      l.push({ tipo: 'atraso' });
    return l;
  }

  /* "arroz feijao e bife" sem vírgula: corta antes de cada alimento conhecido seguinte */
  function alimentos(t: string) {
    const nomes = window.Fala.APELIDOS.map(a => a[0]).sort((a, b) => b.length - a.length);
    const achados: number[] = [];
    let resto = ` ${t} `;
    for (const n of nomes) {
      const re = new RegExp(` ${n.split(' ').join('(?:s|es)? (?:de )?')}(?:s|es)?(?= )`, 'g');
      let m;
      while ((m = re.exec(resto))) {
        achados.push(m.index);
        resto =
          resto.slice(0, m.index) + ' '.repeat(m[0].length) + resto.slice(m.index + m[0].length);
      }
    }
    if (achados.length < 2) return [t];
    achados.sort((a, b) => a - b);
    const texto = ` ${t} `;
    const antes = new RegExp(
      `((?: (?:${N}|meio|meia|colheres?|de|copos?|fatias?|pratos?|g|gramas?))*)$`,
    );
    const cortes = achados.slice(1).map(i => i - (antes.exec(texto.slice(0, i))?.[1].length || 0));
    return [0, ...cortes].map((c, i) => texto.slice(c, cortes[i] ?? texto.length).trim());
  }

  function comida(t: string): Fato[] {
    const limpo = t
      .replace(/\b(cafe da manha|no cafe|no almoco|no jantar|no lanche|na janta)\b/g, ' ')
      .replace(CONVERSA, ' ')
      .replace(/\bpao de sal\b/g, 'pao');
    return alimentos(limpo.replace(/\s+/g, ' ').trim()).flatMap(x =>
      window.Fala.interpretar(x).itens.map(item => ({ tipo: 'comida' as const, item })),
    );
  }

  /* só alimentos e quantidades no pedaço: "arroz, feijão e bife" */
  function soComida(t: string) {
    const r = window.Fala.interpretar(t);
    return r.itens.length > 0 && !r.naoAchei.length && t.split(' ').length <= 4;
  }

  function ler(texto: string, agora: Date): Leitura {
    const S = window.FraseSeparar;
    const e = window.Perguntas?.entender(texto);
    const trava = e?.trava;
    const l: Leitura = { fatos: [], sobrou: [], ...(trava ? { trava } : {}) };
    if (trava == 'crise' || trava == 'mal') return l;
    let ontem = false,
      comendo = false,
      outro = false,
      nao = false;
    for (const f of S.frases(texto)) {
      if (f.pergunta) continue;
      comendo = outro = nao = false;
      for (const t of f.partes) {
        /* depois de "se eu", "quero", "vou": o resto da frase é o mesmo assunto */
        if (NAO_FOI.test(t)) {
          if (!/\bme atrasei\b/.test(t)) break;
        }
        if (
          /\b(anteontem|semana passada|mes passado|segunda|terca|quarta|quinta|sexta|sabado|domingo)\b/.test(
            t,
          )
        ) {
          l.antigo = true;
          continue;
        }
        if (OUTRO.test(t)) outro = true;
        else if (
          /\b(eu|comi|almocei|jantei|tomei|bebi|dormi|treinei|estou|acordei|fiz|fui)\b/.test(t)
        )
          outro = false;
        if (outro) continue;
        /* "tomei água de manhã e de tarde, uns 3 copos" */
        const depois = SO_COPOS.exec(t);
        const ultima = l.fatos.find(x => x.tipo == 'agua');
        if (depois && ultima) {
          ultima.n = num(depois[2]);
          continue;
        }
        if (/\bontem\b/.test(t)) ontem = true;
        if (/\bhoje\b/.test(t)) ontem = false;
        /* remédio não é anotado nem comentado */
        if (
          /\b(remedio|comprimido|capsula|dose|insulina|metformina|losartana|dipirona|paracetamol|ibuprofeno)\b/.test(
            t,
          )
        )
          continue;
        const fora = outros(t);
        if (fora.length) {
          /* de ontem só dá para anotar comida, água e treino; "dormi mal" é a noite de agora */
          const vale = fora.filter(x => !ontem || !['cansaco', 'pulou'].includes(x.tipo));
          if (vale.length < fora.length) l.antigo = true;
          l.fatos.push(
            ...vale.map(x => (ontem && ['treino', 'agua'].includes(x.tipo) ? { ...x, ontem } : x)),
          );
          if (fora.some(x => x.tipo != 'agua')) comendo = false;
          if (!VERBO.test(t) || fora.some(x => x.tipo == 'pulou')) continue;
        }
        const verbo = VERBO.test(t);
        if (NEGA.test(t)) {
          nao = !/\bsem\b/.test(t);
          if (nao) continue;
        }
        if (verbo) {
          comendo = true;
          nao = false;
        }
        if (nao) continue;
        const semAgua = t.replace(/(\S+ )?(copos?|litros?|garrafas?)? ?(de )?agua\b/g, ' ').trim();
        const temRef = refeicaoDe(t) !== undefined;
        const lista = f.partes.every(
          p => soComida(p) || /\bno (almoco|jantar|lanche|cafe)\b/.test(p),
        );
        if (!comendo && !temRef && !lista) {
          if (!fora.length) l.sobrou.push(t);
          continue;
        }
        const itens = comida(semAgua);
        if (!itens.length) {
          if (!fora.length) l.sobrou.push(t);
          continue;
        }
        const i = refeicaoDe(t) ?? refeicaoDe(f.partes.join(' '));
        l.fatos.push(
          ...itens.map(x => ({ ...x, i: i ?? maisPerto(agora), ...(ontem ? { ontem } : {}) })),
        );
        comendo = true;
      }
    }
    /* o mesmo fato dito duas vezes vale uma; comida pode repetir */
    const vistos = new Set<string>();
    l.fatos = l.fatos.filter(x => {
      const k = x.tipo == 'comida' ? '' : JSON.stringify(x);
      return !k || (!vistos.has(k) && !!vistos.add(k));
    });
    return l;
  }

  function maisPerto(agora: Date) {
    const m = agora.getHours() * 60 + agora.getMinutes();
    const horas = [450, 750, 960, 1200];
    return horas.reduce((a, h, i) => (Math.abs(h - m) < Math.abs(horas[a] - m) ? i : a), 0);
  }

  window.FraseLivre = { ler } as ModFraseLivre;
})();
