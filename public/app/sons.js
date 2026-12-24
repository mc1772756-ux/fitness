/* ---------- Sons, gerados no aparelho ---------- */
let AC = null,
  somLig = true;
try {
  somLig = localStorage.getItem('passo-prato-som') != '0';
} catch {}
/* [frequência, início, duração, volume, tipo, frequência final] */
const SOM = {
  toque: [[1900, 0, 0.022, 0.05, 'square', 900]],
  aba: [[520, 0, 0.05, 0.09, 'triangle', 380]],
  marca: [[1250, 0, 0.03, 0.07, 'triangle', 1700]],
  desmarca: [[1200, 0, 0.03, 0.06, 'triangle', 800]],
  acao: [
    [180, 0, 0.07, 0.2, 'sine', 90],
    [760, 0.012, 0.05, 0.06, 'triangle'],
  ],
  carimbo: [
    [120, 0, 0.11, 0.35, 'sine', 55],
    [2200, 0, 0.018, 0.04, 'square', 700],
  ],
  conta: [[660, 0, 0.09, 0.13, 'triangle']],
  ja: [[990, 0, 0.22, 0.16, 'triangle']],
  fim: [
    [120, 0, 0.11, 0.35, 'sine', 55],
    [523, 0.16, 0.14, 0.12, 'triangle'],
    [659, 0.28, 0.14, 0.12, 'triangle'],
    [784, 0.4, 0.3, 0.13, 'triangle'],
  ],
  erro: [[220, 0, 0.13, 0.13, 'triangle', 170]],
};
function som(n) {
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
      g.gain.setValueAtTime(Math.max(0.0002, v * (window.Extra?.vol('avisos') ?? 1)), t + i);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i + d);
      o.connect(g).connect(AC.destination);
      o.start(t + i);
      o.stop(t + i + d + 0.02);
    }
  } catch {}
}
addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('button,nav a,.drop,summary');
    if (!b || b.disabled || e.target.matches('input')) return;
    som(
      b.id == 'mark' || b.dataset.eat || b.id == 'scanSave'
        ? 'carimbo'
        : b.matches('nav a')
          ? 'aba'
          : b.classList.contains('btn') || b.classList.contains('drop') || b.dataset.fb
            ? 'acao'
            : 'toque',
    );
  },
  true,
);
addEventListener(
  'change',
  e => {
    if (e.target.id != 'somOn' && e.target.matches?.('[type=checkbox],[type=radio]'))
      som(e.target.checked ? 'marca' : 'desmarca');
  },
  true,
);
