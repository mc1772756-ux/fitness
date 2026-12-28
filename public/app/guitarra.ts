/* ---------- Guitarra sintetizada no aparelho (corda dedilhada, Karplus-Strong) ---------- */
/* nota: início em s, número MIDI, duração em s, quanto a corda demora a sumir, bend, vibrato */
type NotaCorda = [number, number, number, number?, number?, number?];
/* saturação, corte dos agudos em Hz, eco, volume de pico */
type Amp = [number, number, number, number];

/* botões (timbre I, em acorde) e momentos (timbre E, rock) */
const LIMPO: Amp = [4, 3400, 0.2, 0.1];
const ROCK: Amp = [7, 3800, 0.22, 0.3];
const ABAFA = 0.25;

const GUITARRA: Record<string, [Amp, NotaCorda[]]> = {
  toque: [
    LIMPO,
    [
      [0, 52, 0.55, 2],
      [0.012, 59, 0.55, 2],
    ],
  ],
  marca: [
    LIMPO,
    [
      [0, 52, 0.2, 2],
      [0.012, 59, 0.2, 2],
      [0.12, 57, 0.65, 2],
      [0.132, 64, 0.65, 2],
    ],
  ],
  desmarca: [
    LIMPO,
    [
      [0, 57, 0.2, 2],
      [0.012, 64, 0.2, 2],
      [0.12, 52, 0.65, 2],
      [0.132, 59, 0.65, 2],
    ],
  ],
  /* contagem 3, 2, 1, já: sobe e fecha num acorde */
  conta: [ROCK, [[0, 64, 0.14, ABAFA]]],
  conta3: [ROCK, [[0, 64, 0.18]]],
  conta2: [ROCK, [[0, 67, 0.18]]],
  conta1: [ROCK, [[0, 71, 0.18]]],
  ja: [
    ROCK,
    [
      [0, 76, 0.55],
      [0.01, 71, 0.55],
      [0.02, 64, 0.55],
    ],
  ],
  erro: [
    LIMPO,
    [
      [0, 45, 0.14, ABAFA],
      [0.1, 40, 0.22, ABAFA],
    ],
  ],
  serie: [
    ROCK,
    [
      [0, 71, 0.11],
      [0.11, 74, 0.11],
      [0.22, 74, 0.55, 2.5, 2, 0.25],
    ],
  ],
  recorde: [
    ROCK,
    [
      [0, 71, 0.1],
      [0.1, 74, 0.1],
      [0.2, 76, 0.1],
      [0.3, 79, 0.8, 4, 0, 0.4],
    ],
  ],
  fim: [
    ROCK,
    [
      [0, 64, 0.13],
      [0.13, 67, 0.13],
      [0.26, 69, 0.13],
      [0.39, 71, 0.13],
      [0.52, 74, 0.13],
      [0.65, 76, 0.13],
      [0.78, 74, 0.45, 2.5, 2],
      [1.23, 79, 0.11],
      [1.34, 76, 1.3, 5, 0, 0.4],
    ],
  ],
};

/* sorteio com semente fixa: cada som sai sempre igual */
function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
}

/* soma uma nota em `buf`: um período de ruído que se repete, filtrado a cada volta */
function dedilhar(buf: Float32Array, R: number, nota: NotaCorda, ruido: () => number) {
  const [ini, midi, dur, decai = 2.5, sobe = 0, vibra = 0] = nota;
  const f = 440 * 2 ** ((midi - 69) / 12);
  const n = Math.round(R / f - 0.5);
  const y = new Float32Array(Math.floor(R * dur * 1.3) + n);
  const bruto = Array.from({ length: n }, ruido);
  for (let i = 0; i < n; i++) y[i] = (bruto[i] + bruto[(i + n - 1) % n]) / 2;
  const g = 10 ** (-3 / (f * decai));
  for (let i = n; i < y.length; i++) y[i] = g * 0.5 * (y[i - n] + y[i > n ? i - n - 1 : 0]);
  /* lê a corda um pouco mais rápido ou devagar: afina, faz o bend e o vibrato */
  const afina = f / (R / (n + 0.5));
  const a = Math.floor(R * ini);
  const total = Math.floor(R * dur);
  let pos = 0;
  for (let i = 0; i < total && a + i < buf.length; i++) {
    const t = i / R;
    const bend = sobe * Math.min(1, Math.max(0, (t - 0.06) / 0.16));
    const onda = Math.min(1, Math.max(0, (t - 0.25) / 0.2)) * Math.sin(2 * Math.PI * 5.8 * t);
    pos += afina * 2 ** ((bend + vibra * onda) / 12);
    const k = Math.min(y.length - 2, Math.floor(pos));
    const s = y[k] + (y[k + 1] - y[k]) * (pos - k);
    buf[a + i] += s * Math.min(1, (dur - t) / 0.03);
  }
}

/* amplificador: saturação, caixa (corta agudos e graves), eco curto e volume */
function amplificar(x: Float32Array, R: number, [ganho, corte, eco, pico]: Amp) {
  /* passa-baixa de 3ª ordem (um de 1ª e um de 2ª) e passa-alta em 90 Hz */
  const k = Math.tan((Math.PI * corte) / R);
  const a = k / (1 + k);
  const q = 1 / (1 + k + k * k);
  const b = k * k * q;
  const c1 = 2 * (k * k - 1) * q;
  const c2 = (1 - k + k * k) * q;
  const grave = Math.exp((-2 * Math.PI * 90) / R);
  let l = 0;
  let s1 = 0;
  let l1 = 0;
  let l2 = 0;
  let w1 = 0;
  let w2 = 0;
  let alto = 0;
  for (let i = 0; i < x.length; i++) {
    const s = Math.tanh(x[i] * ganho) / Math.tanh(ganho);
    l += 2 * a * ((s + s1) / 2 - l);
    s1 = s;
    const w = b * (l + 2 * l1 + l2) - c1 * w1 - c2 * w2;
    l2 = l1;
    l1 = l;
    alto = grave * (alto + w - w1);
    w2 = w1;
    w1 = w;
    x[i] = alto;
  }
  const d = Math.floor(R * 0.13);
  for (let i = x.length - 1; i >= d; i--) x[i] += eco * x[i - d];
  let max = 0;
  for (const v of x) max = Math.max(max, Math.abs(v));
  const fim = R * 0.03;
  for (let i = 0; i < x.length; i++)
    x[i] *= (pico / (max || 1)) * Math.min(1, (x.length - i) / fim);
  return x;
}

function tocarCorda(R: number, nome: string) {
  const [amp, notas] = GUITARRA[nome];
  const fim = Math.max(...notas.map(([ini, , dur]) => ini + dur));
  const buf = new Float32Array(Math.floor(R * (fim + 0.45)));
  const ruido = sorteio(7 + Object.keys(GUITARRA).indexOf(nome));
  for (const nota of notas) dedilhar(buf, R, nota, ruido);
  return amplificar(buf, R, amp);
}
