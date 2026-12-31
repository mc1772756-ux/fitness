/* Primeira semana: quando começa, quando passa de passo e quando acaba. Sem tela. */
(() => {
  /* quem abre pouco não fica com o guia para sempre */
  const PRAZO = 14;
  const dias = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);

  function avancar(e: EstadoSemana | null, c: CtxSemana): EstadoSemana | null {
    if (e?.fim) return e;
    if (!e) {
      /* quem já usava o app (viu o tutorial ou tem registro antigo) não passa por isso */
      if (c.jaUsava || c.datas.some(d => d < c.hoje)) return { fim: true };
      return c.temPerfil ? { ini: c.hoje, dia: c.hoje, i: 0, feito: false } : null;
    }
    if (dias(e.ini!, c.hoje) >= PRAZO) return { fim: true };
    if (e.dia == c.hoje) return e;
    /* um passo por dia em que o app é aberto: dia sem abrir não gasta passo */
    return { ini: e.ini, dia: c.hoje, i: e.i! + 1, feito: false };
  }

  window.SemanaRegras = { avancar };
})();
