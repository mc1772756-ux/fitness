/* ---------- O que separar e aparelho ocupado ---------- */
const NOMES_APARELHO: Record<string, string> = {
  mat: 'o colchonete',
  chair: 'uma cadeira',
  stool: 'um banco',
  bench: 'o banco',
  wall: 'um espaço de parede',
  low: 'um apoio baixo',
  press: 'o aparelho de supino',
};
/* o que a pessoa precisa ter à mão para o exercício */
function separar(id: string) {
  const e = EX[id];
  const lista = [
    e.w ? 'os pesos' : '',
    e.cable ? 'o cabo' : '',
    NOMES_APARELHO[e.prop || ''] || '',
    ...(INFO[id]?.eq || []).map(x => (x == 'bike' ? 'a bicicleta' : '')),
  ].filter(Boolean);
  return [...new Set(lista)].join(' e ');
}
/* outro do mesmo músculo, de preferência sem usar o mesmo aparelho */
function livreDe(g: Guiado, de: string) {
  const usados = g.steps.map(t => t.id!);
  const semPeso = (g.curto as OpcoesCurto | undefined)?.semPeso;
  const opcoes = outras(de, usados).filter(x => !(semPeso && comPeso(x)));
  const meu = separar(de);
  return opcoes.find(x => separar(x) != meu) || opcoes[0];
}
function botaoOcupado(g: Guiado) {
  if (!$('ocupado')) return;
  $('ocupado').onclick = () => {
    const de = g.steps[g.i].id!,
      para = livreDe(g, de);
    if (!para) return;
    clearInterval(iv);
    parar();
    window.Voz?.parar();
    aplicarTroca(g, de, para);
    toast(`Só neste treino: ${EX[para].n}.`);
  };
}
