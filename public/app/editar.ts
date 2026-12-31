/* ---------- Treino editado à mão, com avaliação de qualidade ---------- */
const manualDe = (v: string | number, p = pf()) => (p.manual && p.manual[v]) || null;
/* Séries e repetições escolhidas, sempre dentro dos limites de saúde */
function doseManual(id: string, escolhido?: ItemManual) {
  const base = dose();
  const p = pf();
  const item = escolhido || [...(p.manual?.A || []), ...(p.manual?.B || [])].find(x => x.id == id);
  if (!item) return base;
  const pressao = p.care.d.has || p.care.d.cardio;
  const entre = (n: number, a: number, b: number, padrao: number) =>
    Number.isFinite(n) ? clamp(Math.round(n), a, b) : padrao;
  return {
    ...base,
    sets: entre(item.sets, 1, pressao || p.care.d.gest ? 3 : 5, base.sets),
    reps: entre(item.reps, pressao ? 10 : 5, pressao ? 15 : 20, base.reps),
    sec: entre(item.sec, 10, pressao || p.care.d.gest ? 30 : 90, base.sec),
  };
}
const FORTES = ['t', 'g', 'p', 'c'];
const podeEntrar = (id: string, cs: boolean) =>
  !CARDIO.includes(id) && podeEx(id) && temEq(id, cs) && !doeu(id);
