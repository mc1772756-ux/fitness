// Músicas de caminhada e corrida: baixam sozinhas só com Wi-Fi informado. Uso: node tests/navegador/wifi-musicas.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Conexão falsa, instalada antes de a página carregar. 'sem' = navegador que não informa nada.
const CONEXAO = tipo => {
  // o teste bloqueia o service worker; aqui 'ready' já resolve, para o baixar.js seguir até as faixas
  Object.defineProperty(ServiceWorkerContainer.prototype, 'ready', {
    configurable: true,
    get: () => Promise.resolve(null),
  });
  // e finge que o service worker já controla a página, que é o caso depois da primeira visita
  Object.defineProperty(ServiceWorkerContainer.prototype, 'controller', {
    configurable: true,
    get: () => ({ state: 'activated', scriptURL: location.origin + '/sw.js' }),
  });
  // sem service worker nada é guardado, e o baixar.js pararia no primeiro som ("sem espaço").
  // Finge que tudo menos as músicas já está no aparelho.
  const achar = CacheStorage.prototype.match;
  CacheStorage.prototype.match = function (url, opcoes) {
    if (!/passos\/.*\.mp3/.test(String(url))) return Promise.resolve(new Response());
    return achar.call(this, url, opcoes);
  };
  const c = new EventTarget();
  if (tipo) c.type = tipo;
  window.__conn = c;
  Object.defineProperty(navigator, 'connection', {
    value: tipo === 'sem' ? undefined : c,
    configurable: true,
  });
};

// Abre a página com a conexão falsa e conta os pedidos de faixas de caminhada e corrida
async function abrirCom(tipo, depois = null, espera = 60000) {
  const p = await abrir({ aba: 'dieta' });
  // o lib deixa o relógio parado para os outros testes; aqui os temporizadores do app precisam correr
  await p.clock.resume();
  await p.context().addInitScript(`(${CONEXAO.toString()})(${JSON.stringify(tipo)})`);
  const urls = [];
  const ouvir = r => /\/passos\/.*\.mp3/.test(r.url()) && urls.push(r.url());
  p.on('request', ouvir);
  await p.reload();
  // espera o primeiro pedido de música, até 1 min
  const fim = Date.now() + espera;
  while (!urls.length && Date.now() < fim) await p.waitForTimeout(1000);
  if (depois) {
    await depois(p);
    const fim2 = Date.now() + espera;
    while (!urls.length && Date.now() < fim2) await p.waitForTimeout(1000);
  }
  await p.waitForTimeout(2000);
  p.off('request', ouvir);
  return { p, n: urls.length };
}

rodar({
  'Wi-Fi: baixa as faixas de caminhada e corrida sozinho': async () => {
    const { p, n } = await abrirCom('wifi');
    try {
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
      A.ok(n > 0, 'com Wi-Fi nenhum pedido de faixa: ' + n);
    } finally {
      await p.context().close();
    }
  },
  '4G: não baixa sozinho': async () => {
    const { p, n } = await abrirCom('cellular');
    try {
      A.equal(n, 0, '4G baixou ' + n + ' faixas sozinho');
    } finally {
      await p.context().close();
    }
  },
  'troca de 4G para Wi-Fi: passa a baixar': async () => {
    const { p, n } = await abrirCom('cellular', async q =>
      q.evaluate(() => {
        window.__conn.type = 'wifi';
        window.__conn.dispatchEvent(new Event('change'));
      }),
    );
    try {
      A.ok(n > 0, 'trocou para Wi-Fi e nenhuma faixa foi pedida');
    } finally {
      await p.context().close();
    }
  },
  'navegador que não informa o tipo: não baixa sozinho': async () => {
    const { p, n } = await abrirCom('sem');
    try {
      A.equal(n, 0, 'sem informação baixou ' + n + ' faixas');
    } finally {
      await p.context().close();
    }
  },
});
