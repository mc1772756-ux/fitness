/* ---------- Rock instrumental do treino, gerado no aparelho (sem arquivo e sem direito autoral) ---------- */
/* Cada exercício tem sua música (tom e riff). Um compasso dura o mesmo que metade da repetição da figura: desce em um, sobe no outro */
const bpmDe = id => (id == 'marcha' ? 125 : 160);
/* Estilos inspirados na energia do rock clássico, com riffs próprios (nada copiado de música existente).
   r: nota de cada colcheia sobre o tom (null = pausa); g: colcheias em galope; bu e cx: tempos do bumbo e da caixa */
const ESTILOS = [
  {
    nome: 'hard rock de arena',
    r: [0, null, 0, 7, null, 5, 0, null],
    bu: [0, 2, 2.5],
    cx: [1, 3],
    dur: 0.9,
  },
  {
    nome: 'heavy dos anos 70',
    r: [0, 0, null, 3, 0, null, 6, 5],
    bu: [0, 1.5, 2],
    cx: [2],
    dur: 1.7,
  },
  {
    nome: 'metal galopado',
    r: [0, 0, 0, 1, 0, 0, 5, 3],
    g: true,
    bu: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    cx: [1, 3],
    dur: 0.5,
  },
  {
    nome: 'blues rock pesado',
    r: [0, 3, 5, 0, 6, 5, 3, -2],
    bu: [0, 0.75, 2, 2.75],
    cx: [1, 3],
    dur: 0.9,
  },
];
const ORDEM = ['agachamento', 'flexao', 'remada', 'ponte', 'marcha', 'supino', 'prancha', 'afundo'];
function faixa(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const k = ORDEM.indexOf(id);
  return {
    tom: [40, 38, 36, 41, 43][h % 5],
    e: ESTILOS[(k < 0 ? h >>> 4 : k) % 4],
    solo: (h >>> 8) % 3,
  };
}
const Hz = m => 440 * 2 ** ((m - 69) / 12);
let RUIDO = null,
  SUJO = null;
