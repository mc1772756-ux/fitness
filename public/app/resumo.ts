/* ---------- Resumo de domingo ---------- */
/* a frase do dia vira o resumo no domingo, quando não há treino por fazer */
const semanaEmFrase = (k: string, done?: Registro) =>
  new Date(today() + 'T12:00Z').getUTCDay() == 0 &&
  (k == 'descanso' || !!done) &&
  treinosFeitos().length > 0;
function fraseDaSemana() {
  const feitos = semanaDocs('treino');
  const minutos = feitos.reduce((s, t) => s + (t.min || 0), 0);
  return `Sua semana: ${feitos.length} de ${weekPlan().n} treinos, ${minutos} minutos no total.`;
}
/* Um único ajuste, escolhido pelo que mais pesa: dor, faltas, esforço, caminhada */
function ajusteDaSemana(feitos: Registro[], planejados: number, andou: number, meta: number) {
  const p = pf();
  /* sem liberação médica, nada de pedir mais treino ou caminhada */
  if (p.care.block) {
    const doeu = feitos.some(t => t.fb == 'dor') || semanaDocs('dor').length;
    const antes = 'Antes de treinar, peça a liberação do seu médico.';
    return { txt: doeu ? `Houve dor: conte ao médico. ${antes}` : antes };
  }
  if (feitos.some(t => t.fb == 'dor') || semanaDocs('dor').length) {
    return { txt: 'Houve dor. Na próxima semana, use a versão mais fácil do que doeu.' };
  }
  if (feitos.length < Math.ceil(planejados / 2) && p.dias.length > 2) {
    const dias = p.dias.length - 1;
    return { txt: `Treine força em ${dias} dias, para caber na sua rotina.`, dias };
  }
  if (feitos.filter(t => t.fb == 'dificil' && semanaPuxada(t)).length >= 2) {
    return { txt: 'A semana foi puxada. Repita as cargas e repetições, sem aumentar.' };
  }
  if (meta && andou < meta * 0.7) {
    return { txt: 'Faltou caminhada. Encaixe 10 minutos a mais em um dia livre.' };
  }
  return { txt: 'Mantenha o mesmo plano. O app ajusta os exercícios pelo que você responder.' };
}
function semanaDocs(tipo: string) {
  const ini = segD(today());
  return Object.values(docs).filter(v => v.type == tipo && v.date! >= ini && v.date! <= today());
}
function renderResumo() {
  const b = $('resumo');
  const chave = 'resumo-' + segD(today());
  const domingo = new Date(today() + 'T12:00Z').getUTCDay() == 0;
  const usou = treinosFeitos().length > 0;
  b.hidden = !domingo || !usou || !!docs[chave] || !!pf().pend;
  if (b.hidden) return;
  const feitos = semanaDocs('treino');
  const W = weekPlan();
  const minutos = feitos.reduce((s, t) => s + (t.min || 0), 0);
  const andou = feitos.filter(t => t.kind == 'caminhada').reduce((s, t) => s + (t.min || 0), 0);
  const forca = feitos.filter(t => t.kind == 'forca').length;
  const a = ajusteDaSemana(feitos, W.n, andou, W.walk);
  /* se a frase do dia já conta a semana, aqui fica só o ajuste */
  const jaDito = semanaEmFrase(planOf(today(), W).k, docs['treino-' + today()]);
  b.innerHTML =
    `<h3>Resumo da semana</h3>` +
    (jaDito
      ? ''
      : `<p>${feitos.length} de ${W.n} treinos, ${minutos} minutos: ` +
        `${forca} de força e ${andou} minutos de caminhada.</p>`) +
    `<p><b>Um ajuste:</b> ${a.txt}</p><div class="row">` +
    (a.dias ? `<button class="btn" id="rsOk">Mudar para ${a.dias} dias</button>` : '') +
    '<button class="link" id="rsNao">Fechar</button></div>';
  const fechar = () => save(chave, { type: 'resumo', date: today() });
  $('rsNao').onclick = () => ready() && fechar();
  if (a.dias) {
    $('rsOk').onclick = () => {
      if (!ready()) return;
      const ordem = [...pf().dias].map(Number).sort((x, y) => (x || 7) - (y || 7));
      save('perfil', { ...(prof || {}), dias: ordem.slice(0, a.dias) });
      fechar();
      toast('Plano ajustado.');
    };
  }
}
