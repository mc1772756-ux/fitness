/* ---------- Treino guiado: a música de cada passo ---------- */
/* a primeira série começa só com baixo e bateria; a última tem a banda completa */
const camadasDe = (s: Passo, n: number) =>
  s.leve ? 1 : !s.s ? 3 : s.s == n ? 3 : s.s == 1 ? 1 : 2;
/* últimos 6 segundos da série: virada e solo. Em repetições, pelo ritmo da pessoa */
const finalDe = (g: Guiado, s: Passo, reps: number) => () => {
  if (!s.s) return false;
  const r = window.Extra?.ritmo() ?? 1;
  if (s.sec) {
    const c = $('clk')?.textContent.split(':');
    return !!g.relogio?.fase()?.ultima && !!c && +c[0] * 60 + +c[1] <= 6;
  }
  const lados = EX[s.id!].side ? 2 : 1;
  const total = SerieTempo.prever(s.id!, reps, lados) / (SerieTempo.medido(s.id!) ? 1 : r);
  return Date.now() - g.inicioSerie > (total - 6) * 1000;
};
function musicaDoPasso(g: Guiado) {
  const s = g.steps[g.i];
  const x = s.rest ? g.steps[g.i + 1] : s;
  const q = g.dose(x.id!);
  const c = $('clk')?.textContent.split(':');
  tocar(s.cool ? 'alongar' : x.id!, {
    calmo: !!(s.rest || s.cool),
    dia: g.dt,
    ordem: Math.max(0, [...new Set(g.steps.map(y => y.id).filter(Boolean))].indexOf(x.id)),
    resta: s.rest && c?.length == 2 ? +c[0] * 60 + +c[1] || s.sec : s.rest ? s.sec : 0,
    voltas: g.voltas,
    camadas: camadasDe(s, q.sets),
    final: finalDe(g, s, q.reps),
    contar: !!s.s,
  });
  /* no descanso a figura fica parada */
  if (s.rest) figPausa = 0;
}
