// Frase livre: água, cansaço, treino, dor, refeição pulada e atraso. Na dúvida, não é fato. Puro.
(() => {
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
  const NEGA = /\b(nao|nem|nunca|sem|parei de)\b/;
  const juntar = (l: string[]) => new RegExp(`\\b(${l.join('|')})\\b`);

  /* copos de 250 ml */
  const COPOS: [RegExp, number][] = [
    [/^copos?$/, 1],
    [/^(litros?|l)$/, 4],
    [/^(garrafas?|garrafinhas?)$/, 2],
  ];
  const MEDIDA = new RegExp(
    `\\b(${N}|meio|meia) ?(copos?|litros?|l|garrafas?|garrafinhas?)\\b( e (meio|meia))?`,
  );

  function agua(t: string): Fato | null {
    if (/\bagua de coco\b|\b(nao|nem|nunca)\b|\bsem (\w+ )?agua\b/.test(t)) return null;
    if (/\b(meta|tenho que|tem que|por dia)\b/.test(t)) return null;
    if (!/\baguas?\b/.test(t)) return null;
    if (!/\b(bebi|tomei|bebendo|tomando|virei|mandei|matei)\b|\b(copo|litro|garrafa|ml\b)/.test(t))
      return null;
    const ml = /\b(\d+) ?ml\b/.exec(t);
    const m = MEDIDA.exec(t);
    let n: number;
    if (ml) n = Math.max(1, Math.round(+ml[1] / 250));
    else if (m) {
      const q = /mei[oa]/.test(m[1]) ? 0.5 : num(m[1]);
      n = Math.round((q + (m[3] ? 0.5 : 0)) * COPOS.find(([re]) => re.test(m[2]))![1]);
    } else {
      const solto = new RegExp(`\\b(${N}) (de )?aguas?\\b`).exec(t);
      n = solto ? num(solto[1]) : 1;
    }
    return n > 0 && n <= 20 ? { tipo: 'agua', n } : null;
  }

  const CANSADO = juntar([
    'cansad[oa]',
    'cansadissim[oa]',
    'zero (energia|disposicao)',
    'cansaco',
    'canseira',
    'cansei(?! de )',
    'exaust[oa]',
    'esgotad[oa]',
    'fadiga',
    'sem (energia|pique|forcas?|disposicao|animo)',
    'so o po(?! de )',
    '(estou|estava) sem gas',
    'so a capa',
    'um caco',
    'no bagaco',
    'morto de (cansaco|sono)',
    'morta de (cansaco|sono)',
    'com (muito |tanto )?sono',
  ]);
  /* "quebrado" e "morto" só contam quando é a pessoa falando de si */
  const ASSIM = '(quebrad[oa]|acabad[oa]|destruid[oa]|pregad[oa]|moid[oa]|mort[oa])(?! de )';
  const MUITO = '((muito|super|meio|tod[oa]|bem|tao|completamente) )?';
  const DE_SI = new RegExp(
    `\\b(estou|estava|acordei|fiquei|cheguei|me sinto|sai|voltei|corpo) ${MUITO}${ASSIM}|` +
      `^(hoje )?${MUITO}${ASSIM}( hoje)?$`,
  );
  const NAO_CANSADO = /\b(nao|nem|sem) (\w+ )?(cansad|exaust|cansaco|cansei|canseira)/;

  const ESPORTE =
    '(treino|treininho|exercicios?|academia|caminhada|musculacao|corrida|natacao|pilates|yoga|' +
    'crossfit|funcional|aerobico|cardio|abdomina(l|is)|flexo?(ao|es)|agachamentos?|zumba|spinning|' +
    '(perna|peito|bracos?)(?! (de|ao|a|no|assad|grelhad|cozid|frit))|bike|esteira|eliptico)';
  const AULA =
    '(danca|pilates|yoga|musculacao|natacao|zumba|hidroginastica|spinning|crossfit|funcional)';
  const TREINEI = juntar([
    'treinei',
    'malhei',
    'caminhei',
    'pedalei',
    'nadei',
    'corri(?! (pro|para|pra|atras|o risco))',
    'malhando hoje',
    'dei uma (corrida|caminhada|pedalada)',
    'puxei (ferro|peso)',
    `fiz (o |a |um |uma |meu |minha )?${ESPORTE}`,
    `fiz (${N}) ?(min|minutos?|km|series?)( de)? \\w+`,
    'fui (na|a|pra|para a) academia',
    `fui (na|no|a|pra|para a|ao) (aula de )?${AULA}`,
    `fiz (uma |um )?(sessao|aula|treino) de ${AULA}`,
    'fui (correr|caminhar|malhar|treinar|nadar|pedalar)',
    '(voltei|sai) da academia',
    `andei (${N}) ?(min|minutos?|km|hora)`,
    'andei de (bike|bicicleta)',
    'joguei (bola|futebol|volei|basquete|tenis|futsal)',
    'dancei',
    '(paguei|bati) o treino',
    'treino (esta )?(pago|feito|concluido|completo|ok)',
  ]);
  const PAGO = /^(hoje )?(esta |ja )?pago( hoje| viu)?$/;

  const PARTE =
    '(joelho|ombro|costas|lombar|quadril|tornozelo|punho|cotovelo|pescoco|canela|panturrilha|' +
    'coxa|perna|braco|virilha|nuca|coluna|cabeca|mao|pe|dente|barriga|garganta|estomago)s?';
  const DOI =
    '(dor|dores|doi|doem|doia|doendo|doeu|ralei|me matando|dolorid[oa]s?|machuquei|incomodando|' +
    'incomoda|incomodo|latejando|' +
    'inchad[oa]s?|torci|lesionei|travad[oa]s?|travou|travando)';
  const TEM_PARTE = new RegExp(`\\b${PARTE}\\b`);
  const TEM_DOR = new RegExp(`\\b${DOI}\\b`);
  const SAROU = /\b(melhorou|passou|sumiu|sarou|parou|nenhuma)\b/;

  const REF = '(almoc|jant|janta|lanch|cafe|merend)';
  const COMER = '(almocar|jantar|lanchar|merendar|tomar (o )?cafe( da manha)?)';
  const PULOU = juntar([
    '(nao|nem) (almocei|jantei|lanchei|merendei)',
    'nem (o )?(almoco|jantar) (eu )?consegui',
    '(nao|nem) tomei (o )?cafe( da manha)?',
    'pulei (o |a |meu |minha )?(almoco|jantar|janta|cafe( da manha)?|lanche)',
    `(fiquei|passei)( direto)? sem ${COMER}`,
    `esqueci (de )?${COMER}`,
    `(nao|nem) (consegui|deu tempo( de)?|deu pra|tive tempo (de|pra)) ${COMER}`,
    `sem tempo (de|pra) ${COMER}`,
    `sem ${COMER}`,
    'sem (janta|jantar|almoco)',
    '(nao|nem) comi( nada)? (no|na) (almoco|janta|jantar|cafe( da manha)?|lanche)',
    'cortei (o |a )?(almoco|jantar|janta|lanche|cafe)',
  ]);

  const ATRASO = juntar([
    '(me )?atrasei',
    'cheguei (muito |bem )?(tarde|atrasad[oa])',
    'estou (muito |super )?atrasad[oa]',
    'perdi a hora',
    'acordei (muito |bem )?(tarde|atrasad[oa])',
    'sai (muito |bem )?tarde (do|da)',
    'fiquei (pres[oa] )?no (transito|trabalho|servico) (ate tarde)?',
    'peguei (um |muito )?transito',
  ]);

  /* só vale o que não vem depois de "não", "sem"... */
  function afirmado(re: RegExp, t: string) {
    const m = re.exec(t);
    return !!m && !NEGA.test(t.slice(0, m.index));
  }

  function pulou(t: string): Fato | null {
    const x = PULOU.exec(t)?.[0];
    if (!x || !new RegExp(REF).test(x)) return null;
    /* "não almocei fora", "não jantei ainda": não é refeição pulada */
    const depois = t.slice(t.indexOf(x) + x.length);
    if (/^ (fora|ainda|em casa|muito|direito|bem|tanto)\b/.test(depois)) return null;
    const i = /almoc/.test(x) ? 1 : /jant/.test(x) ? 3 : /lanch|merend/.test(x) ? 2 : 0;
    return { tipo: 'pulou', i };
  }

  function cansado(t: string) {
    return (CANSADO.test(t) || DE_SI.test(t)) && !NAO_CANSADO.test(t);
  }

  function dor(t: string): Fato | null {
    const p = TEM_PARTE.exec(t);
    if (!p || !TEM_DOR.test(t) || SAROU.test(t) || !afirmado(TEM_DOR, t)) return null;
    return { tipo: 'dor', parte: p[1] };
  }

  /* os fatos de um pedaço que não é comida */
  function sinais(t: string): Fato[] {
    const l: Fato[] = [];
    /* quem pulou a refeição não fala de dor nem de sono no mesmo pedaço */
    const p = pulou(t);
    if (p) l.push(p);
    else {
      const s = window.FraseSono.sono(t);
      if (s) l.push(s);
      const a = agua(t);
      if (a) l.push(a);
      if (afirmado(TREINEI, t) || PAGO.test(t)) l.push({ tipo: 'treino' });
      const d = dor(t);
      if (d) l.push(d);
    }
    if (cansado(t)) l.push({ tipo: 'cansaco' });
    if (afirmado(ATRASO, t)) l.push({ tipo: 'atraso' });
    return l;
  }

  window.FraseSinais = { sinais };
})();
