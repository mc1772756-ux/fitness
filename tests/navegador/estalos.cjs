// Ninguém ouve no teste, então mede o som que o app gera: estalos, estouro de volume, cortes secos e notas fora do tempo
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
let medidas;
async function medir() {
  if (medidas) return medidas;
  const p = await abrir();
  // CADA=10 mede só uma música em cada dez
  medidas = await p.evaluate(
    async ({ cada, generos }) => {
      // espia o volume e o início de cada nota
      const vol = new WeakMap(),
        notas = [],
        estouros = [];
      const P = AudioParam.prototype,
        lin = P.linearRampToValueAtTime,
        set = P.setValueAtTime,
        st = AudioBufferSourceNode.prototype.start;
      P.linearRampToValueAtTime = function (v, t) {
        if (v > 0 && !vol.has(this)) vol.set(this, v);
        return lin.call(this, v, t);
      };
      P.setValueAtTime = function (v, t) {
        if (v > 0 && !vol.has(this)) vol.set(this, v);
        else if (vol.has(this) && v > vol.get(this) * 1.001) estouros.push([v, vol.get(this)]);
        return set.call(this, v, t);
      };
      AudioBufferSourceNode.prototype.start = function (t, ...r) {
        if (this.buffer.duration > 20) notas.push(t);
        return st.call(this, t, ...r);
      };
      const out = [];
      const todas = generos
        .flatMap(genero =>
          Object.entries(Banda.ACERVO).flatMap(([id, l]) =>
            l.filter(m => (m.genero ?? 'rock') === genero).map((m, versao) => [id, versao, genero]),
          ),
        )
        .filter((_, i) => i % cada === 0);
      for (const [id, versao, genero] of todas) {
        window.Extra.genero = () => genero;
        const sr = 44100,
          calmo = id === 'alongar',
          bpm =
            { marcha: 125, caminhada: 158, marchasentada: 100, bicicleta: 100, escalador: 120 }[
              id
            ] || 160,
          barra = 240 / (calmo ? bpm / 2 : bpm),
          total = barra * (calmo ? 8 : 16);
        const c = new OfflineAudioContext(1, (sr * (total + 1)) | 0, sr);
        await Banda.carregar(c);
        await Banda.carregarGenero(c, genero);
        const g = c.createGain(),
          cp = c.createDynamicsCompressor();
        g.gain.value = 0.62;
        cp.threshold.value = -10;
        cp.knee.value = 12;
        cp.ratio.value = 3;
        cp.attack.value = 0.004;
        cp.release.value = 0.3;
        g.connect(cp).connect(c.destination);
        notas.length = 0;
        estouros.length = 0;
        for (let n = 0, t = 0; t < total - 0.01; n++)
          t += Banda.compasso(c, g, t, { id, versao, dia: '2026-12-23', calmo, n, bpm });
        const x = (await c.startRendering()).getChannelData(0);
        let pico = 0;
        for (const v of x) pico = Math.max(pico, Math.abs(v));
        const db = [];
        for (let i = 0; i + 1100 <= total * sr; i += 220) {
          let s = 0;
          for (let j = i; j < i + 1100; j++) s += (x[j] / pico) ** 2;
          db.push(20 * Math.log10(Math.sqrt(s / 1100) + 1e-6));
        }
        let cortes = 0;
        for (let i = 0; i + 6 < db.length; i++) if (db[i] - db[i + 6] > 9 && db[i] > -30) cortes++;
        const grade = 60 / (calmo ? bpm / 2 : bpm) / 4;
        out.push({
          id: `${genero} ${id}#${versao + 1}`,
          pico,
          cortes: cortes / total,
          pulos: estouros.length,
          fora: notas.filter(t => Math.abs(t - Math.round(t / grade) * grade) > 0.016).length,
          notas: notas.length,
        });
      }
      return out;
    },
    {
      cada: Number(process.env.CADA) || 1,
      generos: (process.env.GENEROS || 'rock,anos80,eletronica,pop').split(','),
    },
  );
  A.deepEqual(p.erros, []);
  await p.context().close();
  return medidas;
}
const confere = (nome, ruim) => async () => {
  const r = (await medir()).filter(ruim);
  A.ok(!r.length, nome + ': ' + r.map(x => `${x.id} ${JSON.stringify(x)}`).join('; '));
};
rodar({
  'mede todas as músicas cadastradas': async () => {
    const m = await medir();
    A.ok(m.length >= 24 && m.every(x => x.notas > 20));
    if (process.env.VER) console.table(m);
  },
  'nenhuma nota salta de volume no fim (estalo)': confere('salto de volume', x => x.pulos > 0),
  'o volume não estoura': confere('estouro', x => x.pico >= 0.98),
  'sem excesso de cortes secos': confere('cortes', x => x.cortes > 2.2),
  'todas as notas no tempo': confere('fora do tempo', x => x.fora > 0),
});
