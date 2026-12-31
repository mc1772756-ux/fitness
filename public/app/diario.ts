/* ---------- Diário de cargas ---------- */
const dataBr = (d: string | undefined) => d!.split('-').reverse().join('/');
const kgTxt = (c: Registro | undefined) => `${virgula(c!.kg)} kg × ${c!.reps}`;
const recorde = (lista: Registro[]) => [...lista].sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
/* Sugestão de carga com as regras de saúde: na gravidez não se busca subir */
function sugestaoDe(id: string, E: Record<string, Grau>) {
  let g = sugerirCarga(cargas(id), doseDe(id, E).reps, {
    dor: !!E[id]?.dor,
    lento: lento(pf()),
    segurar: cansou(id) || !!window.Pausa?.alivia(),
    agora: Date.now(),
  });
  const v = g && window.Pausa?.volta();
  if (v?.peso) {
    const kg = Math.max(0.5, Math.round(cargas(id).at(-1)!.kg * v.peso * 2) / 2);
    const txt = `Volta depois de parar: use perto de ${virgula(kg)} kg.`;
    /* se outra regra (dor, pesado demais) já pede menos, vale a dela */
    if (kg < g!.kg) g = { kg, acao: 'baixar', txt };
  }
  if (!g || !pf().care.d.gest || g.acao == 'baixar') return g;
  const txt = 'Na gravidez, não busque recorde: fique numa carga confortável.';
  return { ...g, acao: 'manter', txt };
}
function cartaoCarga(id: string, E: Record<string, Grau>) {
  const h = cargas(id);
  const r = recorde(h);
  const u = h.at(-1);
  const linhas = h
    .slice(-8)
    .reverse()
    .map(c => {
      const chave = 'carga-' + id + '-' + c.date;
      return (
        `<div class="item"><span>${dataBr(c.date)}: ${esc(kgTxt(c))}</span>` +
        `<button class="x" data-apaga="${esc(chave)}" aria-label="Apagar registro">×</button></div>`
      );
    });
  return (
    `<details data-diario="${id}"><summary><b>${EX[id].n}</b><br>` +
    `<span class="small">Recorde: ${esc(kgTxt(r))} · Última: ${esc(kgTxt(u))}</span></summary>` +
    `<p class="tip">${sugestaoDe(id, E)!.txt}</p>${linhas.join('')}</details>`
  );
}
function renderCargas() {
  const b = $('diario');
  const ids = [
    ...new Set(
      Object.values(docs)
        .filter(v => v.type == 'carga')
        .map(v => v.id),
    ),
  ];
  const validos = ids.filter(id => EX[id] && cargas(id).every(c => c.kg > 0 && c.reps > 0));
  if (!validos.length) {
    b.innerHTML =
      window.Vazio?.html('barras', 'Anote o peso de um exercício e veja a carga subir.', {
        nome: 'Ir para o treino',
        ir: 'exercicio',
      }) || '';
    return;
  }
  const abertos = [...b.querySelectorAll('details[open]')].map(x => x.dataset.diario);
  const E = evo();
  b.innerHTML = validos.map(id => cartaoCarga(id, E)).join('');
  abertos.forEach(id => {
    const el = b.querySelector(`[data-diario="${id}"]`);
    if (el) el.open = true;
  });
}
$('diario').onclick = e => {
  const chave = e.target!.closest('[data-apaga]')?.dataset.apaga;
  if (!chave || !ready()) return;
  const antes = docs[chave];
  save(chave, null);
  toast('Registro apagado.', 'Desfazer', () => save(chave, antes));
};
