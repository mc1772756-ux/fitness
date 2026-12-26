/* ---------- Rock instrumental do treino, gerado no aparelho (sem arquivo e sem direito autoral) ---------- */
/* Cada exercício tem sua música (tom e riff). Um compasso dura o mesmo que metade da repetição da
   figura: desce em um, sobe no outro */
const BPM: Record<string, number> = {
  marcha: 125,
  caminhada: 158,
  marchasentada: 100,
  bicicleta: 100,
  escalador: 120,
};
const bpmDe = (id: string) => BPM[id] || 160;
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
function faixa(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const k = ORDEM.indexOf(id);
  return {
    tom: [40, 38, 36, 41, 43][h % 5],
    e: ESTILOS[(k < 0 ? h >>> 4 : k) % 4],
    solo: (h >>> 8) % 3,
  };
}
const Hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
let RUIDO: AudioBuffer | null = null,
  SUJO: Float32Array<ArrayBuffer> | null = null;
/* Agenda um compasso de 4 tempos a partir de t. calmo = descanso */
function compasso(
  c: BaseAudioContext,
  saida: AudioNode,
  t: number,
  id: string,
  calmo: boolean | undefined,
  n: number,
) {
  const f = faixa(id),
    b = 60 / (calmo ? bpmDe(id) / 2 : bpmDe(id)),
    col = b / 2;
  if (!RUIDO || RUIDO.sampleRate != c.sampleRate) {
    RUIDO = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = RUIDO.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  SUJO ??= Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 6));
  const env = (no: AudioNode, q: number, v: number, d: number, a = 0.005) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, q);
    g.gain.exponentialRampToValueAtTime(v, q + a);
    g.gain.exponentialRampToValueAtTime(0.0001, q + d);
    no.connect(g).connect(saida);
  };
  const nota = (
    m: number,
    q: number,
    d: number,
    v: number,
    tipo: OscillatorType,
    corte: number,
    sujo?: boolean,
    a?: number,
  ) => {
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
  const ruido = (q: number, d: number, v: number, tipo: BiquadFilterType, hz: number) => {
    const o = c.createBufferSource(),
      fl = c.createBiquadFilter();
    o.buffer = RUIDO;
    fl.type = tipo;
    fl.frequency.value = hz;
    o.connect(fl);
    env(fl, q, v, d, 0.002);
    o.start(q, Math.random() * 0.5, d + 0.05);
  };
  const bumbo = (q: number, v: number) => {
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
rockLig = Guardado.ler('passo-prato-rock') != '0';
let rk: RockTocando | null = null,
  voz = false;
/* A música fica sempre abaixo da voz, e abaixa mais enquanto a voz fala */
const volRock = () => (voz ? 0.13 : 0.45) * (window.Extra?.vol('musica') ?? 1);
addEventListener('passo:voz', e => {
  voz = !!e.detail;
  if (rk) rk.g.gain.setTargetAtTime(volRock(), AC!.currentTime, 0.08);
});
function parar() {
  window.Aviso?.calar();
  if (!rk) return;
  clearInterval(rk.iv!);
  const { g, cp } = rk,
    t = AC!.currentTime;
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
/* o: {calmo, ordem no treino, resta: segundos do descanso, voltas: compassos já tocados deste exercício} */
function tocar(id: string, o: PedidoRock) {
  const { calmo, ordem = 0, dia = today(), resta = 0, voltas = {} } = o;
  /* com a tela apagada a música segue de um trecho para o outro, mas não começa do zero */
  const emCurso = !!rk;
  parar();
  window.Musicas?.parar();
  figT0 = performance.now();
  figPausa = null;
  if (!rockLig || (document.hidden && !emCurso)) return;
  window.Extra?.sessao();
  window.Extra?.calarTeste();
  document.querySelector('#snSom audio')?.pause();
  try {
    AC ??= new (window.AudioContext || webkitAudioContext)();
    if (AC.state != 'running') AC.resume();
    const g = AC.createGain(),
      cp = AC.createDynamicsCompressor();
    g.gain.value = volRock();
    cp.threshold.value = -10;
    cp.knee.value = 12;
    cp.ratio.value = 3;
    cp.attack.value = 0.004;
    cp.release.value = 0.3;
    g.connect(cp).connect(AC.destination);
    const chave = (calmo ? 'd' : 'm') + ordem,
      bpm = bpmDe(id) * (window.Extra?.ritmo() ?? 1),
      fim = resta ? AC.currentTime + resta : 0;
    /* A segunda série continua a música de onde a primeira parou */
    let t = 0,
      n = voltas[chave] || 0;
    const enche = () => {
      if (t < AC!.currentTime) t = AC!.currentTime + 0.05;
      while (t < AC!.currentTime + (document.hidden ? 3 : 1.2)) {
        const durC = 240 / (calmo ? bpm / 2 : bpm);
        t += window.Banda?.pronta?.()
          ? Banda.compasso(AC!, g, t, {
              id,
              dia,
              ordem,
              calmo,
              n,
              bpm,
              camadas: o.camadas,
              final: !!o.final?.(),
              ultimo: !!fim && t + 2 * durC > fim && t + durC <= fim,
            })
          : compasso(AC!, g, t, id, calmo, n);
        n++;
        voltas[chave] = n;
      }
    };
    rk = { g, cp, iv: null, id, calmo, contar: o.contar };
    /* Espera os instrumentos abrirem, para não começar no som sintetizado e trocar no meio */
    const comecar = () => {
      if (rk?.g !== g || rk.iv) return;
      t = AC!.currentTime + 0.05;
      if (rk.contar && window.Extra) t = Extra.contagem(AC!, g, t);
      if (figPausa == null)
        figT0 = performance.now() + (t - AC!.currentTime + (AC!.outputLatency || 0)) * 1000;
      rk.iv = setInterval(enche, 250);
      enche();
    };
    window.Banda && !Banda.pronta() ? Banda.carregar(AC!).then(comecar) : comecar();
  } catch (e) {
    Erros.anotar('rock.tocar', e);
  }
}

/* Uma playlist por série de exercícios. A música de cada exercício está em musicas/ */
const PLAYLISTS = {
  ignicao: ['Ignição', 'Coragem para dar o primeiro passo.'],
  raiz: ['Raiz', 'Força que se constrói devagar.'],
  mare: ['Contra a Maré', 'Superação nos dias difíceis.'],
  folego: ['Fôlego', 'Liberdade e leveza.'],
  ultima: ['Última Série', 'Garra e orgulho de terminar.'],
  calmaria: ['Calmaria', 'Paz e recuperação.'],
};
const playlistDe = (dt: string, curto: boolean | OpcoesCurto | undefined) =>
  curto ? 'ultima' : weekPlan().o[new Date(dt + 'T12:00').getDay()]?.v == 'B' ? 'mare' : 'raiz';
