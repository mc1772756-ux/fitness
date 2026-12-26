/* Baixa as faixas gravadas em segundo plano, uma de cada vez, para tocar sem internet.
   Ficam no cache "passo-prato-audio", que não é apagado quando o app atualiza.
   Para trocar uma faixa, mude o arquivo e aumente o "v" da linha dela em passos/lista.json. */
(() => {
  const CACHE = 'passo-prato-audio';
  /* espera o app abrir por inteiro antes de começar */
  const INICIO = 5000;
  const PAUSA = 1500;
  /* voz e instrumentos do treino vêm antes das músicas; quem os guarda é o sw.js (SONS) */
  const SONS_CACHE = 'passo-prato-sons';
  const SONS = [
    'vozes/voz-treino.json',
    'vozes/voz-treino.mp3',
    'banda.mp3',
    'vozes/voz-conversa.json',
    'vozes/voz-conversa.mp3',
    'vozes/voz-fim.json',
    'vozes/voz-fim.mp3',
    'banda-eletronica.mp3',
    'banda-pop.mp3',
  ];

  const espera = ms => new Promise(ok => setTimeout(ok, ms));

  async function arquivos() {
    const ler = async url => {
      const r = await fetch(url);
      return r.ok ? r.json() : {};
    };
    const passos = Object.values(await ler('passos/lista.json'))
      .flat()
      .map(f => `passos/${f.arq}${f.v ? `?v=${f.v}` : ''}`);
    const gravadas = Object.values(window.FAIXAS ?? {}).flatMap(f =>
      ['base', 'guitarra', 'solo'].map(camada => `faixas/${f.arq}-${camada}.mp3`),
    );
    return { passos, gravadas };
  }

  /* Músicas de caminhada e corrida só baixam sozinhas com o navegador informando Wi-Fi.
     Onde ele não informa (iPhone), tocam e baixam quando a pessoa pedir. */
  const naWifi = () => navigator.connection?.type === 'wifi';

  /* apaga o que saiu da lista ou mudou de versão */
  async function limpar(cache, urls) {
    const atuais = new Set(urls.map(u => new URL(u, location.href).href));
    for (const pedido of await cache.keys()) {
      if (!atuais.has(pedido.url)) await cache.delete(pedido);
    }
  }

  async function baixarSons() {
    /* na primeira visita, espera o sw.js assumir a página */
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) return;
    const cache = await caches.open(SONS_CACHE);
    for (const url of SONS) {
      if (await cache.match(url, { ignoreSearch: true })) continue;
      if (!navigator.onLine) return;
      await (await fetch(url, { priority: 'low' })).arrayBuffer();
    }
  }

  async function baixar() {
    /* quem pediu economia de dados baixa só o que tocar */
    if (navigator.connection?.saveData) return;
    await baixarSons();
    const { passos, gravadas } = await arquivos();
    const urls = [...passos, ...gravadas];
    if (!urls.length) return;
    const cache = await caches.open(CACHE);
    /* a lista inteira fica para o limpar; só o que vai baixar agora depende do Wi-Fi */
    await limpar(cache, urls);
    const fila = naWifi() ? urls : gravadas;
    for (const url of fila) {
      if (await cache.match(url)) continue;
      if (!navigator.onLine) return;
      const r = await fetch(url, { priority: 'low' });
      if (r.status === 200) await cache.put(url, r);
      await espera(PAUSA);
    }
  }

  let rodando = false;
  async function comecar() {
    if (rodando) return;
    rodando = true;
    try {
      await baixar();
    } catch {
      /* sem rede ou sem espaço: tenta de novo na próxima vez */
    }
    rodando = false;
  }

  /* sem service worker (como no claude.ai) não há onde guardar */
  if (!('caches' in window) || !('serviceWorker' in navigator)) return;
  addEventListener('online', comecar);
  navigator.connection?.addEventListener?.('change', comecar);
  setTimeout(comecar, INICIO);
  window.Baixar = { comecar };
})();
