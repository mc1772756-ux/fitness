// Mantém o app abrindo sem internet: busca a versão nova na rede e usa a cópia guardada se falhar.
const CACHE = 'passo-prato-v13';
// O treinador pela câmera tem arquivos grandes, na pasta com a versão: ficam num cache à parte, que
// não some quando o CACHE muda.
const CAMERA = 'passo-prato-camera-0.10.21';
const FILES = [
  './',
  'estilo.css',
  'fontes/archivo-latin.woff2',
  'fontes/archivo-latin-ext.woff2',
  'lembretes.js',
  'voz.js',
  'repetir.js',
  'receitas.js',
  'tabela/dados.js',
  'tabela/tela.js',
  'despensa.js',
  'proteina.js',
  'codigo/leitor.js',
  'regioes.js',
  'fotos.js',
  'backup.js',
  'viagem.js',
  'aviso.js',
  'avisos.mp3',
  'jogo.js',
  'guarda-roupa.js',
  'boasvindas.js',
  'sono.js',
  'pratos/base.js',
  'pratos/graos.js',
  'pratos/proteinas.js',
  'pratos/vegetais.js',
  'pratos/outros.js',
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
  'banda.js',
  'musica-extra.js',
  'banda.mp3',
  'musicas/pernas.js',
  'musicas/bracos.js',
  'musicas/core.js',
  'corpo.js',
  'musculos.js',
  'porque.js',
  'historia.js',
  'objetivos/corrida.js',
  'objetivos/forca.js',
  'objetivos/posparto.js',
  'objetivos/lesao.js',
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
  'design/telas.js',
  'design/fim.js',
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
  'relatorio/dados.js',
  'relatorio/graficos.js',
  'relatorio/pdf.js',
  'relatorio/blocos.js',
  'relatorio/relatorio.js',
  'relatorio/app.js',
  'estilo.css',
  'app/aparencia.js',
  'app/base.js',
  'app/figuras.js',
  'app/novos/registro.js',
  'app/novos/pernas.js',
  'app/novos/bracos.js',
  'app/novos/tronco.js',
  'app/sons.js',
  'app/dados.js',
  'app/saude.js',
  'app/plano.js',
  'app/playlist.js',
  'app/carga.js',
  'app/serie.js',
  'app/volume.js',
  'app/rock.js',
  'app/treino.js',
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
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(keys.filter(k => k !== CACHE && k !== CAMERA).map(k => caches.delete(k))),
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
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
        }
        return res;
      })
      .catch(
        async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('./'),
      ),
  );
});
