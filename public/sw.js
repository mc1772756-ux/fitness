// O app abre pela cópia do aparelho, sem esperar a rede, e funciona sem internet. O nome do cache
// muda a cada publicação (tools/versao-sw.mjs): a versão nova baixa em segundo plano.
const CACHE = 'passo-prato-3a135fa9db';
// O treinador pela câmera tem arquivos grandes, na pasta com a versão: ficam num cache à parte, que
// não some quando o CACHE muda.
const CAMERA = 'passo-prato-camera-0.10.21';
// Malhas do boneco 3D: num cache à parte, que só muda quando elas mudam
const DADOS = 'passo-prato-3d-c59ccea690';
const ehDado = url => url.includes('/boneco3d/dados/');
const FILES = [
  './',
  'estilo.css',
  'fontes/archivo-latin.woff2',
  'fontes/archivo-latin-ext.woff2',
  'lembretes.js',
  'voz.js',
  'conversa.js',
  'prato.js',
  'falas.js',
  'frase-fim.js',
  'roteiro.js',
  'microfone.js',
  'comecar.js',
  'repetir.js',
  'porcoes.js',
  'variar.js',
  'receitas.js',
  'receitas-mais.js',
  'remedios/lista.js',
  'remedios/regras.js',
  'remedios/tela.js',
  'regioes-mais.js',
  'tabela/dados.js',
  'tabela/tela.js',
  'fala/interpretar.js',
  'fala/tela.js',
  'fora/dados.js',
  'fora/tela.js',
  'despensa.js',
  'proteina.js',
  'codigo/leitor.js',
  'regioes.js',
  'fotos.js',
  'backup.js',
  'energia.js',
  'app/energia.js',
  'rotina.js',
  'app/rotina.js',
  'viagem.js',
  'aviso-nomes.js',
  'aviso.js',
  'avisos.mp3',
  'avisos-nomes.mp3',
  'app/serie-tempo.js',
  'jogo.js',
  'guarda-roupa.js',
  'boasvindas.js',
  'tutorial.js',
  'ajuda.js',
  'sono.js',
  'sono-analise.js',
  'sono-sons.js',
  'pratos/base.js',
  'pratos/graos.js',
  'pratos/proteinas.js',
  'pratos/vegetais.js',
  'pratos/outros.js',
  'pratos/estados.js',
  'pratos/mesa.js',
  'pratos/cozido.js',
  'pratos/montagem.js',
  'pratos/abrir.js',
  'pratos/utensilios.js',
  'pratos/cenas.js',
  'pratos/passos.js',
  'pratos/regionais.js',
  'duracao.js',
  'evolucao/dados.js',
  'evolucao/linha.js',
  'evolucao/linha.css',
  'faixas/lista.js',
  'faixas.js',
  'banda.js',
  'generos.js',
  'musica-extra.js',
  'banda.mp3',
  'musicas/pernas.js',
  'musicas/bracos.js',
  'musicas/core.js',
  'musicas/eletronica.js',
  'musicas/pop.js',
  'banda-eletronica.mp3',
  'banda-pop.mp3',
  'corpo.js',
  'musculos.js',
  'porque.js',
  'app/referencias.js',
  'historia.js',
  'foco.js',
  'inteligente.js',
  'objetivos/corrida.js',
  'objetivos/forca.js',
  'objetivos/posparto.js',
  'objetivos/lesao.js',
  'objetivos/barriga.js',
  'objetivos/regras.js',
  'objetivos/relogio.js',
  'objetivos/tela.js',
  'camera/contagem.js',
  'camera/treinador.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-180.png',
  'design/design.css',
  'design/acesso.css',
  'design/acesso.js',
  'design/cenario.css',
  'design/cenario.js',
  'design/telas.css',
  'design/noite.css',
  'design/sol.css',
  'design/sol-nascer.svg',
  'design/sol-manha.svg',
  'design/sol-tarde.svg',
  'design/sol-por.svg',
  'design/sono-suave.css',
  'design/estrelas.svg',
  'design/estrelas-sono.svg',
  'design/telas.js',
  'design/fim.js',
  'design/recolhe.js',
  'design/recolhe-abas.js',
  'design/compacto.css',
  'design/perfil-vazio.js',
  'design/busca.css',
  'design/busca.js',
  'design/comum.js',
  'design/aneis.js',
  'design/treino.js',
  'design/mapa.js',
  'design/festa.js',
  'design/aparencia.js',
  'design/abas.js',
  'design/abertura.js',
  'app/boneco/forma.js',
  'app/boneco/musculos.js',
  'app/boneco/roupa.js',
  'app/boneco/cabeca.js',
  'app/boneco/corpo.js',
  'boneco3d/app.js',
  'boneco3d/base.js',
  'boneco3d/movimento.js',
  'boneco3d/cenario.js',
  'boneco3d/contato.js',
  'boneco3d/enfeites.js',
  'boneco3d/sombras.js',
  'boneco3d/visor.js',
  'relatorio/dados.js',
  'relatorio/graficos.js',
  'relatorio/pdf.js',
  'relatorio/blocos.js',
  'relatorio/relatorio.js',
  'relatorio/app.js',
  'app/aparencia.js',
  'app/base.js',
  'app/figuras.js',
  'app/novos/registro.js',
  'app/novos/pernas.js',
  'app/novos/bracos.js',
  'app/novos/tronco.js',
  'app/mais/base.js',
  'app/mais/pernas.js',
  'app/mais/tronco.js',
  'app/mais/chao.js',
  'app/mais/cardio.js',
  'app/mais/agachar.js',
  'app/mais/passadas.js',
  'app/mais/quadril.js',
  'app/mais/panturrilha.js',
  'app/mais/peito.js',
  'app/mais/ombros.js',
  'app/mais/bracos.js',
  'app/mais/costas.js',
  'app/mais/abdomen.js',
  'app/mais/ritmo.js',
  'app/mais/mobilidade.js',
  'app/sons.js',
  'app/dados.js',
  'app/saude.js',
  'app/plano.js',
  'app/playlist.js',
  'app/carga.js',
  'app/serie.js',
  'app/volume.js',
  'app/rock.js',
  'app/musicas.js',
  'app/roteiros.js',
  'app/gravadas.js',
  'app/baixar.js',
  'passos/lista.json',
  'app/treino.js',
  'app/caminhada.js',
  'app/resumo.js',
  'app/pausa.js',
  'app/dupla.js',
  'app/resposta.js',
  'app/ajuste.js',
  'app/editar.js',
  'app/motivo.js',
  'app/dieta.js',
  'app/foto.js',
  'app/instalar.js',
  'app/perfil.js',
  'app/agenda.js',
  'app/diario.js',
  'app/teste.js',
  'app/inicio.js',
  'versao.js',
];

