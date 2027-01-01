// Primeiro dia: tudo baixa sozinho; músicas e IA no Wi-Fi ou, sem saber a rede, com um toque.
// Uso: node tests/navegador/primeirodia.cjs   (usa o service worker de verdade)
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium, rodar } = { ...require('playwright'), ...require('./lib.cjs') };

const pasta = process.env.PASTA || path.join(__dirname, '../../gerado');
const TIPOS = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};
let fora = false;
const servidor = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  const arq = path.join(pasta, p === '/' ? 'index.html' : p);
  if (fora) return r.destroy();
  if (!fs.existsSync(arq)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
  r.end(fs.readFileSync(arq));
});

const lista = JSON.parse(fs.readFileSync(path.join(pasta, 'passos/lista.json')));
const MUSICAS = Object.values(lista).flat();

let navegador;
// rede: valor de navigator.connection.type ('wifi', 'cellular' ou undefined, como no iPhone)
async function abrir(rede, extra = {}, memoria = 8) {
  navegador ??= await chromium.launch();
  const c = await navegador.newContext();
  await c.addInitScript(
    m => Object.defineProperty(navigator, 'deviceMemory', { value: m, configurable: true }),
    memoria,
  );
  await c.addInitScript(
    info => {
      localStorage.setItem('passo-prato-tutorial', '1');
      localStorage.setItem('passo-prato-bv', '1');
      const conexao = Object.assign(new EventTarget(), info);
      Object.defineProperty(navigator, 'connection', { value: conexao, configurable: true });
    },
    { type: rede, ...extra },
  );
  const p = await c.newPage();
  p.erros = [];
  p.on('pageerror', e => p.erros.push(e.stack || e.message));
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const tem = (p, url) =>
  p.evaluate(async u => !!(await caches.match(u, { ignoreSearch: true })), url);
/* waitForFunction não espera uma promessa: confere em voltas */
async function esperar(p, url) {
  for (let i = 0; i < 240; i++) {
    if (await tem(p, url)) return;
    await p.waitForTimeout(250);
  }
  throw new Error('não baixou ' + url);
}
const fim = async p => {
  assert.deepEqual(p.erros, []);
  await p.context().close();
};
const primeira = `passos/${MUSICAS[0].arq}?v=${MUSICAS[0].v}`;
const ULTIMO = 'camera/vendor-0.10.21/pose_landmarker_lite.task';
const IA = 'entende/modelo-1/m3.bin';

rodar({
  'o tamanho dito na tela é o das músicas': async () => {
    await new Promise(ok => servidor.listen(0, ok));
    const bytes = MUSICAS.reduce(
      (s, f) => s + fs.statSync(path.join(pasta, 'passos', f.arq)).size,
      0,
    );
    const codigo = fs.readFileSync(path.join(__dirname, '../../gerado/app/baixar.js'), 'utf8');
    const dito = Number(/MB_MUSICAS = (\d+)/.exec(codigo)[1]);
    assert.ok(Math.abs(bytes / 1024 / 1024 - dito) < 2, `${bytes} bytes, dito ${dito} MB`);
  },
  'na rede do celular: baixa o resto e deixa as músicas para o Wi-Fi': async () => {
    const p = await abrir('cellular');
    await esperar(p, ULTIMO);
    for (const u of ['banda-pop.mp3', 'vozes/voz-fim.mp3', 'boneco3d/dados/f.bin'])
      assert.ok(await tem(p, u), u);
    await p.waitForTimeout(1500);
    assert.equal(await tem(p, primeira), false);
    assert.equal(await tem(p, IA), false);
    assert.equal(await p.locator('#baixarAviso').count(), 0);
    // chegou o Wi-Fi
    await p.evaluate(() => {
      navigator.connection.type = 'wifi';
      navigator.connection.dispatchEvent(new Event('change'));
    });
    await esperar(p, primeira);
    // sem internet, o que baixou continua lá
    fora = true;
    await p.reload();
    const ok = await p.evaluate(async u => (await fetch(u)).ok, ULTIMO);
    fora = false;
    assert.ok(ok);
    await fim(p);
  },
  'sem saber a rede: um toque só, e o "não" é lembrado': async () => {
    const p = await abrir(undefined);
    await p.waitForSelector('#baixarAviso', { timeout: 60000 });
    assert.match(await p.textContent('#baixarAviso'), /110 MB/);
    await p.click('#baixarAviso >> text=Agora não');
    await p.reload();
    await p.waitForTimeout(8000);
    assert.equal(await p.locator('#baixarAviso').count(), 0);
    assert.equal(await tem(p, primeira), false);
    await fim(p);
  },
  'sem saber a rede: o toque baixa músicas e IA': async () => {
    const p = await abrir(undefined);
    await p.click('#baixarAviso button:text-is("Baixar")', { timeout: 60000 });
    await esperar(p, primeira);
    await esperar(p, IA);
    await fim(p);
  },
  'aparelho fraco: baixa as músicas e não baixa a IA': async () => {
    const p = await abrir('wifi', {}, 2);
    await esperar(p, primeira);
    await esperar(p, `passos/${MUSICAS.at(-1).arq}?v=${MUSICAS.at(-1).v}`);
    await p.waitForTimeout(1500);
    assert.equal(await tem(p, IA), false);
    await fim(p);
  },
  'apagado nos Ajustes não volta sozinho': async () => {
    const p = await abrir('wifi');
    await esperar(p, IA);
    await p.evaluate(() => (location.hash = 'ajustes'));
    await p.click('#baixadosS summary');
    const musicas = p.locator('#baixadosL li', { hasText: 'Músicas' });
    await musicas.locator('small', { hasText: 'Baixado (30 MB)' }).waitFor({ timeout: 90000 });
    await musicas.locator('button', { hasText: 'Apagar' }).click();
    await musicas.locator('small', { hasText: 'Apagado' }).waitFor();
    await p.click('#entendeB');
    await p.waitForSelector('#entendeB:has-text("Baixar")');
    await p.reload();
    await p.waitForTimeout(9000);
    assert.equal(await tem(p, primeira), false);
    assert.equal(await tem(p, IA), false);
    await fim(p);
  },
  'a IA fechou o app: é desligada ao reabrir': async () => {
    const p = await abrir('wifi');
    await esperar(p, IA);
    await p.evaluate(() => localStorage.setItem('baixar-ia-aberta', '1'));
    await p.reload();
    await p.waitForFunction(() => localStorage.getItem('baixar-apagado-ia') === 'travou');
    await p.waitForTimeout(8000);
    assert.equal(await tem(p, IA), false);
    await fim(p);
  },
  'economia de dados: não baixa nem pergunta': async () => {
    const p = await abrir('wifi', { saveData: true });
    await p.waitForTimeout(9000);
    assert.equal(await tem(p, ULTIMO), false);
    assert.equal(await tem(p, primeira), false);
    assert.equal(await p.locator('#baixarAviso').count(), 0);
    await fim(p);
  },
  'sem espaço: não trava nem pede nada': async () => {
    await navegador.close();
    navegador = null;
    const p = await abrir('wifi');
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Storage.overrideQuotaForOrigin', {
      origin: `http://localhost:${servidor.address().port}`,
      /* cabe o app (uns 6 MB guardados); os sons não cabem */
      quotaSize: 9 * 1024 * 1024,
    });
    await p.waitForTimeout(12000);
    assert.equal(await tem(p, IA), false);
    assert.equal(await p.locator('#baixarAviso').count(), 0);
    await fim(p);
  },
  /* mesmo com falha, fecha tudo: aberto, o teste ficava preso até o limite do GitHub */
}).finally(async () => {
  await navegador?.close();
  servidor.close();
  servidor.closeAllConnections();
});
