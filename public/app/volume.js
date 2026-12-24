/* ---------- Séries por músculo na semana ---------- */
const GRUPOS = {
  t: 'Coxas',
  g: 'Glúteos',
  p: 'Peito',
  c: 'Costas',
  s: 'Ombros',
  b: 'Braços',
  a: 'Abdômen',
  k: 'Panturrilhas',
};
/* Soma as séries de força de segunda a domingo; "Já fiz" usa as séries do plano */
function volumeSemana() {
  const ini = segD(today());
  const fim = somaD(ini, 6);
  const total = {};
  let estimado = false;
  for (const t of treinosFeitos()) {
    if (t.kind != 'forca' || t.date < ini || t.date > fim) continue;
    if (!t.series) estimado = true;
    const series = t.series || Object.fromEntries((t.ids || []).map(id => [id, dose().sets]));
    for (const [id, n] of Object.entries(series)) {
      if (!EX[id] || CARDIO.includes(id) || !(n > 0)) continue;
      for (const g of new Set(HL[id] || '')) {
        if (GRUPOS[g]) total[g] = (total[g] || 0) + n;
      }
    }
  }
  return { total, estimado };
}
const fonte = (url, nome) => `<a href="${url}" target="_blank" rel="noopener">${nome}</a>`;
function renderVolume() {
  const b = $('volume');
  b.closest('section').hidden = modoSimples();
  const { total, estimado } = volumeSemana();
  const grupos = Object.entries(total).sort((a, c) => c[1] - a[1]);
  if (!grupos.length) {
    b.innerHTML =
      '<p style="margin-top:10px">Depois do primeiro treino da semana, aparece aqui.</p>';
    return;
  }
  const linhas = grupos.map(
    ([g, n]) => `<div class="item"><span>${GRUPOS[g]}</span><b>${n}</b></div>`,
  );
  const poucos = grupos.filter(([, n]) => n < 10).map(([g]) => GRUPOS[g].toLowerCase());
  let dica = 'Começando, poucas séries já dão resultado. Aumente sem pressa.';
  if (pf().nivel != 'ini') {
    dica =
      'Para ganhar músculo, 10 ou mais séries por semana em cada um costumam render mais ' +
      `(${fonte('https://doi.org/10.1080/02640414.2016.1210197', 'Schoenfeld e outros, 2017')}).` +
      (poucos.length ? ` Abaixo disso nesta semana: ${poucos.join(', ')}.` : '');
  }
  b.innerHTML =
    linhas.join('') +
    `<p class="small dim" style="margin-top:10px">${dica}` +
    (estimado ? ' Treinos marcados com "Já fiz" contam as séries do plano.' : '') +
    '</p>';
}
