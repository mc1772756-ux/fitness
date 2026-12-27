/* ---------- Como estou hoje: ajusta as séries do treino do dia ---------- */
const humorDe = (dt: string): string => docs['humor-' + dt]?.v || 'normal';
/* disposto só soma série para quem não pede cuidado (a mesma régua de evoluir devagar) */
const podeSubir = () => {
  const p = pf();
  return (
    !p.pend &&
    !lento(p) &&
    imc(p) < 40 &&
    !p.care.d.has &&
    !p.care.d.cardio &&
    !p.care.d.gest &&
    !p.care.hipo
  );
};
function textoHumor(v: string) {
  if (v == 'cansado') return 'Hoje: uma série a menos onde der.';
  if (v != 'disposto') return '';
  return podeSubir()
    ? 'Hoje: uma série a mais onde couber.'
    : 'Que bom. Pelo seu perfil, as séries ficam como estão.';
}
function humorNaTela({ p, dt, d, done, isT }: DiaEx) {
  const mostra = isT && d.k == 'forca' && !done && !p.care.block && !p.pend;
  $('humor').hidden = !mostra;
  const v = humorDe(dt);
  $('humor')
    .querySelectorAll('input')
    .forEach(x => (x.checked = x.value == v));
  $('humorT').textContent = mostra ? textoHumor(v) : '';
  $('humorT').hidden = !$('humorT').textContent;
}
$('humor').onchange = (e: Event) => {
  if (!ready()) return;
  const v = (e.target as HTMLInputElement).value;
  save('humor-' + today(), { type: 'humor', date: today(), v });
  renderEx();
};