/* Agenda um compasso de 4 tempos a partir de t. calmo = descanso */
function compasso(c, saida, t, id, calmo, n) {
  const f = faixa(id),
    b = 60 / (calmo ? bpmDe(id) / 2 : bpmDe(id)),
    col = b / 2;
  if (!RUIDO || RUIDO.sampleRate != c.sampleRate) {
    RUIDO = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = RUIDO.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  SUJO ??= Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 6));
  const env = (no, q, v, d, a = 0.005) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, q);
    g.gain.exponentialRampToValueAtTime(v, q + a);
    g.gain.exponentialRampToValueAtTime(0.0001, q + d);
    no.connect(g).connect(saida);
  };
  const nota = (m, q, d, v, tipo, corte, sujo, a) => {
    const o = c.createOscillator(),
      lp = c.createBiquadFilter();
    o.type = tipo;
    o.frequency.value = Hz(m);
    lp.type = 'lowpass';
    lp.frequency.value = corte;
    if (sujo) {
      const w = c.createWaveShaper();
      w.curve = SUJO;
      o.connect(w).connect(lp);
    } else o.connect(lp);
    env(lp, q, v, d, a);
    o.start(q);
    o.stop(q + d + 0.05);
  };
  const ruido = (q, d, v, tipo, hz) => {
    const o = c.createBufferSource(),
      fl = c.createBiquadFilter();
    o.buffer = RUIDO;
    fl.type = tipo;
    fl.frequency.value = hz;
    o.connect(fl);
    env(fl, q, v, d, 0.002);
    o.start(q, Math.random() * 0.5, d + 0.05);
  };
  const bumbo = (q, v) => {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(150, q);
    o.frequency.exponentialRampToValueAtTime(42, q + 0.14);
    env(o, q, v, 0.24);
    o.start(q);
    o.stop(q + 0.28);
  };
  if (calmo) {
    const acorde = f.tom + [0, -4, -7, -2][n % 4],
      terca = n % 4 ? 4 : 3;
    nota(acorde, t, b * 4, 0.12, 'sine', 600, false, 0.3);
    nota(acorde - 12, t, b * 4, 0.16, 'sine', 300, false, 0.3);
    [12, 19, 24, 12 + terca + 12, 31, 12 + terca + 12, 24, 19].forEach((x, i) =>
      nota(acorde + x, t + i * col, col * 2.5, 0.07, 'triangle', 2200),
    );
    bumbo(t, 0.12);
    ruido(t + 2 * b, 0.12, 0.03, 'highpass', 5000);
    return b * 4;
  }
  const e = f.e,
    base = f.tom + [0, 0, -2, 3][(n >> 1) % 4];
  for (let i = 0; i < 8; i++) {
    const q = t + i * col,
      r = e.r[i];
    ruido(q, 0.045, i % 2 ? 0.045 : 0.08, 'highpass', 7000);
    if (n % 8 >= 4)
      nota(
        base + 24 + [0, 3, 5, 7, 10, 12, 10, 7][(i + f.solo * 3) % 8],
        q,
        col * 0.9,
        0.04,
        'square',
        3200,
      );
    if (r == null) continue;
    const x = base + r;
    /* grave: uma onda pura embaixo, para fones e caixas, e uma distorcida cujos harmônicos aparecem no celular */
    for (const [d, dur] of e.g
      ? [
          [0, col * 0.45],
          [col / 2, col * 0.22],
          [col * 0.75, col * 0.22],
        ]
      : [[0, col * e.dur]]) {
      nota(x - 12, q + d, dur, 0.22, 'sine', 300);
      nota(x - 12, q + d, dur, 0.12, 'sawtooth', 650, true);
      for (const k of [0, 7, 12]) nota(x + k, q + d, dur, 0.04, 'sawtooth', 2100, true);
    }
  }
  for (const i of e.bu) {
    bumbo(t + i * b, i % 1 ? 0.45 : 0.75);
  }
  for (const i of e.cx) {
    ruido(t + i * b, 0.18, 0.3, 'bandpass', 1700);
    nota(52, t + i * b, 0.1, 0.14, 'triangle', 900);
  }
  if (!n) ruido(t, 1, 0.18, 'highpass', 4000);
  return b * 4;
}
let rockLig = true;
try {
  rockLig = localStorage.getItem('passo-prato-rock') != '0';
} catch {}
let rk = null,
  voz = false;
/* O treinador por voz avisa quando fala: a música abaixa para dar para ouvir */
const volRock = () => (voz ? 0.25 : 0.9);
addEventListener('passo:voz', e => {
  voz = !!e.detail;
  if (rk) rk.g.gain.setTargetAtTime(volRock(), AC.currentTime, 0.08);
});
function parar() {
  if (!rk) return;
  clearInterval(rk.iv);
  const { g, cp } = rk,
    t = AC.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(g.gain.value, t);
  g.gain.linearRampToValueAtTime(0, t + 0.08);
  setTimeout(() => {
    g.disconnect();
    cp.disconnect();
  }, 150);
  rk = null;
}
/* Toca a música do trecho atual e põe a figura no mesmo ponto de partida */
function tocar(id, calmo) {
  parar();
  figT0 = performance.now();
  figPausa = null;
  if (!rockLig || document.hidden) return;
  try {
    AC ??= new (window.AudioContext || webkitAudioContext)();
    if (AC.state != 'running') AC.resume();
    const g = AC.createGain(),
      cp = AC.createDynamicsCompressor();
    g.gain.value = volRock();
    g.connect(cp).connect(AC.destination);
    let t = AC.currentTime + 0.05,
      n = 0;
    const enche = () => {
      if (t < AC.currentTime) t = AC.currentTime + 0.05;
      while (t < AC.currentTime + 1.2) t += compasso(AC, g, t, id, calmo, n++);
    };
    figT0 += 50 + (AC.outputLatency || 0) * 1000;
    rk = { g, cp, iv: setInterval(enche, 250), id, calmo };
    enche();
  } catch {}
}
