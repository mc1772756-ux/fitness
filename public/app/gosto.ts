/* ---------- Gosto no treino: preferidos e "não quero ver" ---------- */
/* Saúde, aparelho, dor e nível continuam valendo. O músculo principal nunca muda na troca */
const musculosDe = (ids: string[]) => new Set(ids.flatMap(id => [...(HL[id] || '')]));
const alongamento = (id: string) => /Alongamento|Mobilidade/.test(EX[id].m);
function cabeNoLugar(x: string, id: string, cs: boolean) {
  const p = pf();
  const teto = +p.idade >= 70 || imc(p) >= 40 ? 2 : 3;
  const semApoio =
    !!window.Inteligente?.pesado(p) &&
    (!!window.Inteligente.APOIO[x] || !!INFO[x]?.evitar.includes('impacto'));
  return (
    x != id &&
    !!EX[x] &&
    !CARDIO.includes(x) &&
    !alongamento(x) &&
    (HL[x] || '')[0] == (HL[id] || '')[0] &&
    !!EX[x].time == !!EX[id].time &&
    !p.fora.includes(x) &&
    podeEx(x) &&
    temEq(x, cs) &&
    !doeu(x) &&
    PESO_NIVEL(x) <= Math.min(teto, L[p.nivel] + 1) &&
    !semApoio
  );
}
/* o melhor para o lugar: cobre os mesmos músculos e, se der, é da mesma família */
function substituto(id: string, lista: string[], cs: boolean) {
  const familia = FAMILIAS.find(f => f.includes(id)) || [];
  const nota = (x: string) =>
    ([...(HL[id] || '')].every(g => (HL[x] || '').includes(g)) ? 4 : 0) +
    (familia.includes(x) ? 2 : 0) -
    Math.abs(PESO_NIVEL(x) - PESO_NIVEL(id)) / 10;
  return (
    Object.keys(EX)
      .filter(x => !lista.includes(x) && cabeNoLugar(x, id, cs))
      .sort((a, b) => nota(b) - nota(a))[0] || ''
  );
}
/* o que a pessoa não quer ver sai, e entra outro que trabalha o mesmo músculo */
function semIndesejados(lista: string[], cs: boolean) {
  const p = pf();
  if (p.care.d.gest) return lista.filter(id => !p.fora.includes(id));
  const r: string[] = [];
  for (const id of lista) {
    if (!p.fora.includes(id)) r.push(id);
    else if (!CARDIO.includes(id) && !alongamento(id)) {
      const x = substituto(id, [...lista, ...r], cs);
      if (x) r.push(x);
    }
  }
  return r;
}
/* preferidos entram no lugar de um do mesmo músculo, sem perder nenhum grupo do treino */
function comPreferidos(lista: string[], cs: boolean) {
  const p = pf();
  if (p.pend || p.care.d.gest) return lista;
  const r = [...lista];
  for (const fav of p.gosta) {
    if (r.includes(fav) || !EX[fav]) continue;
    const i = r.findIndex((id, n) => {
      if (p.gosta.includes(id) || !cabeNoLugar(fav, id, cs)) return false;
      const depois = musculosDe(r.map((x, m) => (m == n ? fav : x)));
      return [...musculosDe(r)].every(g => depois.has(g));
    });
    if (i >= 0) r[i] = fav;
  }
  return r;
}
function salvarGosto(gosta: string[], fora: string[]) {
  save('perfil', { ...(prof || {}), gosta, fora });
  renderEx();
}
function marcarGosto(id: string) {
  if (!ready()) return;
  const p = pf();
  const tem = p.gosta.includes(id);
  salvarGosto(
    tem ? p.gosta.filter(x => x != id) : [...p.gosta, id],
    p.fora.filter(x => x != id),
  );
  toast(tem ? 'Saiu dos preferidos.' : 'Anotado: você gosta deste.');
}
function naoQuero(id: string) {
  if (!ready()) return;
  const p = pf();
  const cs = onde(sel) == 'academia';
  const novo = substituto(id, session(planOf(dateOf(sel)).v || 'A'), cs);
  if (!novo && !p.care.d.gest) {
    const grupo = GRUPOS[(HL[id] || '')[0]]?.toLowerCase() || 'esse músculo';
    toast(`Fica no treino: não há outro para ${grupo} com o que você tem.`);
    return;
  }
  salvarGosto(
    p.gosta.filter(x => x != id),
    [...new Set([...p.fora, id])],
  );
  toast('Não aparece mais. Para voltar, abra "Meus gostos".');
}
/* os dois botões dentro de cada exercício da lista */
function gostoHTML(id: string) {
  if (CARDIO.includes(id) || alongamento(id)) return '';
  const gosta = pf().gosta.includes(id);
  return (
    '<div class="row">' +
    `<button class="ghost" data-gosta="${id}" aria-pressed="${gosta}">` +
    `${ICONE.gosto}Gosto</button>` +
    `<button class="ghost" data-naoquero="${id}">${ICONE.nao}Não quero ver</button></div>`
  );
}
/* "Meus gostos": o que foi marcado, com volta, e marcar qualquer outro */
function pintarGostos() {
  const p = pf();
  const linha = (id: string, tipo: string) =>
    `<div class="item"><span>${tipo == 'gosta' ? '♥ ' : ''}${EX[id].n}</span>` +
    `<button type="button" class="link" data-desmarca="${id}">` +
    `${tipo == 'gosta' ? 'Tirar' : 'Voltar'}</button></div>`;
  const gosta = p.gosta.filter(id => EX[id]);
  const fora = p.fora.filter(id => EX[id]);
  const livres = Object.keys(EX).filter(
    id =>
      !CARDIO.includes(id) &&
      !alongamento(id) &&
      !gosta.includes(id) &&
      !fora.includes(id) &&
      podeEx(id) &&
      (temEq(id, false) || temEq(id, true)),
  );
  $('gostosLista').innerHTML =
    gosta.map(id => linha(id, 'gosta')).join('') +
    (fora.length ? '<p class="small dim">Não quero ver:</p>' : '') +
    fora.map(id => linha(id, 'fora')).join('') +
    pesquisaHTML('Marcar outro como preferido', true) +
    '<label>Marcar outro como preferido<select id="gostoMais"><option value="">Escolher…</option>' +
    livres.map(id => `<option value="${id}">${EX[id].n}</option>`).join('') +
    '</select></label>';
}
$('exList').addEventListener('click', e => {
  const b = (e.target as Element).closest<HTMLElement>('[data-gosta],[data-naoquero]');
  if (!b) return;
  if (b.dataset.gosta) marcarGosto(b.dataset.gosta);
  else naoQuero(b.dataset.naoquero!);
});
$('gostosLista').addEventListener('click', e => {
  const id = (e.target as Element).closest<HTMLElement>('[data-desmarca]')?.dataset.desmarca;
  if (!id || !ready()) return;
  const p = pf();
  salvarGosto(
    p.gosta.filter(x => x != id),
    p.fora.filter(x => x != id),
  );
});
$('gostosLista').addEventListener('change', e => {
  const s = e.target as HTMLSelectElement;
  if (s.id == 'gostoMais' && s.value) marcarGosto(s.value);
});
