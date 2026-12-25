/* ---------- Volta depois de parar e semana leve ---------- */
/* Os prazos (10 e 21 dias, 6 semanas) e os pesos (90% e 80%) são escolha do app, sem estudo */
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const forcaAntes = dt => treinosFeitos().filter(t => t.kind == 'forca' && t.date < dt);
/* Volta: 2 treinos mais leves depois de 10 dias parado, 3 depois de 21 */
function voltaDe(dt) {
  const datas = [...new Set(forcaAntes(dt).map(t => t.date))].sort();
  for (let i = datas.length; i > 0; i--) {
    const dias = diasEntre(datas[i - 1], datas[i] || dt);
    if (dias < 10) continue;
    const total = dias >= 21 ? 3 : 2;
    const feitos = datas.length - i;
    if (feitos >= total) return null;
    return { dias, falta: total - feitos, peso: dias >= 21 ? 0.8 : 0.9 };
  }
  return null;
}
/* Semana leve fora do plano de 12 semanas: a 7ª semana seguida de treino ou uma semana puxada */
function leveDe(dt) {
  const pl = plano();
  const semana = segD(dt);
  if ((pl && !pl.fim) || docs['semleve-' + semana]) return null;
  const antes = forcaAntes(semana);
  const na = ini => antes.filter(t => t.date >= ini && t.date <= somaD(ini, 6));
  const ruins = na(somaD(semana, -7)).filter(t => t.fb == 'dificil' || t.fb == 'dor');
  if (ruins.length >= 2) return { motivo: 'A semana passada foi puxada.' };
  let seguidas = 0;
  while (na(somaD(semana, -7 * (seguidas + 1))).length) seguidas++;
  if (seguidas % 7 != 6) return null;
  return { motivo: 'Você treinou 6 semanas seguidas.' };
}
/* sem data válida, vale o dia de hoje */
const dataDe = dt => (/^\d{4}-\d\d-\d\d$/.test(dt) ? dt : today());
const Pausa = {
  /* true: este treino vem com 1 série a menos */
  alivia: dt => !!(voltaDe(dataDe(dt)) || leveDe(dataDe(dt))),
  volta: dt => voltaDe(dataDe(dt)),
  render() {
    const b = $('alivio');
    const dt = today();
    const v = voltaDe(dt);
    const l = !v && leveDe(dt);
    b.hidden = (!v && !l) || !!pf().care.block;
    if (b.hidden) return;
    if (v) {
      b.innerHTML =
        `<h3>Volta com calma</h3><p>Foram ${v.dias} dias sem treino de força. ` +
        `${v.falta > 1 ? `Os próximos ${v.falta} treinos vêm` : 'O próximo treino vem'} ` +
        `com 1 série a menos. Use perto de ${v.peso * 100}% do peso de antes.</p>` +
        '<p class="small dim">Se parou por doença, volte só depois de ficar sem febre e, ' +
        'na dúvida, fale com o médico.</p>';
      return;
    }
    b.innerHTML =
      `<h3>Semana leve</h3><p>${l.motivo} Nesta semana os treinos vêm com 1 série a menos ` +
      'e sem aumentar peso.</p><button class="link" id="lvNao">Treinar normal</button>';
    $('lvNao').onclick = () =>
      ready() && save('semleve-' + segD(dt), { type: 'semleve', date: dt });
  },
};
window.Pausa = Pausa;
