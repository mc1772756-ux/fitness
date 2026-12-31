// Decide se a sugestão da IA aparece. O código manda: a IA só sugere, nunca grava nada. Puro.
(() => {
  /* respostas em que o código acertou 9 em 10 no teste: a IA não mexe */
  const CONFIAVEL = ['por_que_mudou', 'proximo_treino', 'simular_futuro', 'treino_curto'];

  function escolher(
    saida: { f: number[]; t: number[] },
    cfg: CfgEntende,
    doCodigo: string[],
    recusas: Record<string, number> = {},
  ): SugestaoEntende | null {
    if (doCodigo.some(f => CONFIAVEL.includes(f))) return null;
    const i = saida.f.indexOf(Math.max(...saida.f));
    const f = cfg.funcoes[i];
    /* cada "Não é isso" pede mais certeza daquela função nas próximas vezes */
    const precisa = Math.min(0.97, cfg.certeza + 0.1 * (recusas[f] || 0));
    if (saida.f[i] < precisa || f == 'nenhum' || doCodigo.includes(f)) return null;
    const fatos = f == 'anotar' ? cfg.fatos.filter((_, n) => saida.t[n] >= cfg.certezaFato) : [];
    if (f == 'anotar' && !fatos.length) return null;
    return { f, fatos };
  }

  /* pedaços da frase, para achar mais de um fato */
  const pedacos = (frase: string) => {
    const p = frase
      .split(/[,.;+]| e | mas | aí | ai | depois | também /)
      .map(x => x.trim())
      .filter(x => x.length > 2);
    return p.length > 1 ? p.slice(0, 6) : [];
  };

  window.EntendeEscolher = { escolher, pedacos };
})();
