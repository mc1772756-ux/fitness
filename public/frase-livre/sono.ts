// Frase livre: como foi a noite e quantas horas. Puro.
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
    onze: 11,
    doze: 12,
  };
  const N = '\\d+(?:\\.\\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze';
  const num = (s: string) => NUM[s] ?? +s;
  const HORA = '(?:h|hs|hrs|horas?)';
  const MEIA = '(?: ?(30|e meia|e meio))?';
  const HORAS = [
    new RegExp(
      `\\bdormi(?: (?:so|umas|apenas|cerca de|tipo|por|quase|somente|mais ou menos|umas boas|` +
        `no maximo|pouco mais de|em torno de|na faixa de))* (${N}) ?${HORA}${MEIA}\\b`,
    ),
    new RegExp(`\\b(${N}) ?${HORA}${MEIA} de sono\\b`),
  ];
  const DAS = new RegExp(
    `\\bdormi (?:de|das|da) (\\d{1,2}) ?(?:h|horas)? (?:as|ate as?|a) (\\d{1,2}) ?(?:h|horas)?\\b`,
  );
  const MAL = new RegExp(
    '\\b(noite (ruim|pessima|horrivel|terrivel|mal dormida|em claro|em branco)|' +
      'sono (foi |estava |eh )?(muito )?(ruim|pessimo|horrivel|picado)|insonia|virei a noite|preguei o olho|' +
      'rolei na cama|sono (anda|esta) (uma )?(bagunca|merda|ruim)|acordo toda hora|' +
      '(nao|nem) (estou |to )?consegu\\w+ (voltar a )?dormir|mal dormi|' +
      'quase nao dormi|sem dormir|passei a noite (acordad[oa]|em claro)|' +
      'acordei (varias|muitas|um monte de) vezes|(nao|nem) consegui (dormir|pregar)|' +
      '(nao|nem) dormi( (direito|bem|nada|quase nada|quase|um pingo))?$|' +
      '(nao|nem) dormi (direito|bem|nada)|' +
      'dormi( (muito|super|bem|tao|meio))? (mal|pouco|pouquinho|pessimo|pessimamente|' +
      'horrivel|porcamente|quase nada|nada))\\b',
  );
  const MEDIO = /\b(dormi (mais ou menos|razoavel|meia boca)|noite mais ou menos|sono meia boca)\b/;
  const BEM = new RegExp(
    '\\b(dormi( (muito|super|bem|tao|bastante))? (bem|otimo|otimamente|gostoso|tranquil[oa]|' +
      'que nem (uma )?pedra|feito (uma )?pedra|como (uma )?pedra|como um anjo|igual um anjo|' +
      'a noite toda|direitinho|direito)|noite (boa|otima|tranquila|maravilhosa|bem dormida)|' +
      'sono (bom|otimo)|acordei disposta|acordei disposto|acordei( bem| super)? descansad[oa]|(nao|nem) dormi mal)\\b',
  );

  const cabe = (h: number) => h >= 1 && h <= 14;

  function horas(t: string) {
    for (const re of HORAS) {
      const m = re.exec(t);
      if (m) return num(m[1]) + (m[2] ? 0.5 : 0);
    }
    const d = DAS.exec(t);
    return d ? (+d[2] - +d[1] + 24) % 24 : 0;
  }

  function sono(t: string): Fato | null {
    /* "não dormi 4 horas": dormiu menos, sem dizer quanto */
    const nega = /\b(nao|nem) (\w+ )?dormi (\w+ )?\d/.test(t);
    if (nega) return { tipo: 'sono', como: 'mal' };
    const h = horas(t);
    if (h && cabe(h)) return { tipo: 'sono', h };
    if (/\b(nao|nem) dormi mal\b/.test(t)) return { tipo: 'sono', como: 'bem' };
    if (MEDIO.test(t)) return { tipo: 'sono', como: 'medio' };
    if (MAL.test(t)) return { tipo: 'sono', como: 'mal' };
    if (BEM.test(t)) return { tipo: 'sono', como: 'bem' };
    return null;
  }

  window.FraseSono = { sono };
})();
