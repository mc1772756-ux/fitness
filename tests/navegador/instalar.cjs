// QA: barra "Instale o app no celular". Uso: NODE_PATH=/opt/node22/lib/node_modules node tests/navegador/instalar.cjs
// Cada teste cria o próprio contexto com userAgent de celular e serve public/ em http://localhost:8199.
const fs = require('fs'),
  path = require('path'),
  url = require('url'),
  A = require('assert');
const { chromium } = require('playwright');
const { rodar, BASE } = require('./lib.cjs');
const PUB = path.join(__dirname, '../../gerado'),
  BASEURL = 'http://localhost:8199/';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
};
const UA = {
  android: [
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    'Linux armv8l',
    5,
    true,
  ],
  iphone: [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    'iPhone',
    5,
    true,
  ],
  ipad: [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    'MacIntel',
    5,
    false,
  ],
  mac: [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    'MacIntel',
    0,
    false,
  ],
  windows: [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Win32',
    0,
    false,
  ],
};
const TXT_IOS = 'Toque em Compartilhar e depois em Adicionar à Tela de Início.';
const TXT_AND = 'Abra o menu ⋮ do navegador e toque em Instalar app ou Adicionar à tela inicial.';
const ABAS = ['exercicio', 'dieta', 'agenda', 'dormir', 'perfil'];
let browser;

// Cria contexto + página. Opções: ua, largura, prof, docs, claude (api do claude.ai), display ('standalone'), standalone (navigator.standalone), lsBloq, aba
async function celular({
  ua = 'android',
  largura = 390,
  prof = {},
  claude = false,
  display = null,
  standalone = undefined,
  lsBloq = false,
  aba = 'exercicio',
  alt = 844,
} = {}) {
  browser ??= await require('playwright')[process.env.NAVEGADOR || 'chromium'].launch();
  const [agent, platform, touch, mobile] = UA[ua];
  const c = await browser.newContext({
    userAgent: agent,
    viewport: { width: largura, height: alt },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: touch > 0,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    serviceWorkers: 'block',
  });
  await c.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.protocol === 'file:') return r.continue();
    if (u.origin !== BASEURL.slice(0, -1)) return r.abort();
    // a boas-vindas tem suite própria (boasvindas.cjs); aqui ela taparia a barra do celular
    if (u.pathname === '/chegada/boasvindas.js')
      return r.fulfill({ status: 200, body: '', contentType: 'text/javascript' });
    const f = path.join(PUB, u.pathname === '/' ? 'index.html' : u.pathname.slice(1));
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory())
      return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ path: f, contentType: MIME[path.extname(f)] || 'application/octet-stream' });
  });
  const cfg = {
    touch,
    platform,
    claude,
    display,
    standalone,
    lsBloq,
    seed: { prof: { ...BASE, ...prof }, docs: {} },
  };
  // o tutorial cobriria a barra
  await c.addInitScript(() => localStorage.setItem('passo-prato-tutorial', '1'));
  await c.addInitScript(cfg => {
    Object.defineProperty(navigator, 'maxTouchPoints', {
      configurable: true,
      get: () => cfg.touch,
    });
    Object.defineProperty(navigator, 'platform', { configurable: true, get: () => cfg.platform });
    if (cfg.standalone !== undefined)
      Object.defineProperty(navigator, 'standalone', {
        configurable: true,
        get: () => cfg.standalone,
      });
    if (cfg.display) {
      const mq = window.matchMedia.bind(window);
      window.matchMedia = q =>
        /display-mode:\s*standalone/.test(q)
          ? {
              matches: cfg.display === 'standalone',
              media: q,
              onchange: null,
              addListener() {},
              removeListener() {},
              addEventListener() {},
              removeEventListener() {},
              dispatchEvent() {
                return false;
              },
            }
          : mq(q);
    }
    if (cfg.claude) window.claude = { use: async () => null };
    if (localStorage.getItem('passo-prato-v1') === null && !sessionStorage.i) {
      sessionStorage.i = 1;
      localStorage.setItem('passo-prato-v1', JSON.stringify(cfg.seed));
    }
    if (cfg.lsBloq) {
      Storage.prototype.getItem = () => {
        throw new Error('bloqueado');
      };
      Storage.prototype.setItem = () => {
        throw new Error('bloqueado');
      };
    }
  }, cfg);
  const p = await c.newPage();
  // num processador lento o primeiro clique espera a abertura do app terminar
  p.setDefaultTimeout(15000);
  p.erros = [];
  p.on('pageerror', e => p.erros.push(e.message));
  await p.goto(BASEURL + '#' + aba);
  await p.waitForTimeout(250);
  return { c, p };
}
const sem = p => {
  if (p.erros.length) throw new Error('erro JS: ' + p.erros.join(' | '));
};
const vis = (p, id) =>
  p.evaluate(i => {
    const e = document.getElementById(i);
    return (
      !!e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0
    );
  }, id);
