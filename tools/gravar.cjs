// Grava a faixa em alta qualidade de uma música, a partir das notas dela:
//   node tools/gravar.cjs <exercício> "<nome da música>" [PASTA]
// PASTA tem os pacotes npm tonejs-instrument-{organ,violin}-mp3 extraídos (CC BY 3.0).
// A pandeirola vem de hydrogen-drumkits. Saem três camadas em public/faixas/ e a lista é atualizada.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { abrir } = require('../tests/navegador/lib.cjs');

const [id, nome, pasta = '/tmp/am/inst'] = process.argv.slice(2);
const DESTINO = path.join(__dirname, '../public/faixas');
const KITS = '/usr/share/hydrogen/data/drumkits';
const COMPASSOS = 32;
const SOBRA = 0.5;
const SR = 44100;
const BPM = {
  marcha: 125,
  caminhada: 158,
  marchasentada: 100,
  bicicleta: 100,
  escalador: 120,
};
const bpm = BPM[id] || 160;
const NOTAS = { C: 0, Ds: 3, E: 4, Fs: 6, A: 9 };

function instrumento(pacote) {
  const dir = fs.readdirSync(pasta).find((d) => d.startsWith(pacote) && !d.endsWith('.tgz'));
  const lista = {};
  for (const f of fs.readdirSync(path.join(pasta, dir, 'package'))) {
    const m = f.match(/^([A-G]s?)(\d)\.mp3$/);
    if (!m || !(m[1] in NOTAS)) continue;
    const midi = 12 * (Number(m[2]) + 1) + NOTAS[m[1]];
    lista[midi] = fs.readFileSync(path.join(pasta, dir, 'package', f)).toString('base64');
  }
  return lista;
}

function pandeirola() {
  const kit = fs.readdirSync(KITS).find((k) => fs.existsSync(`${KITS}/${k}/Tambourine-1.wav`));
  return fs.readFileSync(`${KITS}/${kit}/Tambourine-1.wav`).toString('base64');
}

// roda dentro do navegador: renderiza uma camada
async function camada({ id, nome, so, bpm, compassos, sr, extras }) {
  const barra = 240 / bpm;
  const volta = barra * compassos;
  const c = new OfflineAudioContext(2, Math.round((volta + 3) * sr), sr);
  if (!(await Banda.carregar(c))) throw new Error('sem banda.mp3');
  // semente fixa: a mesma música sempre gera a mesma gravação
  let semente = 7;
  Math.random = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const versao = Banda.ACERVO[id].findIndex((m) => m.nome === nome);
  if (versao < 0) throw new Error('música não encontrada');
  const m = Banda.ACERVO[id][versao];

  const saida = c.createGain();
  const sala = c.createConvolver();
  const volSala = c.createGain();
  const ir = c.createBuffer(2, Math.round(sr * 1.4), sr);
  for (let k = 0; k < 2; k++) {
    const d = ir.getChannelData(k);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.5;
    }
  }
  sala.buffer = ir;
  volSala.gain.value = so === 'base' ? 0.09 : 0.16;
  saida.connect(c.destination);
  saida.connect(sala).connect(volSala).connect(c.destination);

  const abrirSom = (b64) => {
    const bytes = Uint8Array.from(atob(b64), (x) => x.charCodeAt(0));
    return c.decodeAudioData(bytes.buffer);
  };
  const abrirTudo = async (lista) => {
    const r = {};
    for (const [midi, b64] of Object.entries(lista)) r[midi] = await abrirSom(b64);
    return r;
  };
  const orgao = await abrirTudo(extras.orgao);
  const cordas = await abrirTudo(extras.cordas);
  const pandeiro = await abrirSom(extras.pandeiro);

  function tocar(buffer, t, dur, vol, taxa = 1, pan = 0, ataque = 0.01) {
    const s = c.createBufferSource();
    const g = c.createGain();
    const p = c.createStereoPanner();
    s.buffer = buffer;
    s.playbackRate.value = taxa;
    p.pan.value = pan;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + ataque);
    g.gain.setValueAtTime(vol, t + Math.max(ataque, dur - 0.08));
    g.gain.linearRampToValueAtTime(0, t + dur + 0.12);
    s.connect(g).connect(p).connect(saida);
    s.start(t);
    s.stop(t + dur + 0.15);
  }
  function nota(lista, midi, t, dur, vol, pan, ataque) {
    const perto = Object.keys(lista)
      .map(Number)
      .reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));
    tocar(lista[perto], t, dur, vol, 2 ** ((midi - perto) / 12), pan, ataque);
  }

  for (let n = 0; n < compassos; n++) {
    const t = n * barra;
    Banda.compasso(c, saida, t, { id, versao, dia: '2026-01-01', n, bpm, parte: so });
    if (so !== 'guitarra') continue;
    const refrao = ((n >> 2) % 4) % 2 === 1;
    const raiz = m.tom + 12 + (refrao ? m.refrao[n % 4 % m.refrao.length] : 0);
    // órgão segura o acorde; no refrão entram as cordas e a pandeirola
    for (const semi of [0, 7, 12]) {
      nota(orgao, raiz + semi, t, barra * 0.96, refrao ? 0.055 : 0.03, -0.25, 0.04);
    }
    if (!refrao) continue;
    for (const semi of [12, 19]) nota(cordas, raiz + semi, t, barra * 0.95, 0.07, 0.3, 0.18);
    for (let i = 1; i < 8; i += 2) tocar(pandeiro, t + (i * barra) / 8, 0.25, 0.14, 1, 0.45, 0.003);
  }

  const r = await c.startRendering();
  const total = Math.round(volta * sr);
  const canais = [0, 1].map((k) => {
    const d = r.getChannelData(k);
    const laco = d.slice(0, total);
    // o que sobra no fim soa por cima do começo, para repetir sem emenda
    for (let i = total; i < d.length; i++) laco[i - total] += d[i];
    return laco;
  });
  return canais.map((d) => Array.from(d));
}

