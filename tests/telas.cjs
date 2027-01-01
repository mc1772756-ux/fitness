// Varre o app em 24 telas de celular e lista problemas de layout e erros.
// Uso: node tests/telas.cjs [nome]. NAVEGADOR=webkit usa o motor do Safari.
const playwright = require('playwright');
const fs = require('fs'),
  path = require('path');
const PUB = path.join(__dirname, '../gerado');
const MOTOR = process.env.NAVEGADOR || 'chromium';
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
  '.mp3': 'audio/mpeg',
};
const A = (n, w, h, d = 3) => ({ n, w, h, d, ios: false }),
  I = (n, w, h, d = 3) => ({ n, w, h, d, ios: true });
const CEL = [
  A('Galaxy A06', 360, 800, 2),
  A('Galaxy A16', 384, 832, 2.8),
  A('Galaxy A26', 412, 892, 2.6),
  A('Galaxy A56', 412, 892, 2.6),
  A('Galaxy S24', 360, 780),
  A('Galaxy S25 Ultra', 412, 891, 3.5),
  A('Galaxy Z Flip 7', 360, 840),
  A('Galaxy Z Fold 7 (fechado)', 411, 960, 2.6),
  A('Moto G05', 360, 806, 2),
  A('Moto G35', 412, 915, 2.6),
  A('Moto G85', 412, 915, 2.6),
  A('Moto Edge 60', 412, 919, 2.9),
  A('Redmi 14C', 360, 820, 2),
  A('Redmi Note 14', 393, 873, 2.75),
  A('Poco X7', 407, 904, 3),
  A('Pequeno antigo', 320, 640, 2),
  I('iPhone SE 3', 375, 667, 2),
  I('iPhone 11', 414, 896, 2),
  I('iPhone 13 mini', 375, 812),
  I('iPhone 13', 390, 844),
  I('iPhone 15', 393, 852),
  I('iPhone 16 Pro', 402, 874),
  I('iPhone 17 Air', 420, 912),
  I('iPhone 17 Pro Max', 440, 956),
];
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
const UA_I =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const UA_A =
  'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36';

