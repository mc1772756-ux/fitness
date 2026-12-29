/* ---------- Caminhada guiada ---------- */
/* Avisos por voz no tempo certo, respeitando o que a saúde da pessoa permite */
function roteiroCaminhada(min: number): [number, string][] {
  const p = pf();
  const c = p.care;
  const cuidado = !!(
    c.d.has ||
    c.d.cardio ||
    c.d.gest ||
    c.hipo ||
    p.lim.length ||
    +p.idade >= 65 ||
    p.nivel == 'ini' ||
    p.pend
  );
  const total = min * 60;
  const inicio =
    'Comece devagar. Com dor no peito, falta de ar ou tontura, pare. Se não passar, ligue 192.' +
    (c.hipo ? ' Com tremor ou suor frio, pare e meça a glicemia.' : '');
  const acelerar = c.d.gest
    ? 'Siga num ritmo confortável, conseguindo conversar.'
    : cuidado
      ? 'Aumente um pouco o passo, ainda falando frases inteiras.'
      : 'Agora acelere. Deve dar para conversar, mas não para cantar.';
  return [
    [0, inicio],
    [Math.min(300, Math.round(total * 0.2)), acelerar],
    [Math.round(total / 2), 'Metade do tempo.'],
    [total - 60, 'Último minuto. Vá diminuindo o passo.'],
    [total, 'Caminhada concluída. Bom trabalho.'],
  ];
}
let andando: CaminhadaEmCurso | null = null;
/* Avisa a música para baixar enquanto a voz fala (mesmo evento do treino por voz) */
const avisarVoz = (on: boolean) => dispatchEvent(new CustomEvent('passo:voz', { detail: on }));
function dizer(texto: string) {
  const tela = $('camFala');
  if (tela) tela.textContent = texto;
  const synth = window.speechSynthesis;
  if (!synth || !$('camVoz')?.checked) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'pt-BR';
  u.volume = window.Extra?.vol('voz') ?? 1;
  u.onstart = () => avisarVoz(true);
  u.onend = u.onerror = () => avisarVoz(false);
  synth.speak(u);
}
/* Ao completar, a última fala termina em vez de ser cortada */
function pararCaminhada(completa?: boolean) {
  if (!andando) return;
  clearInterval(andando.relogio);
  if (andando.livro) Tocador.parar();
  andando = null;
  if (!completa) {
    window.speechSynthesis?.cancel();
    avisarVoz(false);
  }
  window.Extra?.acordar(false);
  if (window.Musicas?.tocando()?.chave == 'caminhada') Musicas.parar();
}
function caminhadaGuiada(dt: string, min: number, livro?: string) {
  const comecar = () => telaCaminhada(dt, min, livro);
  if (pf().care.check) precheck(['caminhada'], dt, undefined, comecar);
  else comecar();
}
function telaCaminhada(dt: string, min: number, livro?: string) {
  pararCaminhada();
  $('play').innerHTML =
    '<div class="row" style="justify-content:flex-end"><button class="link" id="quit">Sair' +
    '</button></div><div class="in" style="align-content:center;justify-items:start">' +
    `<h2>Caminhada de ${min} minutos</h2><div class="clock" id="camT" role="timer"></div>` +
    '<p id="camFala" role="status"></p>' +
    (livro ? '<div id="camLivro" class="livro-agora" role="status"></div>' : '') +
    '<label style="display:flex;gap:12px;align-items:center"><input type="checkbox" id="camVoz" ' +
    'checked style="width:24px;height:24px;flex:none">Avisos por voz</label>' +
    '<div class="row"><button class="btn" id="camFim">Terminar e salvar</button>' +
    '<button class="ghost" id="camPausa">Pausar</button></div></div>';
  if (!$('dlg').open) $('dlg').showModal();
  andando = { dt, min, feito: 0, desde: Date.now(), passo: 0, roteiro: roteiroCaminhada(min) };
  andando!.relogio = setInterval(marcar, 500);
  $('quit').onclick = () => {
    pararCaminhada();
    $('dlg').close();
  };
  $('camPausa').onclick = pausarCaminhada;
  $('camFim').onclick = () => encerrar(false);
  // com livro, ele é o som da caminhada
  if (livro) {
    window.Musicas?.parar();
    Tocador.comecar(livro);
  } else if (window.Musicas && Musicas.tocando()?.chave != 'caminhada') Musicas.caminhar();
  andando!.livro = livro;
  window.Extra?.acordar(true);
  marcar();
}
const decorrido = () =>
  andando!.feito + (andando!.desde ? Math.floor((Date.now() - andando!.desde) / 1000) : 0);
function marcar() {
  if (!andando) return;
  const s = decorrido();
  const resta = Math.max(0, andando.min * 60 - s);
  $('camT').textContent = Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0');
  let texto = '';
  while (andando.passo < andando.roteiro.length && s >= andando.roteiro[andando.passo][0]) {
    texto = andando.roteiro[andando.passo++][1];
  }
  if (texto) dizer(texto);
  if (!resta) encerrar(true);
}
function pausarCaminhada() {
  if (andando!.desde) {
    andando!.feito = decorrido();
    andando!.desde = 0;
    const comMusica = window.Musicas?.tocando()?.chave == 'caminhada';
    andando!.retomarMusica = comMusica ? Musicas.suspender() : null;
    if (andando!.livro) Tocador.pausar();
  } else if (andando!.livro) {
    andando!.desde = Date.now();
    Tocador.continuar();
  } else {
    andando!.desde = Date.now();
    if (andando!.retomarMusica) andando!.retomarMusica();
    else if (window.Musicas && Musicas.tocando()?.chave != 'caminhada') Musicas.caminhar();
  }
  $('camPausa').textContent = andando!.desde ? 'Pausar' : 'Continuar';
}
/* Menos de 5 minutos não vira treino registrado */
function encerrar(completa: boolean) {
  const { dt, min } = andando!;
  const feitos = completa ? min : Math.round(decorrido() / 60);
  pararCaminhada(completa);
  $('dlg').close();
  if (feitos < 5) {
    toast('Foram menos de 5 minutos, então não anotei.');
    return;
  }
  finish(dt, 'caminhada', feitos, ['caminhada']);
}
$('dlg').addEventListener('close', () => {
  if ($('dlg').open || !andando) return;
  // Esc ou o "voltar" do Android: com 5 minutos ou mais, guarda o que foi feito
  if (decorrido() >= 300) encerrar(false);
  else pararCaminhada();
});
