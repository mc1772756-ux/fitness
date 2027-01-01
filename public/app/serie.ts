/* ---------- Registro durante a série ---------- */
/* O que foi feito no treino em andamento: séries, cargas e esforço por exercício */
let sessao: SessaoSeries = { series: {}, rir: {}, peso: {} };
const iniciarSeries = () => (sessao = { series: {}, rir: {}, peso: {} });
const CARDIO = ['marcha', 'marchasentada', 'caminhada', 'bicicleta', 'alongar'];
const modoSimples = () => document.documentElement.hasAttribute('data-simples');
/* Iniciante e modo simples não veem a pergunta de esforço, e a carga fica recolhida */
const enxuto = () => modoSimples() || pf().nivel == 'ini';
const RIR = [
  ['0', 'Nenhuma'],
  ['1', '1'],
  ['2', '2'],
  ['3', '3 ou mais'],
];
const ultimaCarga = (id: string): SerieFeita | undefined => sessao!.peso[id] || cargas(id).at(-1);
/* quantas sobravam: perguntado no descanso, para a série não ficar cheia de campos */
function htmlDoEsforco() {
  const cuidado = pf().care.d.has || pf().care.d.cardio || pf().care.d.gest;
  return (
    `<fieldset id="sRir"><legend>Quantas repetições ainda dava para fazer?</legend>` +
    `<div class="chips">${RIR.map(
      ([v, t]) => `<label><input type="radio" name="rir" value="${v}"><span>${t}</span></label>`,
    ).join('')}</div>` +
    (cuidado ? '<p class="small">Deixe pelo menos 2 sobrando e não prenda o ar.</p>' : '') +
    '</fieldset>'
  );
}
/* logo depois de uma série (descanso ou alongamento): o esforço dela */
function painelEsforco(g: Guiado, depoisDe: Element | null) {
  const s = g.steps[g.i],
    ant = g.steps[g.i - 1];
  if (s.s || !ant?.s || ant.par || enxuto() || CARDIO.includes(ant.id!) || !depoisDe) return;
  depoisDe.insertAdjacentHTML('afterend', htmlDoEsforco());
  const caixa = $('play').querySelector('#sRir')!;
  const antes = sessao!.rir[ant.id!];
  if (antes !== undefined)
    caixa.querySelector<HTMLInputElement>(`input[value="${antes}"]`)!.checked = true;
  caixa.addEventListener('change', e => {
    const rir = +(e.target as HTMLInputElement).value;
    sessao!.rir[ant.id!] = rir;
    const peso = sessao!.peso[ant.id!];
    if (ant.pos !== undefined && peso)
      ant.pos = gravarCarga(ant.id!, peso.kg, peso.reps, rir, ant.pos);
  });
}
function painelSerie(s: Passo, q: Dose, depoisDe: Element | null, ultimo = false) {
  if (!s.s || !depoisDe || CARDIO.includes(s.id!)) return;
  const u = comPeso(s.id!) ? ultimaCarga(s.id!) : null;
  const campos = comPeso(s.id!)
    ? `<div class="two"><label>Peso (kg)<input id="sKg" inputmode="decimal" autocomplete="off" ` +
      `value="${u ? virgula(u.kg) : ''}"></label><label>Repetições<input id="sRp" ` +
      `inputmode="numeric" autocomplete="off" value="${u ? u.reps : q.reps}"></label></div>`
    : '';
  const sug = u ? sugestaoDe(s.id!, evo())?.txt : '';
  const passada = u
    ? `<p class="small">Última vez: ${virgula(u.kg)} kg, ${u.reps} repetições. ${sug || ''}</p>`
    : '';
  /* sem descanso depois, a pergunta fica na própria série */
  const esforco = ultimo && !enxuto() ? htmlDoEsforco() : '';
  if (!campos && !esforco) return;
  const caixa = document.createElement('div');
  caixa.id = 'serieBox';
  caixa.style.cssText = 'display:grid;gap:8px';
  caixa.innerHTML =
    passada +
    (enxuto() && campos
      ? `<details id="sAbre"><summary>Anotar peso</summary>${campos}</details>`
      : campos + esforco);
  /* antes das instruções, para ficar à vista acima do botão */
  depoisDe.before(caixa);
  window.Anilhas?.caixa(s.id!, caixa);
}
/* Guarda o que está na tela quando a série é concluída */
function anotarSerie(s: Passo) {
  if (!s.s) return;
  /* quem usa Voltar e conclui de novo não conta a mesma série duas vezes */
  if (!s.feita) sessao!.series[s.id!] = (sessao!.series[s.id!] || 0) + 1;
  s.feita = true;
  const marcado = document.querySelector('#serieBox input[name=rir]:checked');
  const rir = marcado ? +marcado.value : undefined;
  if (rir !== undefined) sessao!.rir[s.id!] = rir;
  const abre = $('sAbre');
  if (!$('sKg') || (abre && !abre.open)) return;
  const kg = +$('sKg').value.replace(',', '.');
  const reps = +$('sRp').value;
  if (!(kg > 0 && kg <= 500 && Number.isInteger(reps) && reps > 0 && reps <= 100)) return;
  s.pos = gravarCarga(s.id!, kg, reps, rir, s.pos);
}
/* Um registro por dia: fica a série mais pesada, com o esforço da última */
function gravarCarga(id: string, kg: number, reps: number, rir: number | undefined, pos?: number) {
  sessao!.peso[id] = { kg, reps };
  if (!ready()) return pos;
  const chave = 'carga-' + id + '-' + today();
  const hoje = docs[chave];
  const anterior = cargas(id)
    .filter(c => c.date != today())
    .at(-1);
  const series = [...(hoje?.series || [])];
  const i = Math.min(pos ?? series.length, series.length);
  series[i] = { kg, reps, ...(rir === undefined ? {} : { rir }) };
  const topo = [...series].sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
  const at = Date.now();
  if (anterior && kg > anterior.kg && !hoje) {
    save('perfil', { ...(prof || {}), zera: { ...base().zera, [id]: at - 1 } });
  }
  const doc: Registro = {
    type: 'carga',
    id,
    date: today(),
    at,
    kg: topo.kg,
    reps: topo.reps,
    series,
  };
  if (rir !== undefined) doc.rir = rir;
  save(chave, doc);
  return i;
}
