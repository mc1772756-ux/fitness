/* ---------- Treino guiado ---------- */
/* Afundo alterna as pernas, então a meta conta os dois lados */
const treinar = (id: string, meta: number, aoConcluir?: () => void, aoFechar?: () => void) =>
  window.Treinador.abrir({
    id,
    nome: EX[id].n,
    meta: id == 'afundo' ? meta * 2 : meta,
    mudo: !somLig,
    bip: () => som('marca'),
    aoConcluir,
    aoFechar,
  });
let iv: number;
function play(ids: string[], dt: string, curto?: Curto) {
  esquecerAndamento();
  iniciarSeries();
  const g = novoGuiado(ids, dt, curto);
  abrirGuiado();
  anunciar(g);
}
/* a tela do treino guiado, para começar ou continuar */
function abrirGuiado() {
  treinando = true;
  pintar();
  try {
    if (rockLig) {
      AC ??= new (window.AudioContext || webkitAudioContext)();
      window.Banda?.carregar(AC);
    }
  } catch (e) {
    Erros.anotar('treino.play', e);
  }
  window.Extra?.acordar(true);
  if (!$('dlg').open) $('dlg').showModal();
}
/* fala os exercícios do dia e o primeiro, antes do primeiro passo */
function anunciar(g: Guiado) {
  const seguir = () => {
    g.t0 = Date.now();
    mostrarPasso(g);
  };
  if (!window.Roteiro) return seguir();
  Roteiro.comecar({
    el: $('play'),
    itens: g.ids.map(id => {
      const q = g.dose(id);
      return {
        id,
        nome: EX[id].n,
        sets: q.sets,
        reps: q.reps,
        sec: EX[id].time ? q.sec : 0,
        lado: !!EX[id].side,
      };
    }),
    somLigado: somLig,
    nome: base().nome,
    primeiro: g.steps[0].id!,
    seguir,
  });
}
$('dlg').addEventListener('close', () => {
  if ($('dlg').open) return;
  window.Extra?.acordar(false);
  clearInterval(iv);
  parar();
  window.Treinador?.fechar();
  if (!$('dlg').open) window.Voz?.parar();
});
/* a música segue com o app em segundo plano; ao voltar, religa só se o aparelho a parou */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('dlg').open && $('pf') && (!rk || AC?.state != 'running')) retomar?.();
});
$('exList').addEventListener('click', e => {
  const id = e.target!.closest('[data-cam]')?.dataset.cam;
  if (id) {
    const q = doseDe(id);
    treinar(id, EX[id].time ? q.sec : q.reps);
  }
});
