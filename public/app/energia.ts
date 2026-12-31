/* ---------- Gasto do dia e correção pelo peso (contas em ../energia.js) ---------- */
/* minutos de um dia do plano */
const minPlano = (x: DiaPlano, wd: number) =>
  x.k == 'forca' ? mins(x.v!, wd) : x.k == 'caminhada' ? x.min : 0;
const gastoTreino = (p: Perfil, k: string, min: number | undefined) =>
  p.nums == 'nao' || !+p.peso || !min || k == 'descanso'
    ? 0
    : Energia.kcal(Energia.met(k, p), +p.peso, min);
/* A meta é pedida muitas vezes seguidas, e montar os treinos da semana é a parte lenta (pesa mais
   quanto mais histórico). A soma fica guardada até algo mudar: registro, perfil, dia ou local. */
let gastoGuardado: { chave: unknown[]; soma: number } | null = null;
function gastoSemana(p: Perfil): number {
  /* o descanso escolhido nos Ajustes muda a duração do treino e não passa por save */
  const descanso = Guardado.ler('passo-prato-descanso');
  const chave = [docs, prof, versaoDados, descanso, today(), lugar, p.peso, p.nivel, p.nums];
  if (gastoGuardado?.chave.every((v, i) => v === chave[i])) return gastoGuardado.soma;
  const soma = Object.entries(weekPlan().o).reduce(
    (s, [wd, x]) => s + gastoTreino(p, x.k, minPlano(x, +wd)),
    0,
  );
  gastoGuardado = { chave, soma };
  return soma;
}
/* Quem tem uma destas travas não recebe correção automática da meta */
const podeAjustar = (p: Perfil) =>
  p.meta != 'eu' &&
  p.nums != 'nao' &&
  +p.idade >= 18 &&
  imc(p) >= 18.5 &&
  !p.care.noGoal &&
  !p.care.noWater &&
  !p.care.noDef &&
  !p.care.m.glp1;
function renderGasto(G: ReturnType<typeof goals>) {
  const caixa = $('gasto');
  caixa.hidden = !G.gasto || !G.kcal;
  if (caixa.hidden) return;
  const p = pf(),
    g = G.gasto,
    rotina = g!.total - g!.repouso - g!.treino;
  $('gastoConta').textContent =
    `Corpo parado: ${R(g!.repouso)} kcal. Dia a dia: ${R(rotina)} kcal.` +
    (g!.trabalho ? ` Treinos e caminhadas, na média: ${R(g!.treino)} kcal.` : '');
  $('gastoDica').hidden = g!.trabalho;
  const novo =
    podeAjustar(p) &&
    Energia.propor({
      docs,
      hoje: today(),
      ajuste: p.ajuste,
      obj: p.obj,
      f: g!.f,
      meta: G.kcal as number,
      piso: g!.piso,
    });
  /* sem corte automático aos 65+, nem sobra para quem tem obesidade e quer músculo */
  const barrado =
    novo &&
    ((novo.passo < 0 && +p.idade >= 65) || (novo.passo > 0 && p.obj == 'musculo' && imc(p) >= 30));
  $('ajuste').hidden = (!novo || barrado) as boolean;
  if (!novo || barrado) return;
  const kg = Math.abs((novo.ritmo / 100) * p.peso).toLocaleString('pt-BR', {
    maximumFractionDigits: 1,
  });
  $('ajusteTexto').textContent =
    `Pelas suas pesagens, o peso está ` +
    (Math.abs(novo.ritmo) < 0.1
      ? 'parado'
      : `${novo.ritmo < 0 ? 'caindo' : 'subindo'} cerca de ${kg} kg por semana`) +
    `. Sugerimos ${novo.passo < 0 ? 'tirar' : 'somar'} ${Math.abs(novo.passo)} kcal por dia.`;
  const gravar = (valor: number) => {
    if (!ready()) return;
    const ajuste = { obj: p.obj, fase: Energia.fase(g!.f), date: today(), kcal: valor };
    save('perfil', { ...base(), ajuste });
  };
  $('ajusteSim').onclick = () => gravar(novo.kcal);
  $('ajusteNao').onclick = () => gravar(Energia.atual(p.ajuste, p.obj, g!.f));
}
