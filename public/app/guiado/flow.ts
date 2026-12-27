/* ---------- Modo flow: ninguém toca na tela, só faz as séries ---------- */
/* A série por repetição, que antes esperava o toque em "Concluí a série", ganha um tempo:
   as repetições são contadas no ritmo da pessoa e o treino segue sozinho. */
const flowLigado = () => Guardado.ler('passo-prato-flow') == '1';
/* série que o modo flow conta: por repetição, inclusive a leve */
const ritmada = (s: Passo) => !s.sec && !!(s.s || s.leve) && flowLigado();
/* segundos por repetição: os medidos nas séries tocadas à mão; sem medida, 3 s */
const segPorRep = (id: string) =>
  SerieTempo.medido(id) ?? SerieTempo.prever(id, 1, 1) / (window.Extra?.ritmo() ?? 1);
const repsDe = (s: Passo, q: Dose) => (s.leve ? Math.ceil(q.reps / 2) : q.reps);
/* duração de um lado da série */
const segDaSerie = (s: Passo, q: Dose) => Math.round(repsDe(s, q) * segPorRep(s.id!));
/* mostra e toca a repetição em andamento; as três últimas sobem de tom */
function contadorFlow(s: Passo, q: Dose) {
  const reps = repsDe(s, q),
    total = segDaSerie(s, q);
  let ultima = '';
  return (lado: number | undefined, resta: number, andando: boolean) => {
    const feito = total - resta / 1000;
    const rep = Math.max(1, Math.min(reps, Math.floor((feito / total) * reps) + 1));
    if ($('reps')) $('reps').textContent = `${rep} de ${reps}`;
    if (!andando || ultima == lado + ':' + rep) return;
    ultima = lado + ':' + rep;
    const faltam = reps - rep;
    som(faltam < 3 ? 'conta' + (faltam + 1) : 'marca');
    if (window.Voz?.ligada) window.Voz.contar(rep);
  };
}
function botaoFlow(g: Guiado) {
  $('flow').onclick = () => {
    Guardado.gravar('passo-prato-flow', flowLigado() ? '0' : '1');
    /* o relógio do passo recomeça de onde estava */
    if ($('clk')) {
      const [m, seg] = $('clk').textContent.split(':');
      g.steps[g.i] = { ...g.steps[g.i], falta: +m * 60 + +seg };
    }
    mostrarPasso(g);
  };
}
