// Uso: const {abrir,rodar}=require('./lib.cjs')
const { chromium } = require('playwright');
const TIPOS = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
};
const BASE = {
  sexo: 'm',
  idade: '35',
  peso: '80',
  altura: '175',
  obj: 'musculo',
  nivel: 'int',
  dias: [1, 3, 5],
  hora: '18:30',
  local: 'casa',
};
// Os testes rodam com os mesmos cabeçalhos de segurança do site publicado.
const CABECALHOS = Object.fromEntries(
  require('fs')
    .readFileSync(__dirname + '/../../public/_headers', 'utf8')
    .split('\n')
    .filter(l => l.startsWith('  '))
    .map(l => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]),
);
let b;
// abrir({prof, docs, agora:'2026-12-23T10:00', aba, largura}) -> page (perfil BASE por padrão; prof:null = pessoa nova)
<<<<<<< HEAD
async function abrir({
  prof = {},
  docs = {},
  agora = '2026-12-23T10:00',
  aba = 'exercicio',
  largura = 390,
  claude = null,
  http = true,
  boasVindas = false,
} = {}) {
  b ??= await chromium.launch();
  const c = await b.newContext({
    viewport: { width: largura, height: 844 },
    timezoneId: 'America/Sao_Paulo',
    locale: 'pt-BR',
    acceptDownloads: true,
    // o service worker buscaria os arquivos por fora das rotas do teste
    serviceWorkers: 'block',
  });
  const p = await c.newPage();
  p.setDefaultTimeout(4000);
  p.erros = [];
  p.on('pageerror', e => {
    process.env.PILHA && console.log(e.stack);
    p.erros.push(e.message);
  });
  await p.clock.install({ time: new Date(agora + ':00-03:00') });
  await p.addInitScript(
    x => {
      if (localStorage.getItem('passo-prato-v1') === null && !sessionStorage.i) {
        sessionStorage.i = 1;
        localStorage.setItem('passo-prato-v1', JSON.stringify(x));
      }
    },
    { prof: prof && { ...BASE, ...prof }, docs },
  );
  if (claude) await p.addInitScript(claude);
  // a tela de boas-vindas só abre nos testes que pedem
  if (!boasVindas) await p.addInitScript(() => localStorage.setItem('passo-prato-bv', '1'));
  // file:// perde o localStorage ao recarregar em alguns casos; http:true serve o app como um site
  if (http)
    await c.route('http://localhost:8199/**', r => {
      // serve qualquer arquivo de public/, como o site de verdade
      const u = new URL(r.request().url());
      const rel = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1));
      const arq = require('path').join(__dirname, '../../public', rel);
      const tipo = TIPOS[require('path').extname(arq)];
      if (!require('fs').existsSync(arq)) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({
        path: arq,
        contentType: tipo || 'application/octet-stream',
        headers: CABECALHOS,
      });
    });
  await p.goto(
    http
      ? 'http://localhost:8199/#' + aba
      : require('url').pathToFileURL(__dirname + '/../../public/index.html') + '#' + aba,
  );
  await p.waitForTimeout(250);
  p.ir = async a => {
    await p.click(`nav a[href="#${a}"]`);
    await p.waitForFunction(x => !document.getElementById(x).hidden, a);
  };
  p.dados = () => p.evaluate(() => JSON.parse(localStorage.getItem('passo-prato-v1')));
  return p;
}
=======
async function abrir({prof={},docs={},agora='2026-12-23T10:00',aba='exercicio',largura=390,claude=null,http=true}={}){b??=await chromium.launch();
const c=await b.newContext({viewport:{width:largura,height:844},timezoneId:'America/Sao_Paulo',locale:'pt-BR',acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(4000);p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));
await p.clock.install({time:new Date(agora+':00-03:00')});
await p.addInitScript(x=>{if(localStorage.getItem('passo-prato-v1')===null&&!sessionStorage.i){sessionStorage.i=1;localStorage.setItem('passo-prato-v1',JSON.stringify(x))}},{prof:prof&&{...BASE,...prof},docs});if(claude)await p.addInitScript(claude);
// file:// perde o localStorage ao recarregar em alguns casos; http:true serve o app como um site
if(http)await c.route('http://localhost:8199/**',r=>{const u=r.request().url().split('#')[0];return /\/(voz|viagem|jogo|camera\/contagem|camera\/treinador)\.js$/.test(u)?r.fulfill({path:__dirname+'/../../public/'+u.replace('http://localhost:8199/',''),contentType:'text/javascript'}):u.endsWith('/')?r.fulfill({path:__dirname+'/../../public/index.html',contentType:'text/html'}):r.fulfill({status:404,body:''})});
await p.goto(http?'http://localhost:8199/#'+aba:require('url').pathToFileURL(__dirname+'/../../public/index.html')+'#'+aba);await p.waitForTimeout(250);p.ir=async a=>{await p.click(`nav a[href="#${a}"]`);await p.waitForFunction(x=>!document.getElementById(x).hidden,a)};p.dados=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('passo-prato-v1')));return p}
>>>>>>> origin/claude/project-thread-ezkjuq
// rodar({'nome do teste':async()=>{...assert...}})
async function rodar(T) {
  let ok = 0,
    f = [];
  for (const [n, fn] of Object.entries(T)) {
    try {
      await fn();
      ok++;
      process.env.VER && console.log('ok', n);
    } catch (e) {
      f.push(n + ' => ' + String(e.message).split('\n').slice(0, 4).join(' | '));
    }
  }
  console.log(`${ok}/${ok + f.length} passaram`);
  f.forEach(x => console.log('FALHOU', x));
  if (f.length) process.exitCode = 1;
  await b?.close();
}
module.exports = { abrir, rodar, BASE };
