// Gera um treino de exemplo de 30 minutos com a música do app:
// node tools/treino30.cjs saida.mp3
const { abrir } = require('../tests/navegador/lib.cjs');
const fs = require('fs');
const { execFileSync } = require('child_process');

const EXERCICIOS = [
  'agachamento', 'flexao', 'ponte', 'remada', 'afundo', 'desenvolvimento',
  'goblet', 'supino', 'terra', 'puxada', 'prancha', 'inseto',
];
const SERIES = 2;
const TRABALHO = 40;
const DESCANSO = 20;

// [exercício, ordem, calmo, segundos, nome do trecho]
const plano = [['marcha', 0, false, 180, 'Aquecimento']];
EXERCICIOS.forEach((id, i) => {
  for (let serie = 1; serie <= SERIES; serie++) {
    plano.push([id, i + 1, false, TRABALHO, `${id} série ${serie}`]);
    plano.push([id, i + 1, true, DESCANSO, 'descanso']);
  }
});
plano.push(['alongar', 99, true, 180, 'Alongamento']);

// Roda dentro do app: toca um trecho e devolve o som em PCM
async function trecho({ id, ordem, calmo, seg, inicio }) {
  const sr = 44100;
  const c = new OfflineAudioContext(2, sr * (seg + 0.3), sr);
  await Banda.carregar(c);
  const g = c.createGain();
  const cp = c.createDynamicsCompressor();
  cp.threshold.value = -10;
  cp.knee.value = 12;
  cp.ratio.value = 3;
  cp.attack.value = 0.004;
  cp.release.value = 0.3;
  g.gain.value = 0.62;
  g.gain.setValueAtTime(0.62, seg - 0.1);
  g.gain.linearRampToValueAtTime(0, seg + 0.2);
  g.connect(cp).connect(c.destination);
  const bpm = id === 'marcha' ? 125 : 160;
  const barra = 240 / (calmo ? bpm / 2 : bpm);
  // a segunda série continua a música de onde a primeira parou
  let n = inicio;
  for (let t = 0; t < seg - 0.05; t += barra) {
    const ultimo = calmo && t + 2 * barra > seg && t + barra <= seg + 0.01;
    Banda.compasso(c, g, t, { id, dia: '2026-12-23', ordem, calmo, n, bpm, ultimo });
    n++;
  }
  const r = await c.startRendering();
  const L = r.getChannelData(0);
  const R = r.getChannelData(1);
  const pcm = new Int16Array(L.length * 2);
  const corta = (v) => Math.max(-1, Math.min(1, v)) * 32767;
  for (let i = 0; i < L.length; i++) {
    pcm[i * 2] = corta(L[i]);
    pcm[i * 2 + 1] = corta(R[i]);
  }
  const u = new Uint8Array(pcm.buffer);
  let bin = '';
  for (let i = 0; i < u.length; i += 32768) {
    bin += String.fromCharCode(...u.subarray(i, i + 32768));
  }
  return { b: btoa(bin), proximo: n };
}

(async () => {
  const p = await abrir();
  const total = plano.reduce((s, x) => s + x[3], 0);
  const mix = new Int32Array((total + 1) * 44100 * 2);
  const voltas = {};
  let pos = 0;
  for (const [id, ordem, calmo, seg, nome] of plano) {
    const chave = `${calmo}:${id}`;
    const r = await p.evaluate(trecho, { id, ordem, calmo, seg, inicio: voltas[chave] || 0 });
    voltas[chave] = r.proximo;
    const bytes = Buffer.from(r.b, 'base64');
    const inicio = pos * 44100 * 2;
    for (let i = 0; i < bytes.length / 2; i++) mix[inicio + i] += bytes.readInt16LE(i * 2);
    console.log(`${Math.floor(pos / 60)}:${String(pos % 60).padStart(2, '0')} ${nome}`);
    pos += seg;
  }
  let pico = 0;
  for (const v of mix) pico = Math.max(pico, Math.abs(v));
  const saida = new Int16Array(mix.length);
  mix.forEach((v, i) => { saida[i] = (v / pico) * 0.75 * 32767; });
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-',
    '-b:a', '112k', process.argv[2],
  ], { input: Buffer.from(saida.buffer) });
  console.log({ minutos: total / 60, erros: p.erros });
  process.exit();
})();
