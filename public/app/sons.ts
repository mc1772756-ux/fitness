/* ---------- Sons: guitarra gerada no aparelho ---------- */
let AC: AudioContext | null = null,
  somLig = true;
somLig = Guardado.ler('passo-prato-som') != '0';
/* cada som é calculado uma vez (app/guitarra.ts) e guardado */
const PRONTOS: Record<string, AudioBuffer> = {};
let botao: AudioBufferSourceNode | null = null;
function som(n: string) {
  if (!somLig) return;
  try {
    AC ??= new (window.AudioContext || webkitAudioContext)();
    if (AC.state != 'running') AC.resume();
    let buf = PRONTOS[n];
    if (!buf) {
      const onda = tocarCorda(AC.sampleRate, n);
      buf = AC.createBuffer(1, onda.length, AC.sampleRate);
      buf.getChannelData(0).set(onda);
      PRONTOS[n] = buf;
    }
    const fonte = AC.createBufferSource(),
      g = AC.createGain();
    fonte.buffer = buf;
    g.gain.value = window.Extra?.vol('avisos') ?? 1;
    fonte.connect(g).connect(AC.destination);
    /* um toque novo corta o anterior, para os acordes não se embolarem */
    if (n == 'toque' || n == 'marca' || n == 'desmarca') {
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
    som('toque');
  },
  true,
);
addEventListener(
  'change',
  e => {
    if (e.target!.id != 'somOn' && e.target!.matches?.('[type=checkbox],[type=radio]'))
      som(e.target!.checked ? 'marca' : 'desmarca');
  },
  true,
);
