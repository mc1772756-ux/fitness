/* ---------- Continuar de onde parou ---------- */
/* O treino em andamento fica guardado no aparelho. Se o app fechar, ele volta na mesma série. */
const ANDAMENTO = 'passo-prato-andamento';
const VALE_POR = 2 * 3600e3; // depois de 2 horas já é outro treino (e a pressão, outra)
interface Andamento {
  at: number;
  passou: number;
  ids: string[];
  dt: string;
  curto?: Curto;
  par: string;
  steps: Passo[];
  i: number;
  feitos: string[];
  feitas: number[];
  sessao: SessaoSeries;
}
function guardarAndamento(g: Guiado) {
  if (!g.i) return;
  const dados: Andamento = {
    at: Date.now(),
    passou: Date.now() - g.t0,
    ids: g.ids,
    dt: g.dt,
    curto: g.curto,
    par: g.par,
    steps: g.steps,
    i: g.i,
    feitos: [...g.feitos],
    feitas: [...g.feitas].map(f => g.steps.indexOf(f)),
    sessao,
  };
  Guardado.gravarJson(ANDAMENTO, dados);
}
const esquecerAndamento = () => Guardado.gravar(ANDAMENTO, '');
function andamento(): Andamento | null {
  const a = Guardado.lerJson<Andamento | null>(ANDAMENTO, null);
  const vale = a && Date.now() - a.at < VALE_POR && a.steps?.[a.i] && a.ids.every(id => EX[id]);
  return vale ? a : null;
}
function retomarTreino(a: Andamento) {
  sessao = a.sessao;
  const g = novoGuiado(a.ids, a.dt, a.curto);
  g.par = a.par;
  g.steps = a.steps;
  g.i = a.i;
  g.t0 = Date.now() - a.passou;
  g.planejadas = a.steps.filter(s => s.s).length;
  g.feitos = new Set(a.feitos);
  g.feitas = new Set(a.feitas.map(n => a.steps[n]).filter(Boolean));
  abrirGuiado();
  mostrarPasso(g);
}
/* a pergunta aparece ao abrir o app; um toque também libera o som */
function oferecerAndamento() {
  const a = andamento();
  if (!a || document.querySelector('dialog[open]')) return;
  const p = a.steps[a.i];
  const id = p.id || a.steps[a.i + 1]?.id;
  if (!id) return;
  const onde = p.s ? `, série ${p.s}` : '';
  $('play').innerHTML =
    '<div class="in" style="align-content:center;justify-items:stretch">' +
    `<h2>Continuar o treino?</h2><p>Você parou em ${EX[id].n.toLowerCase()}${onde}.</p>` +
    '<div class="row"><button class="btn" id="continuar">Continuar</button>' +
    '<button class="link" id="descartar">Descartar</button></div></div>';
  $('continuar').onclick = () => retomarTreino(a);
  $('descartar').onclick = () => {
    esquecerAndamento();
    $('dlg').close();
  };
  $('dlg').showModal();
}
/* espera a tela e os dados assentarem */
setTimeout(oferecerAndamento, 600);
