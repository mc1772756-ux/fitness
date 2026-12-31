// Frase livre: transforma cada pedaço num fato. Na dúvida, não é fato. Puro.
(() => {
  const GENTE =
    'filh\\w+|marido|esposa|mulher|mae|pai|amig\\w+|chefe|irm\\w+|namorad\\w+|av[oa]|vizinh\\w+|' +
    'cachorro|gato|tia|tio|sobrinh\\w+|cunhad[oa]s?|' +
    'genro|nora|parente\\w*|familia|prim\\w+|sogr\\w+|net[oa]s?|colega|bebe|crianca\\w*|menin[oa]s?';
  const OUTRO = new RegExp(
    `\\b(meu|minha|meus|minhas) (${GENTE})\\b|` +
      `\\b(o|a|os|as) (${GENTE}|pessoal|galera|povo)\\b|` +
      '\\b(ele|ela|eles|elas|alguem)\\b|^((hoje|oi|entao|nossa|ai) )?(o|a) (?!gente|academia|' +
      'sono|corpo|ombro|joelho)' +
      '\\w+ (esta|estava) (muito |bem )?(cansad|exaust|doente|com |gripad|mal\\b)|' +
      '\\b(dormiu|comeu|bebeu|tomou|almocou|jantou|lanchou|treinou|malhou|pulou|acordou|correu|' +
      'caminhou|dormiram|comeram|beberam|almocaram|jantaram|treinaram|acordaram)\\b',
  );
  const JUNTO = new RegExp(`\\bcom (o |a |os |as )?((meu|minha|meus|minhas) )?(${GENTE})\\b`, 'g');
  const EU = new RegExp(
    '\\b(eu|comi|almocei|jantei|tomei|bebi|dormi|treinei|malhei|caminhei|corri|estou|acordei|' +
      'fiz|fui|pulei|esqueci|fiquei|devorei|treino (pago|feito))\\b',
  );
  /* notícia, conselho, dúvida ou vontade: nada disso aconteceu */
  const NAO_FOI = new RegExp(
    '\\bse (eu )?\\w+r\\b|^se |\\b(vou|vamos|irei|quero|queria|preciso|devia|deveria|posso|' +
      'pretendo|' +
      'tenho que|tem que|cansei de|enjoei de|acho que|li que|diz que|dizem|noticia|amanha|semana que vem|pensando em|' +
      'gostaria|quem me dera|se pudesse|talvez|sera que|nao sei se)\\b|' +
      '^(quanto|quantos|quantas|qual|como|quando|onde|por ?que|o que|oq|pode|devo|da pra|vale|' +
      'e bom|e ruim)\\b|' +
      '\\b(engorda|emagrece|faz mal|faz bem)\\b',
  );
  const NEGA = /\b(nao|nem|nunca|sem|parei de)\b/;
  const VERBO = new RegExp(
    '\\b(comi|comemos|almocei|almocamos|jantei|jantamos|lanchei|merendei|tomei|tomamos|bebi|' +
      'belisquei|rangamos|rangar|rango|mandei|devorei|tracei|papei|detonei|bati um|comendo|' +
      'tomando|lanche)\\b',
  );
  const REFEICAO: [RegExp, number][] = [
    [/\b(cafe da manha|no cafe|desjejum)\b/, 0],
    [/\b(almoco|almocei|almocar)\b/, 1],
    [/\b(lanche|lanchei|merendei|lanchar)\b/, 2],
    [/\b(jantar|jantei|janta)\b/, 3],
  ];
  const N = '\\d+(?:\\.\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez';
  const NUM = 'um uma dois duas tres quatro cinco seis sete oito nove dez'.split(' ');
  const VALOR = [1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const num = (s: string) => (NUM.includes(s) ? VALOR[NUM.indexOf(s)] : +s);
  const SO_COPOS = new RegExp(`^(uns |umas )?(${N}) copos?( de agua)?$`);

  const refeicaoDe = (t: string) => REFEICAO.find(([re]) => re.test(t))?.[1];

  const CONVERSA = new RegExp(
    '\\b(belisquei|lanchei|merendei|bati um rango de|bati um|rango de|mandei ver no|' +
      'mandei ver na|mandei|devorei|tracei|papei|detonei|fiz um lanche|rangamos|hoje|ontem|' +
      'um pouco de)\\b',
    'g',
  );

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
      .replace(/\bpao de sal\b/g, 'pao')
      /* "arroz sem feijao": o que vem depois de "sem" não foi comido */
      .replace(/\bsem \w+/g, ' ');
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
    /* o alerta vale também para o texto já sem abreviação e erro */
    const e = window.Perguntas?.entender(texto);
    const e2 = window.Perguntas?.entender(S.limpo(texto));
    const grave = [e, e2].find(x => x?.trava == 'crise' || x?.trava == 'mal');
    const trava = grave?.trava || e?.trava || e2?.trava;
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
        /* "tem churrasco, mas não vou" */
        if (/^nao (vou|irei|posso ir)$/.test(t) && l.fatos.at(-1)?.tipo == 'evento') l.fatos.pop();
        if (OUTRO.test(t.replace(JUNTO, ' '))) outro = true;
        else if (EU.test(t)) outro = false;
        const imp = evento(t, agora, outro);
        if (imp) {
          l.fatos.push({ tipo: 'evento', evento: imp });
          if (!VERBO.test(t)) continue;
        }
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
        if (outro) continue;
        /* "tomei água de manhã e de tarde, uns 3 copos" */
        const depois = SO_COPOS.exec(t);
        const ultima = l.fatos.find(x => x.tipo == 'agua');
        if (depois && ultima) {
          ultima.n = num(depois[2]);
          continue;
        }
        if (/\bontem\b/.test(t)) ontem = true;
        if (/\b(hoje|acordei|estou)\b/.test(t)) ontem = false;
        /* remédio não é anotado nem comentado */
        if (
          /\b(remedio|comprimido|capsula|dose|insulina|metformina|losartana|dipirona|paracetamol|ibuprofeno)\b/.test(
            t,
          )
        )
          continue;
        const fora = window.FraseSinais.sinais(t);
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
      /* um evento por tipo: "churrasco, festa" é um só */
      const k = x.tipo == 'comida' ? '' : x.tipo == 'evento' ? x.evento!.tipo : JSON.stringify(x);
      return !k || (!vistos.has(k) && !!vistos.add(k));
    });
    return l;
  }

  /* "sábado tem churrasco": só o que é de hoje em diante e da própria pessoa */
  function evento(t: string, agora: Date, outro: boolean) {
    const d2 = (n: number) => String(n).padStart(2, '0');
    const hoje = `${agora.getFullYear()}-${d2(agora.getMonth() + 1)}-${d2(agora.getDate())}`;
    /* "gripado desde ontem" é de agora; o que "foi" já passou */
    const u = t.replace(/\bdesde \w+/g, '').trim();
    const passou = new RegExp(
      '\\b(ontem|anteontem|fui|comi|jantei|almocei|dancei|dera|pudesse|passad[oa]|foi|teve|era|' +
        'atras\\w*|ele|ela|eles|elas)\\b',
    );
    if (passou.test(u)) return null;
    /* "amanhã é churrasco", "dia corrido": dizem o dia, mas não "vou" nem "tem" */
    const marca = /\b(corrid[oa]|correria|marcado|amanha|hoje|sabado|domingo|sexta)\b/.test(u);
    const imp =
      window.Imprevistos?.achar(u, hoje) ||
      (marca ? window.Imprevistos?.achar(`tem ${u}`, hoje) : null);
    if (!imp || (imp.de && imp.de < hoje)) return null;
    /* caminhada na praia não é viagem */
    if (imp.palavra == 'praia' && !/\b(vou|indo|vamos)\b/.test(u)) return null;
    /* "não vou ao churrasco" e "não tem reunião" não são imprevisto */
    const resto = u.replace(/\bnao (vou poder|vou conseguir|posso)\b|\bsem academia\b/g, ' ');
    if (NEGA.test(resto)) return null;
    if (outro && imp.tipo != 'festa') return null;
    return imp;
  }

  function maisPerto(agora: Date) {
    const m = agora.getHours() * 60 + agora.getMinutes();
    const horas = [450, 750, 960, 1200];
    return horas.reduce((a, h, i) => (Math.abs(h - m) < Math.abs(horas[a] - m) ? i : a), 0);
  }

  window.FraseLivre = { ler } as ModFraseLivre;
})();
