/* Baixa no primeiro dia o que o app precisa para funcionar sem internet, um arquivo de cada vez,
   em segundo plano. As músicas de caminhada e corrida (as maiores) esperam o Wi-Fi; onde o celular
   não informa a rede, como no iPhone, o app pergunta uma vez. Com economia de dados, nada baixa.
   Quem guarda cada arquivo é o sw.js. Faixas ficam em "passo-prato-audio" e não somem quando o app
   atualiza; para trocar uma, mude o arquivo e aumente o "v" da linha dela em passos/lista.json. */
(() => {
  const CACHE_FAIXAS = 'passo-prato-audio';
  /* espera o app abrir por inteiro antes de começar */
  const INICIO = 5000;
  const PAUSA = 300;
  /* tamanho das músicas de caminhada e corrida (conferido por um teste) */
  const MB_MUSICAS = 30;
  /* folga pedida na mensagem de falta de espaço: tudo o que o app baixa */
  const MB_TUDO = 70;
  /* resposta à pergunta das músicas; vale só para este aparelho (fica fora do backup) */
  const ESCOLHA = 'baixar-musicas';

  /* guardados pelo sw.js na lista SONS dele */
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
  const BONECO = ['m', 'f'].flatMap(sexo =>
    ['.json', '.bin', '-cores.png', '-relevo.png'].map(fim => `boneco3d/dados/${sexo}${fim}`),
  );
  const CAMERA = [
    'vision_bundle.mjs',
    'vision_wasm_internal.js',
    'vision_wasm_internal.wasm',
    'pose_landmarker_lite.task',
  ].map(f => `camera/vendor-0.10.21/${f}`);

  const espera = (ms: number) => new Promise(ok => setTimeout(ok, ms));

  async function musicas() {
    const r = await fetch('passos/lista.json');
    const lista = r.ok ? await r.json() : {};
    return Object.values(lista)
      .flat()
      .map((f: any) => `passos/${f.arq}${f.v ? `?v=${f.v}` : ''}`);
  }
  const faixas = () =>
    Object.values(window.FAIXAS ?? {}).flatMap((f: any) =>
      ['base', 'guitarra', 'solo'].map(
        camada => `faixas/${f.arq}-${camada}.mp3${f.v ? `?v=${f.v}` : ''}`,
      ),
    );

  /* apaga as faixas que saíram da lista ou mudaram de versão */
  async function limpar(urls: string[]) {
    const cache = await caches.open(CACHE_FAIXAS);
    const atuais = new Set(urls.map((u: any) => new URL(u, location.href).href));
    for (const pedido of await cache.keys()) {
      if (!atuais.has(pedido.url)) await cache.delete(pedido);
    }
  }

  /* os sons são guardados com a soma do arquivo no endereço */
  const guardado = (url: string) => caches.match(url, { ignoreSearch: SONS.includes(url) });

  /* o sw.js guarda logo depois de responder: dá um tempo antes de concluir que não coube */
  async function confirmar(url: string) {
    for (let i = 0; i < 20; i++) {
      if (await guardado(url)) return true;
      await espera(100);
    }
    return false;
  }

  /* falso: parar tudo (sem internet ou sem espaço) */
  async function guardar(urls: string[]) {
    for (const url of urls) {
      if (await guardado(url)) continue;
      if (!navigator.onLine) return false;
      let veio = false;
      try {
        const r = await fetch(url, { priority: 'low' });
        await r.arrayBuffer();
        veio = r.status === 200;
      } catch {
        continue; /* um arquivo que falhou não segura os outros: tenta na próxima vez */
      }
      if (veio && !(await confirmar(url))) {
        window.AvisoBaixar?.semEspaco(MB_TUDO);
        return false;
      }
      await espera(PAUSA);
    }
    return true;
  }

  /* músicas grandes: no Wi-Fi sempre; sem saber a rede, só se a pessoa aceitou */
  async function podeMusicas(urls: string[]) {
    const tipo = navigator.connection?.type;
    if (tipo === 'wifi') return true;
    let escolha = null;
    try {
      escolha = localStorage.getItem(ESCOLHA);
    } catch {}
    if (escolha) return escolha === 'sim';
    if (tipo) return false; /* rede do celular: espera o Wi-Fi */
    for (const url of urls) if (!(await guardado(url))) return perguntar();
    return false;
  }
  async function perguntar() {
    const sim = await window.AvisoBaixar.perguntar(MB_MUSICAS);
    try {
      localStorage.setItem(ESCOLHA, sim ? 'sim' : 'nao');
    } catch {}
    return sim;
  }

  async function baixar() {
    /* quem pediu economia de dados baixa só o que usar */
    if (navigator.connection?.saveData) return;
    /* na primeira visita, espera o sw.js assumir a página: é ele que guarda */
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) return;
    const grandes = await musicas();
    const gravadas = faixas();
    if (grandes.length) await limpar([...grandes, ...gravadas]);
    if (!(await guardar([...SONS, ...gravadas, ...BONECO, ...CAMERA]))) return;
    if (await podeMusicas(grandes)) await guardar(grandes);
  }

  let rodando = false;
  async function comecar() {
    if (rodando) return;
    rodando = true;
    try {
      await baixar();
    } catch {
      /* sem rede: tenta de novo na próxima vez */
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
