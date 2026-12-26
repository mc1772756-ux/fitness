/* ---------- Teste do mês ---------- */
const TESTE = [
  { k: 'flex', nome: 'Flexões', un: 'repetições', max: 200 },
  { k: 'agach', nome: 'Agachamentos', un: 'repetições', max: 200 },
  { k: 'prancha', nome: 'Prancha', un: 'segundos', max: 600 },
];
/* Só entra o que a saúde da pessoa permite hoje */
function itensDoTeste() {
  const p = pf();
  const c = p.care;
  if (c.block || p.pend || c.d.gest) return [];
  const l = L[p.nivel];
  const ex: Record<string, string> = {
    flex: ['parede', 'joelhos', 'flexao'][l],
    agach: 'agachamento',
    prancha: l ? 'prancha' : 'pranchaj',
  };
  const E = evo();
  const isometria = c.d.has || c.d.cardio;
  return TESTE.map(t => ({ ...t, ex: ex[t.k] })).filter(
    t => podeEx(t.ex) && !doeu(t.ex) && !E[t.ex]?.dor && !(t.k == 'prancha' && isometria),
  );
}
const testes = () =>
  Object.values(docs)
    .filter(v => v.type == 'teste' && v.v)
    .sort((a, b) => a.date!.localeCompare(b.date!));
/* Barras dos últimos testes do mesmo movimento, sem os que tiveram dor */
function grafico(
  t: { ex: string; k: string; nome: string; un: string; max: number },
  lista: Registro[],
) {
  const pts = lista
    .filter(x => !x.dor && x.v[t.k]?.ex == t.ex && Number.isFinite(x.v[t.k].n))
    .slice(-6);
  if (!pts.length) return '';
  const topo = Math.max(1, ...pts.map(x => x.v[t.k].n));
  const barras = pts.map(x => {
    const n = x.v[t.k].n;
    const largura = Math.round((n / topo) * 100);
    return (
      `<div style="display:grid;grid-template-columns:84px 1fr 44px;gap:8px;align-items:center">` +
      `<span class="small">${dataBr(x.date)}</span><span aria-hidden="true">` +
      `<i style="display:block;height:12px;width:${largura}%;background:var(--accent)"></i>` +
      `</span><b>${n}</b></div>`
    );
  });
  return `<h3 style="margin-top:14px">${EX[t.ex].n} (${t.un})</h3>${barras.join('')}`;
}
function renderTeste() {
  const b = $('teste');
  const itens = itensDoTeste();
  if (!itens.length) {
    b.innerHTML =
      '<p style="margin-top:10px">O teste não está disponível agora, pelo que você ' +
      'informou de saúde. Siga o treino leve e converse com seu médico.</p>';
    return;
  }
  const lista = testes();
  /* teste com dor não vale como marca, então não adia o próximo */
  const ultimo = lista.filter(t => !t.dor).at(-1)?.date;
  const pode = !ultimo || ultimo == today() || today() >= somaD(ultimo, 28);
  const acao = pode
    ? '<button class="ghost" id="tsIr">Fazer o teste</button>'
    : `<p>Próximo teste a partir de ${dataBr(somaD(ultimo, 28))}.</p>`;
  b.innerHTML =
    '<p style="margin:8px 0 14px">Uma vez por mês, no seu ritmo, para ver a evolução.</p>' +
    acao +
    itens.map(t => grafico(t, lista)).join('');
  $('tsIr') &&
    ($('tsIr').onclick = () =>
      pf().care.check ? precheck([], today(), false, abrirTeste) : abrirTeste());
}
let tsRelogio: number;
function abrirTeste() {
  const itens = itensDoTeste();
  const campos = itens.map(t => {
    const relogio =
      t.k == 'prancha'
        ? '<button type="button" class="link" id="tsCrono">Cronometrar</button>'
        : '';
    return (
      `<label>${EX[t.ex].n}: ${t.un}<input id="ts-${t.k}" inputmode="numeric" ` +
      `autocomplete="off"></label>${relogio}`
    );
  });
  /* pressão e coração: a diretriz de hipertensão vai só até o cansaço moderado */
  const c = pf().care;
  const parar =
    c.d.has || c.d.cardio
      ? 'pare quando começar a cansar ou o movimento ficar mais lento'
      : 'pare quando ficar difícil manter a forma ou falar';
  $('play').innerHTML =
    '<div class="row" style="justify-content:flex-end">' +
    '<button class="link" id="quit">Sair</button></div>' +
    '<form class="in" id="tsF" novalidate style="align-content:center;justify-items:stretch">' +
    `<h2>Teste do mês</h2><p>Aqueça antes. Faça com boa técnica e ${parar}. ` +
    'Não prenda a respiração. Com dor, pare; com dor no peito, ligue 192.</p>' +
    campos.join('') +
    '<label style="display:flex;gap:12px;align-items:center"><input type="checkbox" id="tsDor" ' +
    'style="width:24px;height:24px;flex:none">Senti dor durante o teste</label>' +
    '<p id="tsM" role="alert" style="font-weight:600"></p>' +
    '<button class="btn">Salvar resultado</button></form>';
  $('quit').onclick = () => $('dlg').close();
  $('tsCrono') && ($('tsCrono').onclick = cronometrar);
  $('tsF').onsubmit = e => {
    e.preventDefault();
    salvarTeste(itens);
  };
  if (!$('dlg').open) $('dlg').showModal();
}
function cronometrar() {
  if (tsRelogio) {
    pararCrono();
    return;
  }
  const inicio = Date.now();
  $('tsCrono').textContent = 'Parar';
  tsRelogio = setInterval(() => {
    $('ts-prancha').value = Math.floor((Date.now() - inicio) / 1000);
  }, 250);
}
function pararCrono() {
  clearInterval(tsRelogio);
  tsRelogio = 0;
  $('tsCrono') && ($('tsCrono').textContent = 'Cronometrar');
}
function salvarTeste(itens: { ex: string; k: string; nome: string; un: string; max: number }[]) {
  if (!ready()) return;
  pararCrono();
  const v: Record<string, { ex: string; n: number }> = {};
  for (const t of itens) {
    const txt = $('ts-' + t.k).value.trim();
    if (!txt) continue;
    const n = Number(txt);
    if (!Number.isInteger(n) || n < 0 || n > t.max) {
      $('tsM').textContent = `Confira o valor de ${t.nome.toLowerCase()}.`;
      return;
    }
    v[t.k] = { ex: t.ex, n };
  }
  if (!Object.keys(v).length) {
    $('tsM').textContent = 'Preencha pelo menos um resultado.';
    return;
  }
  const dor = $('tsDor').checked;
  $('dlg').close();
  save('teste-' + today(), { type: 'teste', date: today(), at: Date.now(), v, dor });
  toast(
    dor
      ? 'Anotado sem contar como marca. Se a dor continuar, procure um profissional.'
      : 'Teste salvo.',
  );
}
$('dlg').addEventListener('close', pararCrono);
