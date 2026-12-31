// Uso: const {abrir,rodar}=require('./lib.cjs')
const playwright = require('playwright');
// NAVEGADOR=webkit roda os mesmos testes no motor do Safari
const motor = playwright[process.env.NAVEGADOR || 'chromium'];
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
    .readFileSync(__dirname + '/../../gerado/_headers', 'utf8')
    .split('\n')
    .filter(l => l.startsWith('  '))
    .map(l => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]),
);
// PASTA=<cópia juntada por tools/juntar.mjs> testa a versão que vai ao ar
const PUBLICO = process.env.PASTA || __dirname + '/../../gerado';
let b;
// abrir({prof, docs, agora:'2026-12-23T10:00', aba, largura}) -> page (perfil BASE por padrão; prof:null = pessoa nova)
async function abrir({
  prof = {},
  docs = {},
  agora = '2026-12-23T10:00',
  aba = 'exercicio',
  largura = 390,
  claude = null,
  http = true,
  boasVindas = false,
  baixarTela = false,
  tutorial = false,
  novasTelas = false,
  boneco3d = false,
} = {}) {
  b ??= await motor.launch();
  const c = await b.newContext({
    viewport: { width: largura, height: 844 },
    timezoneId: 'America/Sao_Paulo',
    locale: 'pt-BR',
    acceptDownloads: true,
    // o service worker buscaria os arquivos por fora das rotas do teste
    serviceWorkers: 'block',
  });
  // o anúncio antes do treino tem teste próprio (roteiro.cjs)
  await c.addInitScript(() => {
    if (!sessionStorage.roteiro) {
      sessionStorage.roteiro = 1;
      localStorage.setItem('passo-prato-roteiro', '0');
      // a voz gravada tem teste próprio; os outros conferem a voz do celular
      localStorage.setItem('passo-prato-gravadas', '0');
    }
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
  // a maioria dos testes olha o desenho em SVG; o 3D tem teste próprio (boneco3d.cjs)
  if (!boneco3d) await p.addInitScript(() => localStorage.setItem('passo-prato-3d', 'nao'));
  // a tela de boas-vindas só abre nos testes que pedem
  if (!boasVindas) await p.addInitScript(() => localStorage.setItem('passo-prato-bv', '1'));
  // a tela de baixar o app tem teste próprio (baixar-tela.cjs)
  if (!baixarTela) await p.addInitScript(() => localStorage.setItem('passo-prato-baixar', '1'));
  // o tutorial também
  if (!tutorial) await p.addInitScript(() => localStorage.setItem('passo-prato-tutorial', '1'));
  // cartões e tela de fim de treino só nos testes que pedem (telas.cjs)
  if (!novasTelas) await p.addInitScript(() => localStorage.setItem('passo-prato-novastelas', '0'));
  // file:// perde o localStorage ao recarregar em alguns casos; http:true serve o app como um site
  if (http)
    await c.route('http://localhost:8199/**', r => {
      // serve qualquer arquivo de public/, como o site de verdade
      const u = new URL(r.request().url());
      const rel = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1));
      const arq = require('path').join(PUBLICO, rel);
      const tipo = TIPOS[require('path').extname(arq)];
      if (!require('fs').existsSync(arq)) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({
        path: arq,
        contentType: tipo || 'application/octet-stream',
        headers: CABECALHOS,
      });
    });
  // abrir passa de 4 s quando vários testes rodam juntos na mesma máquina
  await p.goto(
    http
      ? 'http://localhost:8199/#' + aba
      : require('url').pathToFileURL(require('path').resolve(PUBLICO, 'index.html')) + '#' + aba,
    { timeout: 30000 },
  );
  await p.waitForTimeout(250);
  /* treino guiado: o que é secundário fica na gaveta; o toque abre antes (e fecha para o resto) */
  for (const acao of ['click', 'fill', 'check']) {
    const original = p[acao].bind(p);
    p[acao] = async (seletor, ...resto) => {
      await p.evaluate(s => {
        const g = document.querySelector('.gaveta');
        if (!g) return;
        let alvo = null;
        try {
          alvo = document.querySelector(s);
        } catch {
          return; // seletor próprio do Playwright: deixa como está
        }
        g.open = !!alvo && g.contains(alvo) && alvo.tagName != 'SUMMARY';
      }, seletor);
      return original(seletor, ...resto);
    };
  }
  p.ir = async a => {
    // a engrenagem some ao rolar a página (tem teste próprio, ajustes.cjs)
    if (a == 'ajustes') await p.evaluate(() => (location.hash = 'ajustes'));
    // a Agenda fica dentro do Início; o Perfil é o ícone do alto
    else if (a == 'agenda') await p.evaluate(() => (location.hash = 'agenda'));
    else if (a == 'perfil') await p.evaluate(() => (location.hash = 'perfil'));
    else await p.click(`nav a[href="#${a}"]`);
    await p.waitForFunction(x => !document.getElementById(x).hidden, a);
    if (a == 'agenda') await p.waitForFunction(() => document.getElementById('agenda').open);
  };
  // abre o "Mais" das refeições e o "Trocar" dos exercícios que estiverem fechados
  const abreTudo = sel => () =>
    p.evaluate(s => document.querySelectorAll(s).forEach(b => b.click()), sel);
  p.mais = abreTudo('#menu [data-mais][aria-expanded="false"]');
  p.trocar = abreTudo('#exList [data-trocar][aria-expanded="false"]');
  p.dados = () => p.evaluate(() => JSON.parse(localStorage.getItem('passo-prato-v1')));
  // sem botão na Dieta: a lista aparece após a foto, e a tabela pela voz ("Falar o que comi")
  p.abrirLista = () =>
    p.evaluate(() => {
      clearScan();
      scan = { txt: '', meal: guess(), items: [], est: false, add: true };
      renderScan();
    });
  p.abrirTabela = () => p.evaluate(() => Tabela.abrir());
  return p;
}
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
// Anota em window.FALAS o nome de cada trecho gravado que o aviso toca e o que ele corta.
function espiar(tabela) {
  localStorage.setItem('passo-prato-gravadas', '1');
  window.FALAS = [];
  const proto = AudioBufferSourceNode.prototype;
  const { start, stop } = proto;
  proto.start = function (...a) {
    const achado = Object.entries(tabela).find(([, v]) => v[0] === a[1] && v[1] === a[2]);
    // "A seguir" vem antes de todo exercício: o teste olha o resto
    if (achado && achado[0] !== '_proximo') {
      this.aviso = achado[0];
      window.FALAS.push(achado[0]);
    }
    return start.apply(this, a);
  };
  proto.stop = function (...a) {
    if (this.aviso) window.FALAS.push('cortou ' + this.aviso);
    return stop.apply(this, a);
  };
}

const espiarVoz = p => p.evaluate(espiar, require('../../gerado/vozes/voz-treino.json'));
module.exports = { abrir, rodar, BASE, espiarVoz };