(async () => {
  const extras = {
    orgao: instrumento('tonejs-instrument-organ'),
    cordas: instrumento('tonejs-instrument-violin'),
    pandeiro: pandeirola(),
  };
  const p = await abrir();
  const partes = {};
  for (const so of ['base', 'guitarra', 'solo']) {
    const dados = { id, nome, so, bpm, compassos: COMPASSOS, sr: SR, extras };
    partes[so] = await p.evaluate(camada, dados);
  }
  const total = partes.base[0].length;
  let pico = 0;
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < total; i++) {
      const soma = partes.base[k][i] + partes.guitarra[k][i] + partes.solo[k][i];
      pico = Math.max(pico, Math.abs(soma));
    }
  }
  const reduz = Math.min(1, 0.89 / pico);
  const slug = nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  fs.mkdirSync(DESTINO, { recursive: true });
  const extra = Math.round(SOBRA * SR);
  let bytes = 0;
  for (const [so, canais] of Object.entries(partes)) {
    const n = total + extra * 2;
    const pcm = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) {
      const j = (i - extra + total) % total;
      for (let k = 0; k < 2; k++) {
        const v = Math.max(-1, Math.min(1, canais[k][j] * reduz));
        pcm[i * 2 + k] = v * 32767;
      }
    }
    const arq = `${DESTINO}/${slug}-${so}.mp3`;
    const args = ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(SR), '-ac', '2'];
    execFileSync('ffmpeg', [...args, '-i', '-', '-q:a', '5', arq], {
      input: Buffer.from(pcm.buffer),
    });
    bytes += fs.statSync(arq).size;
  }
  const lista = `${DESTINO}/lista.js`;
  const atual = fs.existsSync(lista)
    ? JSON.parse(fs.readFileSync(lista, 'utf8').split('window.FAIXAS = ')[1].replace(/;\s*$/, ''))
    : {};
  atual[nome] = { arq: slug, bpm, compassos: COMPASSOS, ganho: Number((1 / reduz).toFixed(3)) };
  fs.writeFileSync(
    lista,
    '/* Gerada por tools/gravar.cjs */\n' + `window.FAIXAS = ${JSON.stringify(atual, null, 2)};\n`,
  );
  console.log({ nome, pico: pico.toFixed(2), MB: (bytes / 1e6).toFixed(2), erros: p.erros });
  process.exit();
})();
