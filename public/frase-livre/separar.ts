// Frase livre: limpa o texto, corrige erro de digitação e separa em pedaços. Puro.
(() => {
  const semAcento = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  /* palavras que valem a pena adivinhar quando vêm com uma letra errada */
  const CONHECIDAS = (
    'dormi almocei jantei lanchei merendei treinei malhei caminhei pulei cansado cansada ' +
    'exausto arroz feijao frango banana macarrao copos agua almoco jantar lanche treino'
  ).split(' ');
  /* erros curtos e gírias que a regra de uma letra não alcança */
  const TROCAS: Record<string, string> = {
    mla: 'mal',
    mau: 'mal',
    agu: 'agua',
    puley: 'pulei',
    domri: 'dormi',
    arros: 'arroz',
    fejao: 'feijao',
    to: 'estou',
    ta: 'esta',
    tava: 'estava',
    pratada: 'prato',
  };
  /* palavras parecidas que não são erro */
  const CERTAS =
    'mais dormir treinar almocar jantar lanchar copo banana puxei pulou corri coxa feira rango cansei'.split(
      ' ',
    );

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
    if (TROCAS[palavra]) return TROCAS[palavra];
    if (CONHECIDAS.includes(palavra) || CERTAS.includes(palavra)) return palavra;
    return CONHECIDAS.find(c => quase(palavra, c)) || palavra;
  }

  const limpo = (s: string) =>
    semAcento(s)
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/[^a-z0-9.,;!?]+/g, ' ')
      .replace(/[a-z]+/g, corrigir)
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
          .split(/,|\be\b(?! (?:meio|meia)\b)|\b(?:mas|ai|depois|tambem|so que)\b/)
          .map(p => p.trim())
          .filter(Boolean),
      }))
      .filter(f => f.partes.length);
  }

  window.FraseSeparar = { limpo, frases, semAcento };
})();
