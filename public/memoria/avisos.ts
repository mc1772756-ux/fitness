// Quando oferecer pergunta ou aviso: no máximo 1 por dia e 3 por semana. Só regras de tempo.
(() => {
  const dias = (de: string, ate: string) => diasEntre(de, ate);
  const memoria = () => (docs.memoria || {}) as MemoriaApp;

  /* `urgente` (data marcada chegando) não espera a vez da semana */
  function pode(id: string, hoje: string, urgente?: boolean) {
    if (Memoria.recusado(id)) return false;
    const vistos = (memoria().pdias || []).filter(x => dias(x.slice(0, 10), hoje) < 7);
    const deHoje = vistos.filter(x => x.startsWith(hoje));
    if (deHoje.some(x => !x.endsWith('|' + id))) return !!urgente;
    if (urgente) return true;
    if (!deHoje.length && new Set(vistos.map(x => x.slice(0, 10))).size >= 3) return false;
    /* sem resposta em 2 dias: some por 14 */
    const ini = memoria().perg?.[id];
    if (!ini) return true;
    const n = dias(ini, hoje);
    return n < 2 || n >= 16;
  }

  /* anota que a pergunta apareceu */
  function apareceu(id: string, hoje: string) {
    if (id.startsWith('val:')) window.Validade?.perguntou(id.slice(4), hoje);
    const m = memoria(),
      marca = hoje + '|' + id;
    if (m.pdias?.includes(marca)) return;
    const ini = m.perg?.[id];
    Memoria.gravar({
      pdias: [...(m.pdias || []).filter(x => dias(x.slice(0, 10), hoje) < 7), marca],
      perg: { ...m.perg, [id]: ini && dias(ini, hoje) < 16 ? ini : hoje },
    });
  }

  /* respondida: limpa a espera e não volta hoje */
  function respondeu(id: string) {
    const perg = { ...memoria().perg };
    delete perg[id];
    Memoria.gravar({ perg, visto: { ...memoria().visto, [id]: today() } });
  }

  window.Avisos = { pode, apareceu, respondeu };
})();
