// Frase livre: limpa o texto, desfaz abreviação e erro de digitação e separa em pedaços. Puro.
(() => {
  const semAcento = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  /* palavras que valem a pena adivinhar quando vêm com uma letra errada */
  const CONHECIDAS = (
    'dormi almocei jantei lanchei merendei treinei malhei caminhei pedalei pulei esqueci ' +
    'acordei atrasei cansado cansada canseira exausto esgotado insonia arroz feijao frango ' +
    'banana macarrao copos litros agua almoco jantar lanche treino academia caminhada ' +
    'musculacao joelho tornozelo cotovelo pescoco costas ombro lombar quadril doendo ' +
    'churrasco aniversario casamento viagem'
  ).split(' ');
  /* palavras parecidas que não são erro */
  const CERTAS = (
    'mais dormir treinar almocar jantar lanchar copo banana puxei pulou corri coxa feira ' +
    'rango cansei dormi drama doente costa conta canto pescoco viagens acordo chegada ' +
    'dorme dormem come treina malha franca franco manga tanga grego frango'
  ).split(' ');
  /* terminações de outra pessoa ou outro tempo: "dormiu" e "dormia" não são "dormi" errado */
  const OUTRA_FORMA = /(ou|iu|am|em|ia|va|ar|er|ir|ndo)$/;

  /* abreviação de conversa, gíria e erro comum que a regra de uma letra não alcança */
  const TROCAS: Record<string, string> = {};
  (
    'mla:mal mau:mal tontua:tontura tontra:tontura agu:agua agoa:agua awua:agua puley:pulei puli:pulei domri:dormi ' +
    'durmi:dormi drumi:dormi domi:dormi dormii:dormi arros:arroz aroz:arroz fejao:feijao ' +
    'to:estou tou:estou tow:estou ta:esta tah:esta tava:estava tive:tive pratada:prato ' +
    'hj:hoje hje:hoje oje:hoje onti:ontem ontim:ontem ontm:ontem vc:voce tb:tambem ' +
    'tbm:tambem tmb:tambem mto:muito mt:muito mta:muita muinto:muito dps:depois ' +
    'depos:depois naum:nao nn:nao n:nao nauum:nao q:que pq:porque c:com cm:com ' +
    'armocei:almocei almosei:almocei amocei:almocei armoco:almoco almosso:almoco ' +
    'almoso:almoco janti:jantei gantei:jantei trenei:treinei treinai:treinei ' +
    'treinie:treinei malhe:malhei lanxe:lanche lanxei:lanchei cafezin:cafezinho ' +
    'copao:copo copu:copo copus:copos litru:litro lts:litros franguim:franguinho ' +
    'churras:churrasco niver:aniversario conso:consegui acordey:acordei cansadin:cansado ' +
    'cansadao:cansado cansadona:cansada cansadinho:cansado cansadinha:cansada ' +
    'doeno:doendo duendo:doendo dueno:doendo joelio:joelho juelho:joelho onbro:ombro ' +
    'acadimia:academia academa:academia cademia:academia caminhad:caminhada'
  )
    .split(' ')
    .forEach(p => {
      const [de, para] = p.split(':');
      TROCAS[de] = para;
    });

  function quase(a: string, b: string) {
    if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] == b[i]) i++;
    const resto = (x: number, y: number) => a.slice(i + x) == b.slice(i + y);
    return (
      resto(1, 1) ||
      resto(0, 1) ||
      resto(1, 0) ||
      (a[i] == b[i + 1] && a[i + 1] == b[i] && resto(2, 2))
    );
  }

  function corrigir(palavra: string) {
    if (Object.hasOwn(TROCAS, palavra)) return TROCAS[palavra];
    if (CONHECIDAS.includes(palavra) || CERTAS.includes(palavra)) return palavra;
    if (OUTRA_FORMA.test(palavra)) return palavra;
    return CONHECIDAS.find(c => quase(palavra, c)) || palavra;
  }

  const limpo = (s: string) =>
    /* "é" é verbo, não o "e" que separa */
    semAcento(s.replace(/(?<![\p{L}])é(?![\p{L}])/giu, 'eh'))
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\bc\//g, 'com ')
      .replace(/\bp\//g, 'para ')
      .replace(/ñ/g, 'nao')
      .replace(/[+\n/]| - /g, ', ')
      .replace(/[^a-z0-9.,;!?]+/g, ' ')
      /* "cansadooo", "muitooo"; risada não diz nada */
      .replace(/([a-z])\1{2,}/g, '$1')
      .replace(/\b(k{2,}|k|rs(rs)*|(ha){2,}h?|(he){2,})\b/g, ' ')
      .replace(/[a-z]+/g, corrigir)
      /* "num dormi" é "não dormi"; "num churrasco" continua */
      .replace(
        /\bnum (?=(dormi|comi|treinei|almocei|jantei|bebi|tomei|consegui|deu|fui)\b)/g,
        'nao ',
      )
      .replace(/\s+/g, ' ')
      .trim();

  /* frases (.!?;) e, dentro delas, pedaços (vírgula, "e", "mas"...) */
  function frases(texto: string) {
    return limpo(texto)
      .split(/(?<=[?!;])|\.(?!\d)/)
      .map(f => ({
        pergunta: /\?/.test(f),
        partes: f
          .replace(/[?!;]/g, '')
          .split(/,|\be\b(?! (?:meio|meia)\b)|\b(?:mas|ai|dai|depois|tambem|so que|porem|entao)\b/)
          .map(p => p.trim())
          .filter(Boolean),
      }))
      .filter(f => f.partes.length);
  }

  window.FraseSeparar = { limpo, frases, semAcento };
})();