// Faixas gravadas, baixadas aos poucos por app/baixar.js
const AUDIO = 'passo-prato-audio';

// O iPhone pede o áudio em pedaços: do que está guardado, devolve só o pedaço pedido
async function pedaco(pedido, salvo) {
  const faixa = /bytes=(\d+)-(\d*)/.exec(pedido.headers.get('range') || '');
  if (!faixa) return salvo;
  const tudo = await salvo.blob();
  const ini = Number(faixa[1]);
  const fim = faixa[2] ? Math.min(Number(faixa[2]), tudo.size - 1) : tudo.size - 1;
  return new Response(tudo.slice(ini, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': `bytes ${ini}-${fim}/${tudo.size}`,
      'Content-Length': String(fim - ini + 1),
    },
  });
}

// Quem já usou o 3D continua com ele sem internet depois de atualizar
async function guardarDados() {
  const novo = await caches.open(DADOS);
  for (const nome of await caches.keys()) {
    const antigo = await caches.open(nome);
    for (const pedido of await antigo.keys()) {
      if (!ehDado(pedido.url) || (await novo.match(pedido))) continue;
      // falhou? baixa de novo quando o 3D for aberto
      await novo.add(new Request(pedido.url, { cache: 'reload' })).catch(() => {});
    }
  }
}

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(CACHE)
      // 'reload' pula o cache do navegador: a cópia nova vem toda da mesma publicação
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(guardarDados)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys.filter(k => ![CACHE, CAMERA, AUDIO, DADOS].includes(k)).map(k => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== 'GET' ||
    url.origin !== location.origin ||
    url.pathname.startsWith('/api/')
  )
    return;
  // Os arquivos do treinador são grandes e a versão está no nome da pasta: baixa uma vez só.
  if (url.pathname.includes('/camera/vendor-')) {
    e.respondWith(
      caches.open(CAMERA).then(async c => {
        const salvo = await c.match(e.request);
        if (salvo) return salvo;
        const res = await fetch(e.request);
        if (res.ok) e.waitUntil(c.put(e.request, res.clone()));
        return res;
      }),
    );
    return;
  }
  // Faixa gravada: a do aparelho primeiro; quem guarda é o app/baixar.js
  if (/\/(passos|faixas)\/.*\.mp3$/.test(url.pathname)) {
    e.respondWith(
      caches.open(AUDIO).then(async c => {
        const salvo = await c.match(e.request.url);
        return salvo ? pedaco(e.request, salvo) : fetch(e.request);
      }),
    );
    return;
  }
  e.respondWith(responder(e));
});

// Endereços da lista acima, como o navegador os pede
const GUARDADOS = new Set(FILES.map(f => new URL(f, self.location.href).href));
const INICIO = new URL('./', self.location.href).href;

async function responder(e) {
  const url = new URL(e.request.url);
  url.hash = url.search = '';
  if (url.href.endsWith('/index.html')) url.pathname = url.pathname.slice(0, -10);
  // Arquivo do app: sai do aparelho na hora. Só a versão nova do sw.js o troca.
  if (GUARDADOS.has(url.href) || url.href === INICIO) {
    const c = await caches.open(CACHE);
    const salvo = await c.match(url.href);
    if (salvo) return pedaco(e.request, salvo);
    // o aparelho apagou a cópia: baixa e guarda de novo
    const res = await fetch(e.request);
    if (res.ok && res.status !== 206) e.waitUntil(c.put(url.href, res.clone()));
    return res;
  }
  // Malhas do boneco 3D: grandes, baixam só no primeiro uso
  if (ehDado(url.pathname)) {
    const c = await caches.open(DADOS);
    const salvo = await c.match(e.request);
    if (salvo) return salvo;
    const res = await fetch(e.request, { cache: 'reload' });
    if (res.ok) e.waitUntil(c.put(e.request, res.clone()));
    return res;
  }
  // O resto: rede primeiro, cópia guardada se falhar
  try {
    const res = await fetch(e.request);
    // 206 é um pedaço do áudio: não dá para guardar
    if (res.ok && res.status !== 206) {
      const copia = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
    }
    return res;
  } catch {
    const salvo = await caches.match(e.request, { ignoreSearch: true });
    return salvo || (await caches.match(INICIO));
  }
}