const txt = (p, id) => p.evaluate(i => document.getElementById(i)?.textContent || '', id);
const reabre = async p => {
  await p.reload();
  await p.waitForTimeout(250);
};
const guardado = p => p.evaluate(() => localStorage.getItem('passo-prato-instalar'));
// Dispara o evento beforeinstallprompt com prompt() e userChoice simulados
const dispara = (p, outcome = 'accepted') =>
  p.evaluate(o => {
    window.__pr = 0;
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => {
      window.__pr++;
      return Promise.resolve();
    };
    e.userChoice = Promise.resolve({ outcome: o });
    dispatchEvent(e);
  }, outcome);
const prompts = p => p.evaluate(() => window.__pr);
const clica = (p, id) => p.click('#' + id);
const pagina = (p, fn) => p.evaluate(fn);

const T = {
  'Android mostra a barra com texto e botões em todas as abas': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      for (const a of ABAS) {
        await p.evaluate(x => (location.hash = x), a);
        await p.waitForTimeout(60);
        A.equal(await vis(p, 'instBar'), true, 'barra sumiu na aba ' + a);
      }
      const t = await txt(p, 'instBar');
      A.match(t, /Instale o app no celular/);
      A.match(t, /Instalar app/);
      A.match(t, /Agora não/);
      sem(p);
    } finally {
      await c.close();
    }
  },

  'iPhone mostra a barra': async () => {
    const { c, p } = await celular({ ua: 'iphone' });
    try {
      A.equal(await vis(p, 'instBar'), true);
      A.match(await txt(p, 'instBar'), /Instale o app no celular/);
      sem(p);
    } finally {
      await c.close();
    }
  },

  'iPad que se identifica como Macintosh (toque) mostra a barra, em retrato e paisagem':
    async () => {
      for (const largura of [768, 1180]) {
        const { c, p } = await celular({ ua: 'ipad', largura, alt: largura === 768 ? 1024 : 820 });
        try {
          A.equal(await vis(p, 'instBar'), true, 'largura ' + largura);
          sem(p);
        } finally {
          await c.close();
        }
      }
    },

  'computador (Mac ou Windows, sem toque) não mostra a barra': async () => {
    for (const ua of ['mac', 'windows']) {
      const { c, p } = await celular({ ua, largura: 1280, alt: 800 });
      try {
        A.equal(await vis(p, 'instBar'), false, ua);
        sem(p);
      } finally {
        await c.close();
      }
    }
  },

  'app já instalado (display-mode standalone ou navigator.standalone) não mostra': async () => {
    let { c, p } = await celular({ ua: 'android', display: 'standalone' });
    try {
      A.equal(await vis(p, 'instBar'), false, 'standalone');
    } finally {
      await c.close();
    }
    ({ c, p } = await celular({ ua: 'iphone', standalone: true }));
    try {
      A.equal(await vis(p, 'instBar'), false, 'navigator.standalone');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'dentro do claude.ai (window.claude) não mostra': async () => {
    const { c, p } = await celular({ ua: 'android', claude: true });
    try {
      A.equal(await vis(p, 'instBar'), false);
      sem(p);
    } finally {
      await c.close();
    }
  },

  'arquivo aberto direto (file://) não mostra': async () => {
    const { c, p } = await celular({ ua: 'iphone' });
    try {
      await p.goto(url.pathToFileURL(path.join(PUB, 'index.html')).href + '#exercicio');
      await p.waitForTimeout(250);
      A.equal(await vis(p, 'instBar'), false);
    } finally {
      await c.close();
    }
  },

  'com beforeinstallprompt, "Instalar app" chama prompt() e esconde a barra se aceitar':
    async () => {
      const { c, p } = await celular({ ua: 'android' });
      try {
        await dispara(p, 'accepted');
        await clica(p, 'ibGo');
        await p.waitForTimeout(80);
        A.equal(await prompts(p), 1, 'prompt() chamado uma vez');
        A.equal(await vis(p, 'instBar'), false, 'barra escondida após aceitar');
        A.equal(await guardado(p), null, 'aceitar não grava adiamento');
        sem(p);
      } finally {
        await c.close();
      }
    },

  'prompt recusado: barra some e não volta por 7 dias': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      await dispara(p, 'dismissed');
      await clica(p, 'ibGo');
      await p.waitForTimeout(80);
      A.equal(await vis(p, 'instBar'), false);
      A.ok(await guardado(p), 'data gravada');
      await reabre(p);
      A.equal(await vis(p, 'instBar'), false, 'depois de recarregar');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'iPhone sem prompt: "Instalar app" mostra o passo a passo do iOS e "Entendi" fecha': async () => {
    const { c, p } = await celular({ ua: 'iphone' });
    try {
      await clica(p, 'ibGo');
      await p.waitForTimeout(60);
      A.equal(await txt(p, 'ibMsg'), TXT_IOS);
      A.equal(await vis(p, 'instBar'), true, 'barra continua visível');
      A.equal(await txt(p, 'ibNo'), 'Entendi');
      A.equal(await vis(p, 'ibGo'), false, 'botão Instalar some no passo a passo');
      await clica(p, 'ibNo');
      await p.waitForTimeout(60);
      A.equal(await vis(p, 'instBar'), false);
      A.ok(await guardado(p), 'Entendi grava a data');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'Android sem prompt: passo a passo com o menu ⋮': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      await clica(p, 'ibGo');
      await p.waitForTimeout(60);
      A.equal(await txt(p, 'ibMsg'), TXT_AND);
      sem(p);
    } finally {
      await c.close();
    }
  },

  '"Agora não" esconde a barra, grava a data e não volta antes de 7 dias': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      await clica(p, 'ibNo');
      await p.waitForTimeout(60);
      A.equal(await vis(p, 'instBar'), false);
      const v = await guardado(p);
      A.ok(v, 'data gravada');
      A.ok(Math.abs(Date.now() - Date.parse(v)) < 60000, 'data é agora');
      await reabre(p);
      A.equal(await vis(p, 'instBar'), false, 'depois de recarregar');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'adiamento de 6 dias esconde; de 8 dias mostra de novo': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      const dia = n => new Date(Date.now() - n * 864e5).toISOString();
      await p.evaluate(v => localStorage.setItem('passo-prato-instalar', v), dia(6));
      await reabre(p);
      A.equal(await vis(p, 'instBar'), false, '6 dias');
      await p.evaluate(v => localStorage.setItem('passo-prato-instalar', v), dia(8));
      await reabre(p);
      A.equal(await vis(p, 'instBar'), true, '8 dias');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'appinstalled esconde a barra e o cartão do Perfil': async () => {
    const { c, p } = await celular({ ua: 'android', aba: 'perfil' });
    try {
      A.equal(await vis(p, 'inst'), true, 'cartão aparece antes');
      A.equal(await vis(p, 'instBar'), true, 'barra aparece antes');
      await p.evaluate(() => dispatchEvent(new Event('appinstalled')));
      await p.waitForTimeout(60);
      A.equal(await vis(p, 'instBar'), false, 'barra');
      A.equal(await vis(p, 'inst'), false, 'cartão');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'cartão do Perfil continua funcionando e a barra não quebra o botão dele': async () => {
    const { c, p } = await celular({ ua: 'android', aba: 'perfil' });
    try {
      await dispara(p, 'accepted');
      await p.waitForTimeout(60);
      A.equal(await vis(p, 'inst'), true, 'cartão visível');
      A.equal((await p.$('#instGo')) !== null, true, 'botão do cartão');
      await clica(p, 'instGo');
      await p.waitForTimeout(60);
      A.equal(await prompts(p), 1, 'cartão chama prompt()');
      A.equal(await vis(p, 'instBar'), true, 'barra segue visível (cartão não a esconde)');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'depois de usar a barra, o cartão não oferece um prompt já gasto': async () => {
    const { c, p } = await celular({ ua: 'android', aba: 'perfil' });
    try {
      await dispara(p, 'accepted');
      await clica(p, 'ibGo');
      await p.waitForTimeout(80);
      A.equal(await vis(p, 'instBar'), false);
      A.equal(await p.$('#instGo'), null, 'sem botão de prompt no cartão');
      A.equal(await prompts(p), 1);
      sem(p);
    } finally {
      await c.close();
    }
  },

  'a barra não aparece sobre o treino guiado': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      A.equal(await vis(p, 'instBar'), true);
      await p.evaluate(() => document.getElementById('dlg').showModal());
      await p.waitForTimeout(40);
      A.equal(await vis(p, 'instBar'), false, 'com o treino aberto');
      await p.evaluate(() => document.getElementById('dlg').close());
      await p.waitForTimeout(40);
      A.equal(await vis(p, 'instBar'), true, 'volta ao fechar');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'a barra fica acima da nav e o fim da página tem espaço para ela': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      const r = await pagina(p, () => {
        const b = document.getElementById('instBar').getBoundingClientRect(),
          n = document.querySelector('nav').getBoundingClientRect();
        return {
          bottom: b.bottom,
          navTop: n.top,
          pad: parseFloat(getComputedStyle(document.body).paddingBottom),
          barH: b.height,
        };
      });
      A.ok(r.bottom <= r.navTop + 0.5, 'barra por cima da nav: ' + JSON.stringify(r));
      A.ok(r.pad >= 76 + r.barH - 1, 'padding do body: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'o aviso (toast) sobe e não fica sob a barra': async () => {
    const { c, p } = await celular({ ua: 'android' });
    try {
      await p.evaluate(() => {
        const t = document.getElementById('toast');
        t.textContent = 'Teste';
        t.hidden = false;
      });
      await p.waitForTimeout(40);
      const r = await pagina(p, () => ({
        t: document.getElementById('toast').getBoundingClientRect().bottom,
        b: document.getElementById('instBar').getBoundingClientRect().top,
      }));
      A.ok(r.t <= r.b, 'toast acima da barra: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'em 320 px não há rolagem horizontal e a barra cabe na tela': async () => {
    const { c, p } = await celular({ ua: 'iphone', largura: 320, alt: 640 });
    try {
      A.equal(await vis(p, 'instBar'), true);
      const r = await pagina(p, () => {
        const b = document.getElementById('instBar').getBoundingClientRect();
        return {
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          l: b.left,
          r: b.right,
        };
      });
      A.ok(r.sw <= r.cw, 'rolagem horizontal: ' + JSON.stringify(r));
      A.ok(r.l >= 0 && r.r <= 320, 'barra fora da tela: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'localStorage bloqueado: a barra aparece e "Agora não" continua funcionando': async () => {
    const { c, p } = await celular({ ua: 'android', lsBloq: true });
    try {
      A.equal(await vis(p, 'instBar'), true);
      await clica(p, 'ibNo');
      await p.waitForTimeout(60);
      A.equal(await vis(p, 'instBar'), false);
      sem(p);
    } finally {
      await c.close();
    }
  },

  'redimensionar com o treino aberto não zera a altura da barra; ao fechar o rodapé volta a ficar livre':
    async () => {
      const { c, p } = await celular({ ua: 'android' });
      try {
        const h0 = await pagina(p, () => document.getElementById('instBar').offsetHeight);
        A.ok(h0 > 0, 'altura inicial');
        await p.evaluate(() => document.getElementById('dlg').showModal());
        await p.waitForTimeout(40);
        await p.setViewportSize({ width: 390, height: 600 });
        await p.waitForTimeout(80);
        A.notEqual(
          await pagina(p, () => document.documentElement.style.getPropertyValue('--ib')),
          '0px',
          '--ib zerado com o treino aberto',
        );
        await p.evaluate(() => document.getElementById('dlg').close());
        await p.waitForTimeout(60);
        const r = await pagina(p, () => ({
          pad: parseFloat(getComputedStyle(document.body).paddingBottom),
          barH: document.getElementById('instBar').offsetHeight,
          ib: document.documentElement.style.getPropertyValue('--ib'),
        }));
        A.ok(r.barH > 0, 'barra medida depois de fechar: ' + JSON.stringify(r));
        A.equal(r.ib, r.barH + 'px', '--ib: ' + JSON.stringify(r));
        A.ok(r.pad >= 76 + r.barH - 1, 'padding do body: ' + JSON.stringify(r));
        sem(p);
      } finally {
        await c.close();
      }
    },

  'tela deitada 844x390: barra em uma linha compacta, acima do rodapé de navegação e sem cobrir a nav':
    async () => {
      const { c, p } = await celular({ ua: 'iphone', largura: 844, alt: 390 });
      try {
        A.equal(await vis(p, 'instBar'), true);
        const r = await pagina(p, () => {
          const b = document.getElementById('instBar').getBoundingClientRect(),
            n = document.querySelector('nav').getBoundingClientRect(),
            t = document.querySelector('#instBar p').getBoundingClientRect(),
            g = document.getElementById('ibGo').getBoundingClientRect();
          return {
            h: b.height,
            bottom: b.bottom,
            navTop: n.top,
            navBot: n.bottom,
            vh: innerHeight,
            pTop: t.top,
            gTop: g.top,
            gBot: g.bottom,
            bTop: b.top,
            sw: document.documentElement.scrollWidth,
            cw: document.documentElement.clientWidth,
          };
        });
        A.ok(r.h <= 60, 'barra alta demais: ' + JSON.stringify(r));
        A.ok(
          r.bottom <= r.navTop + 0.5 || r.bTop >= r.navBot - 0.5,
          'barra cobre a nav: ' + JSON.stringify(r),
        );
        A.ok(
          Math.abs(r.pTop - r.gTop) < 20,
          'texto e botão em linhas diferentes: ' + JSON.stringify(r),
        );
        A.ok(r.bTop >= 0 && r.bottom <= r.vh, 'barra fora da tela: ' + JSON.stringify(r));
        A.ok(r.sw <= r.cw, 'rolagem horizontal: ' + JSON.stringify(r));
        sem(p);
      } finally {
        await c.close();
      }
    },

  'tela deitada 667x375: barra compacta e nav visível sem sobrepor': async () => {
    const { c, p } = await celular({ ua: 'iphone', largura: 667, alt: 375 });
    try {
      const r = await pagina(p, () => ({
        h: document.getElementById('instBar').offsetHeight,
        bottom: document.getElementById('instBar').getBoundingClientRect().bottom,
        navTop: document.querySelector('nav').getBoundingClientRect().top,
        navBot: document.querySelector('nav').getBoundingClientRect().bottom,
        vh: innerHeight,
      }));
      A.ok(r.h <= 60, 'altura ' + JSON.stringify(r));
      A.ok(r.bottom <= r.navTop + 0.5, 'cobre a nav ' + JSON.stringify(r));
      A.equal(r.navBot, r.vh, 'nav fora do fundo');
      sem(p);
    } finally {
      await c.close();
    }
  },

  'tela deitada: a figura do topo cabe na altura da tela (não fica gigante)': async () => {
    const { c, p } = await celular({ ua: 'iphone', largura: 844, alt: 390 });
    try {
      const r = await pagina(p, () => {
        const f = document.getElementById('heroFig').getBoundingClientRect();
        return { h: f.height, bottom: f.bottom, vh: innerHeight };
      });
      A.ok(r.h <= r.vh * 0.5, 'figura alta demais: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'iPad em paisagem (1180x820): a nav fica no topo e a barra no rodapé, sem sobreposição':
    async () => {
      const { c, p } = await celular({ ua: 'ipad', largura: 1180, alt: 820 });
      try {
        A.equal(await vis(p, 'instBar'), true);
        const r = await pagina(p, () => {
          const b = document.getElementById('instBar').getBoundingClientRect(),
            n = document.querySelector('nav').getBoundingClientRect();
          return { bTop: b.top, bBot: b.bottom, navBot: n.bottom, navTop: n.top, vh: innerHeight };
        });
        A.ok(r.navTop === 0 && r.navBot <= 60, 'nav no topo: ' + JSON.stringify(r));
        A.ok(r.bTop >= r.navBot, 'barra sob a nav: ' + JSON.stringify(r));
        A.ok(r.bBot <= r.vh, 'barra fora da tela: ' + JSON.stringify(r));
        sem(p);
      } finally {
        await c.close();
      }
    },

  'iPad em retrato (820x1180): nav no topo, barra no rodapé e sem rolagem horizontal': async () => {
    const { c, p } = await celular({ ua: 'ipad', largura: 820, alt: 1180 });
    try {
      const r = await pagina(p, () => {
        const b = document.getElementById('instBar').getBoundingClientRect(),
          n = document.querySelector('nav').getBoundingClientRect();
        return {
          bTop: b.top,
          bBot: b.bottom,
          navBot: n.bottom,
          vh: innerHeight,
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        };
      });
      A.ok(r.bTop >= r.navBot, 'barra sob a nav: ' + JSON.stringify(r));
      A.ok(r.bBot <= r.vh, 'barra fora da tela: ' + JSON.stringify(r));
      A.ok(r.sw <= r.cw, 'rolagem horizontal: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'em 320 px os itens da nav cabem sem texto estourando o botão': async () => {
    const { c, p } = await celular({ ua: 'iphone', largura: 320, alt: 568 });
    try {
      const r = await pagina(p, () =>
        [...document.querySelectorAll('nav a')].map(a => ({
          t: a.textContent,
          sw: a.scrollWidth,
          cw: a.clientWidth,
        })),
      );
      for (const a of r)
        A.ok(a.sw <= a.cw + 1, 'texto "' + a.t + '" estoura: ' + JSON.stringify(r));
      sem(p);
    } finally {
      await c.close();
    }
  },

  'o nome do cache do service worker vem dos arquivos': async () => {
    const sw = fs.readFileSync(path.join(PUB, 'sw.js'), 'utf8');
    A.match(sw, /const CACHE = 'passo-prato-[0-9a-f]{10}';/);
  },
};

(async () => {
  try {
    await rodar(T);
  } finally {
    await browser?.close();
  }
})();
