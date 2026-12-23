// Ouve a música de um exercício sem abrir o app: node tools/ouvir.cjs <id> saida.mp3 [calmo]
const { abrir } = require('../tests/navegador/lib.cjs'), fs = require('fs'), { execFileSync } = require('child_process');
const [id, saida, calmo] = process.argv.slice(2);
(async () => {
  const p = await abrir();
  const r = await p.evaluate(async ({ id, calmo }) => {
    const sr = 44100, bpm = id === 'marcha' ? 125 : id === 'caminhada' ? 158 : 160, barra = 240 / (calmo ? bpm / 2 : bpm), total = barra * (calmo ? 8 : 16) + 1;
    const c = new OfflineAudioContext(2, sr * total | 0, sr); if (!await Banda.carregar(c)) throw 'sem banda.mp3';
    const cp = c.createDynamicsCompressor(), g = c.createGain(); g.gain.value = .9; g.connect(cp).connect(c.destination);
    for (let n = 0, t = 0; t < total - 1.01; n++) t += Banda.compasso(c, g, t, { id, dia: '2026-12-23', calmo, n, bpm });
    const R = await c.startRendering(), L = R.getChannelData(0), D = R.getChannelData(1), pcm = new Int16Array(L.length * 2); let pico = 0;
    for (let i = 0; i < L.length; i++) [L[i], D[i]].forEach((v, k) => { pico = Math.max(pico, Math.abs(v)); pcm[i * 2 + k] = Math.max(-1, Math.min(1, v)) * 32767; });
    let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
    return { b: btoa(bin), pico, cadastrada: !!Banda.ACERVO[id] };
  }, { id, calmo: !!calmo });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-', '-af', 'volume=5dB,alimiter=limit=0.9:level=false', '-b:a', '160k', saida], { input: Buffer.from(r.b, 'base64') });
  console.log({ pico: r.pico.toFixed(2), cadastrada: r.cadastrada, erros: p.erros }); process.exit();
})();
