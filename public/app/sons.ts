/* ---------- Sons, gerados no aparelho ---------- */
let AC: AudioContext | null = null,
  somLig = true;
somLig = Guardado.ler('passo-prato-som') != '0';
/* [frequência, início, duração, volume, tipo, frequência final] */
const SOM: Record<string, [number, number, number, number, OscillatorType, number?][]> = {
  /* todo botão: o mesmo toque, baixo e simples */
  toque: [[660, 0, 0.13, 0.045, 'sine', 520]],
  marca: [[740, 0, 0.13, 0.05, 'sine', 990]],
  desmarca: [[740, 0, 0.13, 0.045, 'sine', 520]],
  conta: [[660, 0, 0.13, 0.13, 'triangle']],
  /* contagem 3, 2, 1, já: um arpejo que sobe e fecha num acorde */
  conta3: [
    [523, 0, 0.18, 0.13, 'triangle'],
    [1047, 0, 0.12, 0.025, 'sine'],
  ],
  conta2: [
    [659, 0, 0.18, 0.13, 'triangle'],
    [1319, 0, 0.12, 0.025, 'sine'],
  ],
  conta1: [
    [784, 0, 0.18, 0.13, 'triangle'],
    [1568, 0, 0.12, 0.025, 'sine'],
  ],
  ja: [
    [1047, 0, 0.45, 0.13, 'triangle'],
    [784, 0, 0.45, 0.07, 'sine'],
    [659, 0, 0.45, 0.07, 'sine'],
  ],
  erro: [[220, 0, 0.13, 0.13, 'triangle', 170]],
  /* momentos importantes: acordes que soam mais tempo */
  serie: [
    [659, 0, 0.18, 0.12, 'triangle'],
    [988, 0.11, 0.45, 0.13, 'triangle'],
    [1976, 0.11, 0.3, 0.025, 'sine'],
  ],
  recorde: [
    [784, 0, 0.15, 0.11, 'triangle'],
    [988, 0.09, 0.15, 0.11, 'triangle'],
    [1175, 0.18, 0.15, 0.11, 'triangle'],
    [1568, 0.27, 0.7, 0.12, 'triangle'],
    [2349, 0.33, 0.6, 0.025, 'sine'],
    [784, 0.27, 0.7, 0.07, 'sine'],
  ],
  fim: [
    [131, 0, 0.5, 0.2, 'sine', 65],
    [523, 0.08, 0.16, 0.1, 'triangle'],
    [659, 0.2, 0.16, 0.1, 'triangle'],
    [784, 0.32, 0.16, 0.1, 'triangle'],
    [1047, 0.46, 0.9, 0.11, 'triangle'],
    [659, 0.46, 0.9, 0.07, 'sine'],
    [784, 0.46, 0.9, 0.07, 'sine'],
    [2093, 0.56, 0.7, 0.02, 'sine'],
  ],
};
function som(n: string) {
  if (!somLig) return;
  try {
    AC ??= new (window.AudioContext || webkitAudioContext)();
    if (AC.state != 'running') AC.resume();
    const t = AC.currentTime + 0.005;
    for (const [f, i, d, v, w, f2] of SOM[n]) {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = w;
      o.frequency.setValueAtTime(f, t + i);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + i + d);
      /* sobe em 5 ms: começar no volume cheio estala */
      const alto = Math.max(0.0002, v * (window.Extra?.vol('avisos') ?? 1));
      g.gain.setValueAtTime(0.0001, t + i);
      g.gain.exponentialRampToValueAtTime(alto, t + i + 0.005);
      /* some aos poucos: queda curta demais soa como estalo */
      g.gain.exponentialRampToValueAtTime(alto * 0.02, t + i + d);
      g.gain.linearRampToValueAtTime(0, t + i + d + 0.02);
      o.connect(g).connect(AC.destination);
      o.start(t + i);
      o.stop(t + i + d + 0.02);
    }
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
