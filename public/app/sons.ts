/* ---------- Sons: bateria gerada no aparelho ---------- */
let AC: AudioContext | null = null,
  somLig = true;
somLig = Guardado.ler('passo-prato-som') != '0';
/* cada som é calculado uma vez (app/bateria.ts) e guardado */
const PRONTOS: Record<string, AudioBuffer> = {};
let botao: AudioBufferSourceNode | null = null;
/* botões de aba com timbre próprio; as outras usam a bateria */
const DA_ABA: Record<string, (R: number, n: string) => Float32Array> = {
  exercicio: tocarGuitarra,
  /* a aba Sono do menu se chama "dormir" por dentro */
  dormir: tocarBaixo,
  dieta: (R, n) => tocarBateria(R, 'dieta-' + n),
  inicio: (R, n) => tocarTeclado(R, 'orgao', n),
  agenda: (R, n) => tocarTeclado(R, 'orgao', n),
  perfil: (R, n) => tocarTeclado(R, 'sintetizador', n),
  ajustes: (R, n) => tocarTeclado(R, 'piano', n),
};
/* força: 1 no botão principal; menor nos menos importantes */
function som(n: string, forca = 1) {
  if (!somLig) return;
  try {
    AC ??= new (window.AudioContext || webkitAudioContext)();
    if (AC.state != 'running') AC.resume();
    const doBotao = n == 'toque' || n == 'marca' || n == 'desmarca';
    const curto = doBotao || n == 'aba';
    /* série, recorde e fim do treino são sempre na guitarra */
    const momento = n == 'serie' || n == 'recorde' || n == 'fim';
    const aba = doBotao ? Object.keys(DA_ABA).find(a => $(a) && !$(a).hidden) : undefined;
    const chave = aba ? aba + '-' + n : n;
    let buf = PRONTOS[chave];
    if (!buf) {
      const R = AC.sampleRate;
      const onda =
        n == 'aba'
          ? tocarTeclado(R, 'piano', 'toque')
          : (momento ? tocarGuitarra : aba ? DA_ABA[aba] : tocarBateria)(R, n);
      buf = AC.createBuffer(1, onda.length, AC.sampleRate);
      buf.getChannelData(0).set(onda);
      PRONTOS[chave] = buf;
    }
    const fonte = AC.createBufferSource(),
      g = AC.createGain();
    fonte.buffer = buf;
    g.gain.value = (window.Extra?.vol('avisos') ?? 1) * forca;
    fonte.connect(g).connect(AC.destination);
    /* um toque novo corta o anterior, para os sons não se embolarem */
    if (curto) {
      botao?.stop(AC.currentTime + 0.02);
      botao = fonte;
    }
    fonte.start();
  } catch (e) {
    Erros.anotar('sons.som', e);
  }
}
addEventListener(
  'click',
  e => {
    const b = e.target!.closest?.('button,nav a,.drop,summary');
    if (!b || b.disabled || e.target!.matches('input')) return;
    /* trocar de aba: piano baixo, igual em todas */
    if (b.matches('nav a, #engrenagem')) return som('aba', 0.35);
    /* cheio, contorno (ou o que abre e fecha) e o resto */
    som('toque', b.matches('.btn') ? 1 : b.matches('.ghost, .drop, summary') ? 0.6 : 0.4);
  },
  true,
);
addEventListener(
  'change',
  e => {
    if (e.target!.id != 'somOn' && e.target!.matches?.('[type=checkbox],[type=radio]'))
      som(e.target!.checked ? 'marca' : 'desmarca', 0.6);
  },
  true,
);