/* Avisos sobre um rascunho {A:[...], B:[...]} nos dias escolhidos */
function avaliar(rascunho: TreinoManual, dias: number[]) {
  const p = pf();
  const semana = [...dias].sort((a, b) => (a || 7) - (b || 7));
  const series: Record<string, number> = {};
  const vezes: Record<string, number> = {};
  const gruposDoDia: Record<number, Set<string>> = {};
  let maiorTempo = 0;
  semana.forEach((d, i) => {
    const lista = rascunho['AB'[i % 2]];
    const doDia = new Set<string>();
    let segundos = 360;
    for (const item of lista) {
      for (const g of new Set(HL[item.id] || '')) {
        if (!GRUPOS[g]) continue;
        series[g] = (series[g] || 0) + item.sets;
        doDia.add(g);
      }
      segundos += item.sets * ((EX[item.id].side ? 65 : 42) + descansoDe(item.id));
    }
    doDia.forEach(g => (vezes[g] = (vezes[g] || 0) + 1));
    gruposDoDia[d] = doDia;
    maiorTempo = Math.max(maiorTempo, Math.round(segundos / 60));
  });
  const avisos = [];
  const nomes = (l: string[]) => l.map(g => GRUPOS[g].toLowerCase()).join(', ');
  const faltam = FORTES.filter(g => !series[g]);
  const umaVez = FORTES.filter(g => vezes[g] == 1);
  const demais = Object.keys(series).filter(g => series[g] > 20);
  if (faltam.length) avisos.push(`Nada para ${nomes(faltam)}.`);
  if (umaVez.length) avisos.push(`Só uma vez por semana: ${nomes(umaVez)}. O ideal são duas.`);
  if (demais.length) avisos.push(`Mais de 20 séries em ${nomes(demais)}: pode faltar recuperação.`);
  if ((series.p || 0) > 1.5 * (series.c || 0)) {
    avisos.push('Há bem mais empurrar (peito) do que puxar (costas). Inclua uma remada.');
  }
  if (maiorTempo > 75) avisos.push(`Um dia passa de ${maiorTempo} minutos. Tire algumas séries.`);
  if (p.nivel == 'ini' && [...rascunho.A, ...rascunho.B].some(x => x.sets > 3)) {
    avisos.push('Começando, até 3 séries por exercício já bastam.');
  }
  const pernas = ['t', 'g'];
  if (
    semana.some(d => pernas.some(g => gruposDoDia[d]?.has(g) && gruposDoDia[(d + 1) % 7]?.has(g)))
  ) {
    avisos.push('Pernas em dias seguidos. Tente um dia de folga entre eles.');
  }
  if (semana.length < 2) avisos.push('Treine força em pelo menos 2 dias por semana.');
  return { avisos, series, tempo: maiorTempo };
}
let rascunho: TreinoManual = null!;
let diasRascunho: number[] = [];
function abrirEditor() {
  if (!ready()) return;
  const p = pf();
  if (p.pend) {
    toast('A edição abre depois da liberação médica.');
    return;
  }
  diasRascunho = [...p.dias].map(Number);
  const dia = (v: string) => {
    const i = v == 'A' ? 0 : 1;
    const d = [...diasRascunho].sort((a, b) => (a || 7) - (b || 7))[i] ?? sel;
    const base = manualDe(v, p)?.map(x => x.id) || session(v, d);
    return base
      .filter((id: string) => !CARDIO.includes(id))
      .map((id: string) => {
        const salvo = manualDe(v, p)?.find(x => x.id == id);
        const q = salvo ? doseManual(id) : dose();
        return { id, sets: q.sets, reps: q.reps, sec: q.sec };
      });
  };
  rascunho = { A: dia('A'), B: dia('B') };
  desenharEditor();
  if (!$('dlg').open) $('dlg').showModal();
}
const opcoes = (de: number, ate: number, passo: number, atual: number) => {
  const l = [];
  for (let n = de; n <= ate; n += passo) l.push(n);
  if (!l.includes(atual)) l.push(atual);
  return l
    .sort((a, b) => a - b)
    .map(n => `<option${n == atual ? ' selected' : ''}>${n}</option>`)
    .join('');
};
function linhaEditor(v: string, item: ItemManual, i: number) {
  const t = EX[item.id].time;
  return (
    `<div class="item" style="flex-wrap:wrap;gap:8px"><span style="flex:1 1 100%">` +
    `<b>${EX[item.id].n}</b></span><label>Séries<select data-v="${v}" data-i="${i}" ` +
    `data-c="sets">${opcoes(1, 5, 1, item.sets)}</select></label><label>` +
    `${t ? 'Segundos' : 'Repetições'}<select data-v="${v}" data-i="${i}" ` +
    `data-c="${t ? 'sec' : 'reps'}">${t ? opcoes(10, 60, 5, item.sec) : opcoes(5, 20, 1, item.reps)}` +
    `</select></label><button type="button" class="x" data-tira="${v}:${i}" ` +
    `aria-label="Tirar ${EX[item.id].n}">×</button></div>`
  );
}
function diaEditor(v: string) {
  const cs = pf().local == 'academia' || pf().local == 'ambos';
  const fora = new Set(rascunho[v].map(x => x.id));
  const livres = Object.keys(EX).filter(
    id => !fora.has(id) && (podeEntrar(id, cs) || podeEntrar(id, false)),
  );
  return (
    `<h3 style="margin-top:14px">Treino ${v}</h3>` +
    rascunho[v].map((item, i) => linhaEditor(v, item, i)).join('') +
    pesquisaHTML(`Incluir no treino ${v}`, true) +
    `<label>Incluir no treino ${v}<select data-inclui="${v}"><option value="">Escolher…</option>` +
    livres.map(id => `<option value="${id}">${EX[id].n}</option>`).join('') +
    '</select></label>'
  );
}
function qualidadeHTML() {
  const a = avaliar(rascunho, diasRascunho);
  const volume = Object.entries(a.series)
    .map(([g, n]) => `${GRUPOS[g].toLowerCase()} ${n}`)
    .join(', ');
  return (
    `<p><b>${a.avisos.length ? 'Pode melhorar' : 'Treino equilibrado'}</b></p>` +
    (a.avisos.length ? `<ul>${a.avisos.map(x => `<li>${x}</li>`).join('')}</ul>` : '') +
    `<p class="small">Séries por semana: ${volume || 'nenhuma'}. Dia mais longo: cerca de ` +
    `${a.tempo} minutos.</p>`
  );
}
function desenharEditor() {
  const p = pf();
  const tirados = p.fora.filter(id => EX[id]);
  $('play').innerHTML =
    '<div class="row" style="justify-content:flex-end">' +
    '<button class="link" id="quit">Fechar sem salvar</button></div>' +
    '<div class="in" style="justify-items:stretch"><h2>Editar treino</h2>' +
    '<p class="small">O app avisa, você decide. O que não combina com sua saúde fica de fora.</p>' +
    `<fieldset id="edDias"><legend>Dias de força</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0]
      .map(
        d =>
          `<label><input type="checkbox" value="${d}"${diasRascunho.includes(d) ? ' checked' : ''}>` +
          `<span>${DS[d]}</span></label>`,
      )
      .join('')}</div></fieldset>` +
    diaEditor('A') +
    diaEditor('B') +
    (tirados.length
      ? '<h3>Tirados da rotina</h3>' +
        tirados
          .map(
            id =>
              `<div class="item"><span>${EX[id].n}</span>` +
              `<button type="button" class="link" data-volta="${id}">Voltar</button></div>`,
          )
          .join('')
      : '') +
    `<div id="edQ" class="note" role="status">${qualidadeHTML()}</div>` +
    '<p id="edM" role="alert" style="font-weight:600"></p>' +
    '<button class="btn" id="edSalvar">Salvar meu treino</button>' +
    '<button class="link" id="edAuto">Voltar ao treino automático</button></div>';
  $('quit').onclick = () => $('dlg').close();
  $('play').querySelector('.in')!.onchange = mudouEditor;
  $('play').querySelector('.in')!.onclick = clicouEditor;
}
function mudouEditor(e: Event) {
  const el = e.target!;
  if (el.closest('#edDias')) {
    diasRascunho = [...$('edDias').querySelectorAll('input:checked')].map(x => +x.value);
    $('edQ').innerHTML = qualidadeHTML();
  } else if (el.dataset.inclui && el.value) {
    const q = dose();
    rascunho[el.dataset.inclui].push({ id: el.value, sets: q.sets, reps: q.reps, sec: q.sec });
    desenharEditor();
  } else if (el.dataset.c) {
    rascunho[el.dataset.v][+el.dataset.i][el.dataset.c as 'sets' | 'reps' | 'sec'] = +el.value;
    $('edQ').innerHTML = qualidadeHTML();
  }
}
function clicouEditor(e: Event) {
  const tira = e.target!.closest('[data-tira]')?.dataset.tira;
  if (tira) {
    const [v, i] = tira.split(':');
    rascunho[v].splice(+i, 1);
    desenharEditor();
    return;
  }
  const volta = e.target!.closest('[data-volta]')?.dataset.volta;
  if (volta) {
    save('perfil', { ...(prof || {}), fora: pf().fora.filter(x => x != volta) });
    desenharEditor();
    return;
  }
  if (e.target!.id == 'edSalvar') salvarEditor();
  if (e.target!.id == 'edAuto') {
    save('perfil', { ...(prof || {}), manual: null });
    $('dlg').close();
    toast('O app volta a montar seus treinos.');
  }
}
function salvarEditor() {
  if (diasRascunho.length < 2 || diasRascunho.length > 5) {
    $('edM').textContent = 'Escolha de 2 a 5 dias.';
    return;
  }
  if (!rascunho.A.length || !rascunho.B.length) {
    $('edM').textContent = 'Deixe pelo menos um exercício em cada treino.';
    return;
  }
  $('dlg').close();
  const dias = [...diasRascunho];
  save('perfil', { ...(prof || {}), manual: rascunho, dias });
  toast('Treino salvo.');
}
$('editar').onclick = abrirEditor;