function medir() {
  const vw = document.documentElement.clientWidth,
    out = [];
  const nome = e =>
    e.tagName.toLowerCase() +
    (e.id ? '#' + e.id : '') +
    (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '') +
    ' "' +
    (e.textContent || '').trim().slice(0, 25) +
    '"';
  const vis = e => {
    const r = e.getBoundingClientRect(),
      s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility != 'hidden' && s.opacity != '0';
  };
  const rola = e => {
    for (let p = e.parentElement; p; p = p.parentElement) {
      if (p === document.body) return false;
      const o = getComputedStyle(p).overflowX;
      if (o != 'visible') return true;
    }
    return false;
  };
  if (document.documentElement.scrollWidth > vw + 1)
    out.push('rolagem lateral ' + document.documentElement.scrollWidth + '>' + vw);
  const raiz = document.querySelector('dialog[open]') || document.body;
  for (const e of raiz.querySelectorAll(
    'h1,h2,h3,p,button,a,label,input,select,span,b,td,li,svg,img,summary',
  )) {
    if (!vis(e) || (e.closest('svg') !== null && e.tagName != 'svg')) continue;
    const r = e.getBoundingClientRect();
    if ((r.right > vw + 2 || r.left < -2) && !rola(e))
      out.push('fora da tela: ' + nome(e) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    if (
      /^(BUTTON|A|H1|H2|H3|SPAN|B|SUMMARY)$/.test(e.tagName) &&
      e.clientWidth > 0 &&
      /* .sr: só para o leitor de tela */
      !e.classList.contains('sr') &&
      e.scrollWidth > e.clientWidth + 2 &&
      getComputedStyle(e).display != 'inline'
    )
      out.push('texto cortado: ' + nome(e));
    if (
      /^(BUTTON|SELECT|SUMMARY)$/.test(e.tagName) &&
      !e.disabled &&
      (r.height < 30 || r.width < 30)
    )
      out.push('alvo pequeno ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + nome(e));
  }
  const nav = document.querySelector('nav');
  if (nav && !document.querySelector('dialog[open]')) {
    const as = [...nav.querySelectorAll('a')].filter(vis).map(a => [a.getBoundingClientRect(), a]);
    for (let i = 1; i < as.length; i++)
      if (as[i][0].left < as[i - 1][0].right - 1 && Math.abs(as[i][0].top - as[i - 1][0].top) < 5)
        out.push('abas sobrepostas: ' + nome(as[i][1]));
    for (const [r, a] of as) {
      const g = document.createRange();
      g.selectNodeContents(a);
      const t = g.getBoundingClientRect();
      if (t.width > r.width + 1) out.push('rótulo da aba estoura: ' + a.textContent);
    }
  }
  return [...new Set(out)];
}

(async () => {
  const b = await playwright[MOTOR].launch();
  const filtro = process.argv[2];
  const res = {};
  for (const c of CEL.filter(c => !filtro || c.n.includes(filtro))) {
    for (const modo of ['normal', 'grande', 'simples', 'novo']) {
      const x = await b.newContext({
        viewport: { width: c.w, height: c.h },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
        userAgent: c.ios ? UA_I : UA_A,
        locale: 'pt-BR',
        timezoneId: 'America/Sao_Paulo',
        serviceWorkers: 'block',
      });
      await x.route('http://localhost:8199/**', r => {
        const u = new URL(r.request().url());
        const arq = path.join(
          PUB,
          u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1)),
        );
        return fs.existsSync(arq)
          ? r.fulfill({
              path: arq,
              contentType: TIPOS[path.extname(arq)] || 'application/octet-stream',
            })
          : r.fulfill({ status: 404, body: '' });
      });
      const p = await x.newPage();
      const erros = [];
      p.on('pageerror', e => erros.push(e.message));
      p.setDefaultTimeout(8000);
      await p.clock.install({ time: new Date('2026-12-23T10:00:00-03:00') });
      await p.addInitScript(
        ([base, modo]) => {
          if (modo == 'novo') return;
          localStorage.setItem('passo-prato-v1', JSON.stringify({ prof: base, docs: {} }));
          localStorage.setItem('passo-prato-bv', '1');
          localStorage.setItem('passo-prato-tutorial', '1');
          if (modo == 'grande') localStorage.setItem('passo-prato-letra', '1');
          if (modo == 'simples') localStorage.setItem('passo-prato-simples', '1');
        },
        [BASE, modo],
      );
      await p.goto('http://localhost:8199/#exercicio');
      await p.waitForTimeout(300);
      const achados = [];
      const anota = async onde => {
        await p.waitForTimeout(120);
        for (const m of await p.evaluate(medir)) achados.push(onde + ': ' + m);
      };
      if (modo == 'novo') await anota('primeira abertura');
      else {
        for (const h of await p.$$eval('nav a', as =>
          as.filter(a => a.offsetParent).map(a => a.hash),
        )) {
          await p.evaluate(h => (location.hash = h), h);
          await p.waitForTimeout(150);
          await p.evaluate(() =>
            document.querySelectorAll('main:not([hidden]) details').forEach(d => (d.open = true)),
          );
          await anota(h);
        }
        await p.evaluate(() => (location.hash = '#exercicio'));
        await p.waitForTimeout(200);
        if (await p.$('#go')) {
          try {
            await p.click('#go');
            await anota('treino guiado');
          } catch (e) {
            achados.push('não abriu o treino: ' + e.message.split('\n')[0]);
          }
        }
      }
      for (const e of erros) achados.push('erro JS: ' + e);
      res[c.n + ' | ' + modo] = achados;
      await x.close();
    }
  }
  const cont = {};
  for (const [k, v] of Object.entries(res))
    for (const a of v) (cont[a.replace(/\d+\.\.\d+|\d+>\d+|\d+x\d+/, '#')] ??= []).push(k);
  const ruins = Object.values(res).filter(v => v.length).length;
  if (ruins) process.exitCode = 1;
  console.log(
    MOTOR + ':',
    Object.keys(res).length,
    'combinações;',
    Object.values(res).filter(v => !v.length).length,
    'sem problema',
  );
  for (const [a, ks] of Object.entries(cont)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 45))
    console.log(ks.length, '|', a, '| ex:', ks[0]);
  await b.close();
})();
