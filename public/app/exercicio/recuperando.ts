/* ---------- Aba Exercício: o treino de hoje poupa o músculo que ainda não descansou ---------- */
/* a pessoa pode preferir o treino completo: vale só no dia */
const COMPLETO = 'passo-prato-completo';
const completoHoje = () => Guardado.ler(COMPLETO) == today();

/* o que ainda não descansou antes do dia dt (o treino do próprio dia não conta) */
function recuperandoEm(dt: string) {
  const antes = treinosFeitos().filter(t => t.date! < dt);
  return window.Recuperacao?.faltam(antes, HL, Date.now()) || {};
}
/* 1 = uma série a menos: só hoje, e só quando o músculo principal ainda está se recuperando */
function corteRecuperacao(id: string, dt?: string) {
  if (dt != today() || completoHoje() || pf().pend) return 0;
  if (CARDIO.includes(id) || alongamento(id)) return 0;
  return recuperandoEm(dt)[(HL[id] || '')[0]] ? 1 : 0;
}
function recuperacaoNaTela({ d, dt, done, isT, E, ids }: DiaEx) {
  let el = document.getElementById('recupT');
  if (!el) {
    el = document.createElement('p');
    el.id = 'recupT';
    el.className = 'small';
    $('humorT').after(el);
  }
  const vale = isT && d.k == 'forca' && !done && !pf().pend;
  const cansados = vale ? recuperandoEm(dt) : {};
  const poupados = ids.filter(id => cansados[(HL[id] || '')[0]]);
  const cortou = ids.some(id => doseDe(id, E, dt).cortes?.includes('recuperando'));
  const completo = completoHoje() && poupados.length > 0;
  el.hidden = !cortou && !completo;
  if (el.hidden) return;
  const nomes = [...new Set(poupados.map(id => GRUPOS[(HL[id] || '')[0]].toLowerCase()))];
  const lista = [nomes.slice(0, -1).join(', '), nomes.at(-1)].filter(Boolean).join(' e ');
  el.innerHTML = completo
    ? 'Treino completo hoje. <button class="link">Voltar ao ajuste</button>'
    : (nomes.length > 3
        ? 'Vários músculos ainda se recuperando. Uma série a menos neles. '
        : `Ainda se recuperando: ${lista}. Uma série a menos ali. `) +
      '<button class="link">Fazer completo</button>';
  el.querySelector('button')!.onclick = () => {
    if (completo) Guardado.gravar(COMPLETO, '');
    else Guardado.gravar(COMPLETO, today());
    renderEx();
  };
}
