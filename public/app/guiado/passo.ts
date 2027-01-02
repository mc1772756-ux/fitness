/* ---------- Treino guiado: a tela de cada passo ---------- */
/* Instrução da série leve: metade do esforço, para preparar o movimento */
function textoLeve(s: Passo, q: Dose) {
  const quanto = s.sec ? `${s.sec} segundos` : `${Math.ceil(q.reps / 2)} repetições`;
  const lado = EX[s.id!].side ? ' de cada lado' : '';
  const como = comPeso(s.id!) ? 'com metade da carga' : 'devagar';
  return `Série leve para preparar: ${quanto}${lado}, ${como}.`;
} /* as vozes do fim ocupam memória: abrem só perto dele */
function prepararFim(g: Guiado) {
  if (g.i < g.steps.length - 3) return;
  window.Falas?.carregar('fim');
  window.Falas?.carregar('conversa');
}
/* o que a tela mostra: s é o passo; n, o exercício dele (no descanso, o seguinte) */
interface Visto {
  s: Passo;
  n: Passo;
  e: Exercicio;
  q: Dose;
  cam: boolean;
}
function textoDoPasso(g: Guiado, { s, n, e, q }: Visto) {
  const par = esc(g.par);
  if (s.rest) {
    const serie = n.s ? `, série ${n.s} de ${q.sets}` : '';
    const vez = g.par && n.s ? `, ${n.par ? 'vez de ' + par : 'sua vez'}` : '';
    return `A seguir: ${e.n}${serie}${vez}`;
  }
  const vez = g.par && s.s ? `<b>${n.par ? 'Vez de ' + par : 'Sua vez'}.</b> ` : '';
  if (s.leve) return vez + textoLeve(s, q);
  if (s.warm)
    return (
      vez +
      `Aqueça por ${s.sec / 60} minutos.` +
      (semPular(s) ? ' Pelo seu perfil, faça o tempo todo.' : '')
    );
  if (s.cool) return textoAlongar(g, s);
  const quanto = s.sec ? s.sec + ' segundos' : q.reps + ' repetições';
  return `${vez}Série ${s.s} de ${q.sets}: ${quanto}${e.side ? ' de cada lado' : ''}`;
}
/* no descanso: o que pegar para o próximo exercício */
function textoSeparar(g: Guiado, { s, n }: Visto) {
  const anterior = g.steps[g.i - 1]?.id;
  if (!s.rest || anterior == n.id) return '';
  const coisas = separar(n.id!);
  return coisas ? `<p class="small">Separe ${coisas}.</p>` : '';
}
/* pressão alta ou problema no coração: o aquecimento não se pula */
const semPular = (s: Passo) => !!s.warm && !!(pf().care.d.has || pf().care.d.cardio);
function rotuloSeguir(s: Passo, ultimo: boolean) {
  if (s.troca) return 'Começar já';
  if (s.rest) return 'Pular descanso';
  if (s.warm) return 'Já aqueci';
  if (s.cool) return ultimo ? 'Concluir treino' : 'Próximo alongamento';
  return s.leve ? 'Concluí a série leve' : 'Concluí a série';
}
function htmlDoPasso(g: Guiado, v: Visto) {
  const { s, e, cam } = v;
  const serie = s.s || s.leve;
  const ultimo = g.i == g.steps.length - 1;
  return (
    '<div class="row" style="justify-content:space-between;flex-wrap:nowrap">' +
    `<div class="bar" style="flex:1"><i style="width:${(g.i / g.steps.length) * 100}%"></i></div>` +
    '<button class="link" id="quit">Sair</button></div>' +
    '<svg class="stage" data-live id="pf" role="img"></svg>' +
    `<div class="in"><h2>${s.troca ? 'Troquem' : s.rest ? 'Descanse' : s.respira ? 'Respire' : e.n}</h2>` +
    `<p>${textoDoPasso(g, v)}</p>` +
    textoSeparar(g, v) +
    (serie || s.cool ? '<button class="ghost" id="pre" hidden></button>' : '') +
    (s.sec
      ? '<div class="clock" id="clk" role="timer"></div>'
      : (ritmada(s) ? '<div class="clock" id="reps" role="timer"></div>' : '') +
        `<p class="small">${e.s[1]} ${e.s[2]}</p>`) +
    '<p class="small" id="faixa"></p>' +
    `<div class="row"><button class="btn" id="nx"${semPular(s) ? ' hidden disabled' : ''}>` +
    `${rotuloSeguir(s, ultimo)}</button>` +
    (s.sec || ritmada(s) ? '<button class="ghost" id="ps">Pausar</button>' : '') +
    (cam ? '<button class="ghost" id="cm">Contar com a câmera</button>' : '') +
    (serie ? '<button class="link" id="tr">Trocar ou pular</button>' : '') +
    (serie && separar(s.id!) && livreDe(g, s.id!)
      ? '<button class="link" id="ocupado">Aparelho ocupado</button>'
      : '') +
    `<button class="link" id="flow" aria-pressed="${flowLigado()}">` +
    `${flowLigado() ? 'Desligar modo flow' : 'Modo flow: sem tocar'}</button>` +
    (g.i ? '<button class="link" id="bk">Voltar</button>' : '') +
    (s.cool && !ultimo ? '<button class="link" id="fim">Concluir treino</button>' : '') +
    `<button class="link" id="rk" aria-pressed="${rockLig}">` +
    `${rockLig ? 'Desligar música' : 'Ligar música'}</button></div></div>`
  );
}
function mostrarPasso(g: Guiado) {
  guardarPesoDigitado();
  prepararFim(g);
  window.Treinador?.fechar();
  clearInterval(iv);
  guardarAndamento(g);
  g.inicioSerie = Infinity;
  g.relogio = null;
  const s = g.steps[g.i];
  const n = s.rest ? g.steps[g.i + 1] : s;
  const q = g.dose(n.id!);
  const cam = !!(s.s && window.Treinador?.suporta(s.id!));
  const v: Visto = { s, n, e: EX[n.id!], q, cam };
  /* cada passo tem a sua pausa */
  const pausa = { ligada: false };
  $('play').innerHTML = htmlDoPasso(g, v);
  $('play').classList.toggle('calma', !!s.cool);
  ligarMusica(g, v, pausa);
  setFig($('pf'), n.id!);
  if (!s.par) painelSerie(s, q, $('play').querySelector('.in > p.small'), !g.steps[g.i + 1]);
  painelEsforco(g, $('play').querySelector('.in > p'));
  ligarBotoes(g);
  falarPasso(v);
  if (cam) $('cm').onclick = () => contarComCamera(g, v);
  /* na série, a música só entra na contagem, no fim do preparo */
  if (!(s.s || s.leve)) musicaDoPasso(g);
  avisarPasso(g, v, pausa);
  relogioDoPasso(g, v, pausa);
}
function ligarMusica(g: Guiado, { s, n }: Visto, pausa: { ligada: boolean }) {
  const lista = s.warm ? 'ignicao' : s.cool ? 'calmaria' : playlistDe(g.dt, g.curto);
  const [pl, ideia] = PLAYLISTS[lista];
  const mu = window.Banda?.faixaDe(s.cool ? 'alongar' : n.id!, g.dt);
  $('faixa').innerHTML =
    `♪ <b>${pl}</b>${mu ? ` · ${esc(mu.nome)}<br>${esc(mu.frase)}` : `<br>${ideia}`}`;
  $('faixa').hidden = !rockLig;
  window.Extra?.botoes($('faixa'), mu?.nome, () => mostrarPasso(g));
  retomar = () => {
    if (!pausa.ligada) musicaDoPasso(g);
  };
  $('rk').onclick = () => {
    rockLig = !rockLig;
    Guardado.gravar('passo-prato-rock', rockLig ? '1' : '0');
    $('rk').textContent = rockLig ? 'Desligar música' : 'Ligar música';
    $('rk').setAttribute('aria-pressed', rockLig);
    $('faixa').hidden = !rockLig;
    if (!rockLig) parar();
    else if (!pausa.ligada) musicaDoPasso(g);
  };
}
function ligarBotoes(g: Guiado) {
  $('quit').onclick = e =>
    g.feitos.size
      ? confirmar(e.target as HTMLElement, 'Sair sem salvar?', sairDoGuiado)
      : sairDoGuiado();
  $('nx').onclick = () => proximoPasso(g);
  $('nx').focus();
  if ($('fim')) $('fim').onclick = () => concluirGuiado(g);
  if ($('bk'))
    $('bk').onclick = () => {
      g.i--;
      mostrarPasso(g);
    };
  if ($('tr')) $('tr').onclick = () => trocarExercicio(g);
  botaoOcupado(g);
  botaoFlow(g);
}
function falarPasso({ s, n, e, q }: Visto) {
  let tipo = 'serie';
  if (s.rest) tipo = 'descanso';
  else if (s.leve) tipo = 'leve';
  else if (s.warm) tipo = 'aquecer';
  else if (s.cool) tipo = 'alongar';
  window.Voz?.passo($('play'), {
    tipo,
    nome: e.n,
    serie: s.rest ? n.s : s.s,
    series: q.sets,
    reps: q.reps,
    sec: s.falta || s.sec || 0,
    lado: !!e.side,
  });
}
function contarComCamera(g: Guiado, { s, q }: Visto) {
  window.Voz?.pausarContagem();
  const pausei = $('ps')?.textContent == 'Pausar';
  if (pausei) $('ps').click();
  const mesmo = () => g.steps[g.i] === s;
  treinar(
    s.id!,
    s.falta || s.sec || q.reps,
    () => {
      if (mesmo()) proximoPasso(g);
    },
    () => {
      if (pausei && mesmo() && $('ps')?.textContent == 'Continuar') $('ps').click();
    },
  );
}
function avisarPasso(g: Guiado, { s, n, q }: Visto, pausa: { ligada: boolean }) {
  try {
    if (somLig) AC ??= new (window.AudioContext || webkitAudioContext)();
  } catch (e) {
    Erros.anotar('passo.avisarPasso', e);
  }
  const aqueceu = g.steps[g.i - 1]?.warm;
  let comeco = null;
  if (s.leve || aqueceu) comeco = '_proximo';
  else if (s.rest && n.s == q.sets && q.sets > 1) comeco = '_ultima';
  else if (s.cool) comeco = '_proximo';
  window.Aviso?.passo({
    linha: $('nx').parentNode as Element,
    ctx: somLig ? AC : null,
    id: s.rest || s.leve || s.cool || (s.s == 1 && aqueceu) ? n.id : null,
    comeco,
    pausado: () => pausa.ligada,
  });
}
