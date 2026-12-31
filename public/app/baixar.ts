/* Baixa sozinho o que o app usa sem internet, um arquivo de cada vez, em segundo plano. O pacote
   do primeiro dia vem em qualquer rede; as músicas de caminhada e corrida e a IA da lupa esperam o
   Wi-Fi. Onde o navegador não informa a rede (iPhone e computador), a pessoa toca uma vez. Com
   economia de dados ou sem espaço, espera e tenta depois. Quem guarda cada arquivo é o sw.js;
   a lista está no app/baixar-grupos.js. */
(() => {
  const CACHE_FAIXAS = 'passo-prato-audio';
  /* espera o app abrir por inteiro antes de começar */
  const INICIO = 5000;
  const PAUSA = 300;
  /* tamanhos ditos na tela (o das músicas é conferido por um teste) */
  const MB_MUSICAS = 30;
  const MB_IA = 80;
  /* espaço livre pedido antes de começar a IA */
  const FOLGA_IA = 120 * 1024 * 1024;
  /* resposta ao toque único, onde a rede não é informada */
  const TOQUE = 'baixar-toque';

  const espera = (ms: number) => new Promise(ok => setTimeout(ok, ms));
  const G = window.BaixarGrupos;

  /* pouca memória: a IA não desce sozinha (o iPhone não informa) */
  const fraco = () => (navigator.deviceMemory || 8) < 4;

  /* true: Wi-Fi (ou a pessoa tocou); false: esperar; null: ainda falta o toque */
  function liberado() {
    const rede = navigator.connection;
    if (rede?.saveData) return false;
    if (rede?.type) return rede.type === 'wifi' || rede.type === 'ethernet';
    const toque = Guardado.ler(TOQUE) || Guardado.ler('baixar-musicas');
    return toque ? toque === 'sim' : null;
  }

  /* apaga as faixas que saíram da lista ou mudaram de versão */
  async function limpar(urls: string[]) {
    const cache = await caches.open(CACHE_FAIXAS);
    const atuais = new Set(urls.map(u => new URL(u, location.href).href));
    for (const pedido of await cache.keys()) {
      if (!atuais.has(pedido.url)) await cache.delete(pedido);
    }
  }

  /* o sw.js guarda logo depois de responder: dá um tempo antes de concluir que não coube */
  async function confirmar(url: string) {
    for (let i = 0; i < 20; i++) {
      if (await G.guardado(url)) return true;
      await espera(100);
    }
    return false;
  }

  /* falso: parar tudo (sem internet, sem espaço ou não é mais para baixar) */
  async function guardar(urls: string[], pode: () => boolean) {
    for (const url of urls) {
      if (await G.guardado(url)) continue;
      if (!navigator.onLine || !pode()) return false;
      let veio = false;
      try {
        const r = await fetch(url, { priority: 'low' });
        await r.arrayBuffer();
        veio = r.status === 200;
      } catch {
        continue; /* um arquivo que falhou não segura os outros: tenta na próxima vez */
      }
      if (veio && !(await confirmar(url))) return false;
      await espera(PAUSA);
    }
    return true;
  }

  async function cabe(bytes: number) {
    const e = await navigator.storage?.estimate?.();
    return !e?.quota || e.quota - (e.usage || 0) > bytes;
  }

  /* baixar não é usar: quem carrega a IA é o entende/tela.js, só quando a lupa precisa */
  async function ia() {
    const pode = () => !G.apagado('ia') && !!liberado();
    if (!pode() || fraco() || !window.EntendeGuardar) return;
    if ((await window.EntendeGuardar.pronto()) || !(await cabe(FOLGA_IA))) return;
    await window.EntendeGuardar.baixar(() => {}, pode);
  }

  async function perguntar() {
    const querMusicas = !G.apagado('musicas'),
      querIa = !G.apagado('ia') && !fraco() && !(await window.EntendeGuardar?.pronto());
    let falta = false;
    if (querMusicas)
      for (const url of await G.musicas()) if (!(await G.guardado(url))) falta = true;
    if (!falta && !querIa) return;
    const mb = (falta ? MB_MUSICAS : 0) + (querIa ? MB_IA : 0);
    const sim = await window.AvisoBaixar.perguntar(mb);
    Guardado.gravar(TOQUE, sim ? 'sim' : 'nao');
  }

  async function baixar() {
    /* quem pediu economia de dados baixa só o que usar */
    if (navigator.connection?.saveData) return;
    /* na primeira visita, espera o sw.js assumir a página: é ele que guarda */
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) return;
    const grandes = await G.musicas();
    if (grandes.length) await limpar([...grandes, ...G.faixas()]);
    if (!G.apagado('pacote'))
      if (!(await guardar(await G.pacote(), () => !G.apagado('pacote')))) return;
    if (liberado() === null) await perguntar();
    const podeMusicas = () => !G.apagado('musicas') && !!liberado();
    if (podeMusicas() && !(await guardar(grandes, podeMusicas))) return;
    await ia();
  }

  let rodando = false,
    denovo = false;
  async function comecar() {
    if (rodando) {
      denovo = true;
      return;
    }
    rodando = true;
    do {
      denovo = false;
      try {
        await baixar();
      } catch {
        /* sem rede ou sem espaço: tenta de novo na próxima vez */
      }
    } while (denovo);
    rodando = false;
  }

  /* toque em "Baixar" nos Ajustes: vale mesmo na rede do celular */
  async function agora(g: 'pacote' | 'musicas') {
    G.marcar(g, '');
    await guardar(await G[g](), () => !G.apagado(g));
  }

  /* sem service worker (como no claude.ai) não há onde guardar */
  if (!('caches' in window) || !('serviceWorker' in navigator)) return;
  addEventListener('online', comecar);
  navigator.connection?.addEventListener?.('change', comecar);
  setTimeout(comecar, INICIO);
  window.Baixar = { comecar, agora };
})();
