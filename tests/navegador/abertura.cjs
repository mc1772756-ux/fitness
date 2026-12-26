// Abertura com o service worker de verdade: sai do aparelho, funciona sem internet e atualiza.
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium, rodar } = { ...require('playwright'), ...require('./lib.cjs') };

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'app-'));
const origem = process.env.PASTA || path.join(__dirname, '../../gerado');
fs.cpSync(origem, pasta, { recursive: true });
const ferramenta = path.join(__dirname, '../../tools/versao-sw.mjs');

// um script que fica separado também na cópia juntada (tools/juntar.mjs)
const SOLTO = 'camera/treinador.js';

let pedidos = [];
let fora = false;
const servidor = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  const arq = path.join(pasta, p === '/' ? 'index.html' : p);
  pedidos.push(p);
  if (fora) return r.destroy();
  if (!fs.existsSync(arq)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
  r.end(fs.readFileSync(arq));
});

let navegador, pagina;
async function iniciar() {
  await new Promise(ok => servidor.listen(0, ok));
  navegador = await chromium.launch();
  pagina = await navegador.newPage();
  await pagina.addInitScript(() => localStorage.setItem('passo-prato-tutorial', '1'));
  pagina.erros = [];
  pagina.on('pageerror', e => pagina.erros.push(e.message));
  await pagina.goto(`http://localhost:${servidor.address().port}/`);
  await pagina.evaluate(() => navigator.serviceWorker.ready);
  await pagina.waitForFunction(() => navigator.serviceWorker.controller);
}

// muda o sw.js como uma publicação faria e espera a cópia nova assumir
async function publicar() {
  execFileSync('node', [ferramenta, pasta]);
  const troca = pagina.evaluate(
    () =>
      new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', () => ok())),
  );
  await pagina.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await troca;
}

rodar({
  'reabrir não pede os arquivos do app à rede': async () => {
    await iniciar();
    pedidos = [];
    await pagina.reload();
    const doApp = pedidos.filter(p => p === '/' || /\.(js|css)$/.test(p));
    assert.deepEqual(
      doApp.filter(p => p !== '/sw.js'),
      [],
    );
  },
  'abre sem internet': async () => {
    fora = true;
    await pagina.reload();
    assert.ok(await pagina.evaluate(() => typeof render === 'function'));
    assert.deepEqual(pagina.erros, []);
    fora = false;
  },
  'cópia apagada pelo aparelho é baixada e guardada de novo': async () => {
    await pagina.evaluate(async () => {
      for (const n of await caches.keys())
        await (await caches.open(n)).delete('./camera/treinador.js');
    });
    await pagina.reload();
    fora = true;
    await pagina.reload();
    assert.ok(await pagina.evaluate(() => typeof render === 'function'));
    fora = false;
  },
  'boneco 3D já usado abre sem internet depois de atualizar': async () => {
    const malha = 'boneco3d/dados/m.json';
    // como a versão antiga guardava: no cache geral
    await pagina.evaluate(async m => (await caches.open('passo-prato-v15')).add(m), malha);
    fs.appendFileSync(path.join(pasta, SOLTO), '\n// outra versão\n');
    await publicar();
    fora = true;
    const ok = await pagina.evaluate(async m => (await fetch(m)).ok, malha);
    fora = false;
    assert.ok(ok);
  },
  'publicação nova chega na abertura seguinte': async () => {
    fs.appendFileSync(path.join(pasta, SOLTO), '\nwindow.NOVA = 1;\n');
    await publicar();
    await pagina.waitForSelector('#versaoNova', { state: 'attached' });
    await pagina.reload();
    assert.equal(await pagina.evaluate(() => window.NOVA), 1);
  },
  'atualizar baixa só o arquivo que mudou': async () => {
    fs.appendFileSync(path.join(pasta, SOLTO), '\n// mais uma\n');
    // espera a página terminar os pedidos dela (boneco, fontes)
    await pagina.waitForLoadState('networkidle');
    pedidos = [];
    await publicar();
    const baixados = pedidos.filter(p => /\.(js|css)$/.test(p) && !/^\/(sw|somas)\.js$/.test(p));
    assert.deepEqual(baixados, ['/' + SOLTO]);
  },
  'som baixado uma vez fica guardado depois de atualizar': async () => {
    const pedir = () => pagina.evaluate(async () => (await (await fetch('banda.mp3')).blob()).size);
    const tamanho = fs.statSync(path.join(pasta, 'banda.mp3')).size;
    assert.equal(await pedir(), tamanho);
    fs.appendFileSync(path.join(pasta, SOLTO), '\n// terceira\n');
    await publicar();
    fora = true;
    assert.equal(await pedir(), tamanho);
    fora = false;
  },
  'som que mudou é baixado de novo': async () => {
    fs.appendFileSync(path.join(pasta, 'banda.mp3'), Buffer.alloc(100));
    await publicar();
    const tamanho = fs.statSync(path.join(pasta, 'banda.mp3')).size;
    const veio = await pagina.evaluate(async () => (await (await fetch('banda.mp3')).blob()).size);
    assert.equal(veio, tamanho);
    await navegador.close();
    servidor.close();
    fs.rmSync(pasta, { recursive: true, force: true });
  },
});
