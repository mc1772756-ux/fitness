/* Recuperação muscular: estimativa de quais músculos já descansaram, pelo que foi anotado.
   De estudo: 48 h entre dois treinos do mesmo músculo (ACSM, 2011,
   https://doi.org/10.1249/MSS.0b013e318213fefb) e até 24 a 48 h a mais quando a série vai
   até o limite (Morán-Navarro e outros, 2017, https://doi.org/10.1007/s00421-017-3725-7).
   Escolha do app: 24 h para músculo que só ajudou, 24 h a mais no treino difícil e o mesmo
   tempo para todos os músculos. Não mede nada no corpo. */
(() => {
  const HORA = 36e5;
  const PRINCIPAL = 48,
    AJUDOU = 24,
    PESADO = 24;

  /* hora do treino; anotado em outro dia, vale o meio-dia da data dele */
  function quando(t: Registro) {
    const meioDia = new Date(t.date + 'T12:00').getTime();
    return t.at && Math.abs(t.at - meioDia) <= 12 * HORA ? t.at : meioDia;
  }

  const pesou = (t: Registro, id: string) =>
    t.rir?.[id] === 0 ||
    (t.fb == 'dificil' && t.falta != 'folego' && (!t.dif || t.dif.includes(id)));

  /* letra do músculo → horas que faltam (só os que ainda não descansaram).
     A primeira letra de hl[id] é o músculo principal do exercício */
  function faltam(treinos: Registro[], hl: Record<string, string>, agora: number) {
    const r: Record<string, number> = {};
    for (const t of treinos) {
      if (t.kind != 'forca') continue;
      const passou = (agora - quando(t)) / HORA;
      for (const id of t.ids || []) {
        [...(hl[id] || '')].forEach((m, i) => {
          const falta = (i ? AJUDOU : PRINCIPAL) + (pesou(t, id) ? PESADO : 0) - passou;
          if (falta > (r[m] || 0)) r[m] = falta;
        });
      }
    }
    return r;
  }

  const prazo = (h: number) =>
    h <= 14 ? 'algumas horas' : h <= 36 ? 'cerca de 1 dia' : 'cerca de 2 dias';

  window.Recuperacao = { faltam, prazo };
})();
