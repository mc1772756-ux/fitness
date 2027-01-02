// O app abre pela cópia do aparelho, sem esperar a rede, e funciona sem internet. O nome do cache
// muda a cada publicação (tools/versao-sw.mjs): a versão nova baixa em segundo plano.
const CACHE = 'passo-prato';
// O treinador pela câmera tem arquivos grandes, na pasta com a versão: ficam num cache à parte, que
// não some quando o CACHE muda.
const CAMERA = 'passo-prato-camera-0.10.21';
// Malhas do boneco 3D: num cache à parte, que só muda quando elas mudam
const DADOS = 'passo-prato-3d';
// Vozes e instrumentos: guardados à parte, com a soma do arquivo no endereço (SOMAS, em somas.js).
// Só baixam de novo quando mudam. Quem os adianta é o app/baixar.js.
const SONS_CACHE = 'passo-prato-sons';
// A IA opcional da lupa: quem baixa e apaga é o entende/guardar.js
const ENTENDE = 'passo-prato-entende';
const SONS = [
  'banda.mp3',
  'banda-eletronica.mp3',
  'banda-pop.mp3',
  'vozes/voz-treino.json',
  'vozes/voz-treino.mp3',
  'vozes/voz-fim.json',
  'vozes/voz-fim.mp3',
  'vozes/voz-conversa.json',
  'vozes/voz-conversa.mp3',
  'vozes/voz-nomes.json',
  'vozes/voz-nomes.mp3',
];
// Soma de cada arquivo, feita por tools/versao-sw.mjs
importScripts('somas.js');
const ehDado = url => url.includes('/boneco3d/dados/');
const FILES = [
  './',
  'estilo.css',
  'estilo/agua-e-formularios.css',
  'estilo/agenda.css',
  'estilo/avisos.css',
  'estilo/telas-pequenas.css',
  'estilo/comida.css',
  'fontes/archivo-latin.woff2',
  'fontes/archivo-latin-ext.woff2',
  'aparelho/lembretes.js',
  'frases/avisos.js',
  'avisos/plano.js',
  'avisos/dados.js',
  'avisos/envio.js',
  'avisos/tela.js',
  'voz/voz.js',
  'voz/conversa.js',
  'cardapio/prato.js',
  'voz/falas.js',
  'chegada/nomes.js',
  'voz/intro.js',
  'voz/frase-fim.js',
  'voz/roteiro.js',
  'voz/microfone.js',
  'voz/comecar.js',
  'cardapio/repetir.js',
  'cardapio/favoritos.js',
  'cardapio/marmita.js',
  'cardapio/safra.js',
  'cardapio/troca.js',
  'cardapio/porcoes.js',
  'cardapio/variar.js',
  'cardapio/compra.js',
  'cardapio/compra-tela.js',
  'cardapio/receitas.js',
  'cardapio/receitas-mais.js',
  'remedios/lista.js',
  'remedios/regras.js',
  'remedios/tela.js',
  'cardapio/regioes-mais.js',
  'tabela/dados.js',
  'tabela/extras.js',
  'tabela/almoco.js',
  'tabela/ibge.js',
  'tabela/alergia-taco.js',
  'tabela/tela.js',
  'meuprato/dados.js',
  'meuprato/tela.js',
  'meuprato/meuprato.css',
  'foto/casar.js',
  'foto/correcoes.js',
  'foto/unidades.js',
  'foto/leitura.js',
  'foto/nomes.js',
  'foto/trocar.js',
  'fala/interpretar.js',
  'fala/tela.js',
  'fora/dados.js',
  'fora/tela.js',
  'fora/comi.js',
  'cardapio/despensa.js',
  'cardapio/tematicas.js',
  'cardapio/equipamentos.js',
  'cardapio/receitas-air.js',
  'cardapio/receitas-cafe.js',
  'cardapio/receitas-almoco.js',
  'cardapio/receitas-lanche.js',
  'cardapio/receitas-jantar.js',
  'cardapio/tematicas-receitas.js',
  'cardapio/proteina.js',
  'cardapio/suplementos.js',
  'cardapio/falta.js',
  'cardapio/caseira.js',
  'cardapio/segurar.js',
  'cardapio/refeicao-rapida.js',
  'codigo/leitor.js',
  'compartilhar/codigo.js',
  'compartilhar/recebidos.js',
  'compartilhar/qr.js',
  'compartilhar/base.js',
  'compartilhar/enviar.js',
  'compartilhar/montar.js',
  'compartilhar/receber.js',
  'compartilhar/tela.js',
  'compartilhar/catalogo.js',
  'cardapio/regioes.js',
  'aparelho/fotos.js',
  'aparelho/backup.js',
  'plano/energia.js',
  'app/energia.js',
  'plano/rotina.js',
  'app/rotina.js',
  'app/acordar.js',
  'plano/viagem.js',
  'voz/aviso.js',
  'app/serie-tempo.js',
  'jogo/jogo.js',
  'jogo/guarda-roupa.js',
  'chegada/baixar-passos.js',
  'chegada/baixar-tela.js',
  'design/baixar-tela.css',
  'design/relogio.css',
  'design/pesquisa-lista.css',
  'entrada/entrada.css',
  'entrada/perfis.js',
  'entrada/rotina.js',
  'entrada/regras.js',
  'entrada/palco.js',
  'entrada/movimentos.js',
  'entrada/escolha.js',
  'entrada/passos.js',
  'entrada/gosto.js',
  'entrada/tela.js',
  'entrada/dia.js',
  'perfis/perfis.css',
  'perfis/regras.js',
  'perfis/tela.js',
  'corpo-foto/corpo-foto.css',
  'corpo-foto/contas.js',
  'corpo-foto/guardado.js',
  'corpo-foto/silhueta.js',
  'corpo-foto/camera.js',
  'corpo-foto/recorte.js',
  'corpo-foto/rede.js',
  'corpo-foto/motor.js',
  'corpo-foto/fita.js',
  'corpo-foto/tela.js',
  'corpo-foto/perfil.js',
  'chegada/tutorial.js',
  'chegada/ajuda.js',
  'sono/sono.js',
  'sono/sono-planos.js',
  'sono/sono-deitar.js',
  'sono/sono-meu.js',
  'sono/sono-toque.js',
  'sono/sono-graficos.js',
  'sono/sono-analise.js',
  'sono/sono-sons.js',
  'pratos/base.js',
  'pratos/graos.js',
  'pratos/proteinas.js',
  'pratos/vegetais.js',
  'pratos/outros.js',
  'pratos/estados.js',
  'pratos/mesa.js',
  'pratos/cozido.js',
  'pratos/montagem.js',
  'pratos/cozinha.js',
  'pratos/abrir.js',
  'pratos/utensilios.js',
  'pratos/cenas.js',
  'pratos/passos.js',
  'pratos/regionais.js',
  'plano/duracao.js',
  'evolucao/dados.js',
  'evolucao/linha.js',
  'evolucao/linha.css',
  'design/padrao.css',
  'design/unico.css',
  'design/curto.css',
  'cardapio/agua.js',
  'cardapio/alergia.js',
  'cardapio/bebidas.js',
  'cardapio/bebidas-tela.js',
  'cardapio/desconto.js',
  'cardapio/bebida-menu.js',
  'design/duvida.js',
  'design/relogio.js',
  'app/atalhos.js',
  'design/dieta-curta.js',
  'design/agua.js',
  'design/lista-curta.js',
  'design/sono-grupos.js',
  'design/perfil-passos.js',
  'design/passos.css',
  'faixas/lista.js',
  'banda/faixas.js',
  'banda/estudio.js',
  'banda/banda.js',
  'banda/generos.js',
  'banda/anos80.js',
  'banda/anos80-classicos.js',
  'banda/anos80-mais.js',
  'banda/musica-extra.js',
  'musicas/pernas.js',
  'musicas/bracos.js',
  'musicas/core.js',
  'musicas/eletronica.js',
  'musicas/pop.js',
  'musicas/mais.js',
  'musicas/anos80.js',
  'plano/corpo.js',
  'plano/musculos.js',
  'plano/recuperacao.js',
  'plano/porque.js',
  'app/referencias.js',
  'jogo/historia.js',
  'plano/foco.js',
  'plano/inteligente.js',
  'objetivos/corrida.js',
  'objetivos/forca.js',
  'objetivos/posparto.js',
  'objetivos/lesao.js',
  'objetivos/barriga.js',
  'objetivos/dez.js',
  'objetivos/flexao.js',
  'objetivos/postura.js',
  'objetivos/escada.js',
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
  'design/sono-suave.css',
  'design/telas.js',
  'design/uso-regras.js',
  'design/uso.js',
  'design/icones.js',
  'design/vazio.js',
  'design/topo.js',
  'design/cartaz.css',
  'design/dieta-cartaz.js',
  'design/abas-cartaz.css',
  'design/treino-cartaz.css',
  'design/treino-cartaz.js',
  'design/foto-prato.css',
  'design/fim.js',
  'design/recolhe.js',
  'design/recolhe-abas.js',
  'design/compacto.css',
  'design/perfil-vazio.js',
  'design/busca.css',
  'design/cozinha.css',
  'design/refeicao.css',
  'design/busca.js',
  'design/comum.js',
  'inicio/painel.css',
  'inicio/painel.js',
  'inicio/proximo.js',
  'inicio/semana.css',
  'inicio/semana.js',
  'inicio/semana-regras.js',
  'padroes/padroes.css',
  'padroes/contas.js',
  'padroes/ideias.js',
  'padroes/series.js',
  'padroes/graficos.js',
  'padroes/tela.js',
  'memoria/memoria.css',
  'cerebro/cerebro.css',
  'frases/cerebro.js',
  'cerebro/regras.js',
  'cerebro/estado.js',
  'cerebro/conselhos.js',
  'cerebro/replano.js',
  'cerebro/tela.js',
  'frase-livre/separar.js',
  'frase-livre/sono.js',
  'frase-livre/sinais.js',
  'frase-livre/fatos.js',
  'frase-livre/cartao.js',
  'futuro/simular.js',
  'futuro/respostas.js',
  'futuro/conta.js',
  'futuro/tela.js',
  'futuro/futuro.css',
  'memoria/datas.js',
  'memoria/comparar.js',
  'memoria/nao.js',
  'memoria/validade.js',
  'memoria/dia.js',
  'memoria/especiais.js',
  'memoria/assunto.js',
  'memoria/posso.js',
  'memoria/jeitos.js',
  'memoria/dialogo.js',
  'memoria/imprevistos.js',
  'memoria/imprevisto-tela.js',
  'memoria/contos.js',
  'memoria/carta.js',
  'memoria/avisos.js',
  'memoria/antes.js',
  'memoria/volta-pergunta.js',
  'memoria/frases.js',
  'frases/rodizio.js',
  'frases/treino.js',
  'frases/comida.js',
  'frases/recomeco.js',
  'frases/retro.js',
  'frases/recado.js',
  'frases/perguntas.js',
  'frases/inicio.js',
  'frases/perfil.js',
  'memoria/habitos.js',
  'memoria/motivos.js',
  'memoria/dados.js',
  'memoria/recado.js',
  'memoria/perguntas.js',
  'memoria/respostas.js',
  'memoria/aprendeu.js',
  'memoria/carta-tela.js',
  'memoria/tela.js',
  'entende/escolher.js',
  'entende/guardar.js',
  'entende/tela.js',
  'entende/motor.js',
  'entende/palavras.js',
  'memoria/conhece.js',
  'memoria/conhece-tela.js',
  'recomeco/recomeco.css',
  'recomeco/regras.js',
  'recomeco/tela.js',
  'cardapio/passo.css',
  'cardapio/passo.js',
  'cardapio/metas.js',
  'cardapio/trocar-prato.js',
  'cardapio/trocar-prato.css',
  'cardapio/passo-tela.js',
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
  'boneco3d/natural.js',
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
  'nucleo/erros.js',
  'nucleo/guardado.js',
  'app/base.js',
  'app/figuras/exercicios.js',
  'app/figuras/poses.js',
  'app/figuras/aparelhos.js',
  'app/figuras/ritmo.js',
  'app/figuras/desenho.js',
  'app/figuras/animar.js',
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
  'app/som-base.js',
  'app/bateria.js',
  'app/baixo.js',
  'app/guitarra.js',
  'app/teclados.js',
  'app/sons.js',
  'app/preferencias.js',
  'design/engrenagem.js',
  'design/em-dia.js',
  'retro/dados.js',
  'retro/imagem.js',
  'retro/tela.js',
  'retro/deslize.js',
  'retro/retro.css',
  'app/dados.js',
  'app/saude.js',
  'app/plano/semana.js',
  'app/plano/sessao.js',
  'app/plano/trocas.js',
  'app/plano/evoluir.js',
  'app/plano/cores.js',
  'app/plano/ciclo.js',
  'app/plano/descanso.js',
  'app/plano/contas.js',
  'app/exercicio/dia.js',
  'app/exercicio/botoes.js',
  'app/exercicio/semana.js',
  'app/exercicio/acoes.js',
  'app/exercicio/lista.js',
  'app/exercicio/hoje.js',
  'app/playlist.js',
  'design/pesquisa-lista.js',
  'app/gosto.js',
  'app/humor.js',
  'app/exercicio/recuperando.js',
  'app/carga.js',
  'app/serie.js',
  'app/carga-inicial.js',
  'app/anilhas.js',
  'app/volume.js',
  'app/rock.js',
  'app/musicas.js',
  'app/roteiros.js',
  'app/gravadas.js',
  'app/baixar-aviso.js',
  'app/baixar-grupos.js',
  'app/baixar.js',
  'app/baixados.js',
  'passos/lista.json',
  'app/treino.js',
  'app/pausa-ativa.js',
  'app/guiado/fim.js',
  'app/guiado/musica.js',
  'app/guiado/alongar.js',
  'app/guiado/sessao.js',
  'app/guiado/passo.js',
  'app/guiado/cronometro.js',
  'app/guiado/trocar.js',
  'app/guiado/equipamento.js',
  'app/guiado/flow.js',
  'app/guiado/retomar.js',
  'livros/acervo.js',
  'livros/guardar.js',
  'livros/tocador.js',
  'livros/tela.js',
  'livros/livros.css',
  'app/caminhada.js',
  'app/resumo.js',
  'app/pausa.js',
  'app/dupla.js',
  'app/resposta.js',
  'app/ajuste.js',
  'app/editar.js',
  'app/motivo.js',
  'cardapio/botoes.js',
  'app/dieta/tela.js',
  'app/dieta/alimentos.js',
  'app/dieta/pratos.js',
  'app/dieta/escolha.js',
  'app/dieta/referencia.js',
  'app/dieta/dia.js',
  'app/dieta/menu.js',
  'app/dieta/semana.js',
  'app/dieta/compras.js',
  'app/dieta/acoes.js',
  'app/foto-tela.js',
  'app/foto.js',
  'app/instalar.js',
  'app/perfil/campos.js',
  'app/perfil/formulario.js',
  'app/perfil/medidas.js',
  'app/agenda.js',
  'app/diario.js',
  'app/teste.js',
  'app/inicio.js',
  'aparelho/versao.js',
];

// Faixas gravadas, baixadas aos poucos por app/baixar.js
const AUDIO = 'passo-prato-audio';
// caches que não somem quando sai uma versão nova
// audiolivros que a pessoa baixou (quem guarda é o livros/guardar.js)
const LIVROS = 'passo-prato-livros';
// Textos dos próximos avisos, escritos pelo avisos/envio.js
const AVISOS = 'passo-prato-avisos';
const FIXOS = [CAMERA, AUDIO, DADOS, SONS_CACHE, LIVROS, ENTENDE, AVISOS];

// Uma faixa pedida duas vezes ao mesmo tempo baixa uma vez só (o iPhone pede em pedaços)
const baixandoFaixa = new Map();
function baixarFaixa(url) {
  if (!baixandoFaixa.has(url)) {
    const pedido = (async () => {
      const res = await fetch(new Request(url, { cache: 'no-cache' }));
      if (res.status === 200)
        await caches
          .open(AUDIO)
          .then(c => c.put(url, res.clone()))
          .catch(() => {}); // sem espaço: toca mesmo assim
      return res;
    })().finally(() => baixandoFaixa.delete(url));
    baixandoFaixa.set(url, pedido);
  }
  return baixandoFaixa.get(url).then(res => res.clone());
}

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

const endereco = f => new URL(f, self.location.href).href;
const enderecoSom = f => `${endereco(f)}?v=${SOMAS[f]}`;

// true se a cópia é idêntica ao arquivo desta publicação
async function igual(res, soma) {
  const conta = await crypto.subtle.digest('SHA-256', await res.arrayBuffer());
  const hex = [...new Uint8Array(conta)].map(b => b.toString(16).padStart(2, '0')).join('');
  return !!soma && hex.startsWith(soma);
}

// procura nas versões anteriores uma cópia que ainda serve
async function copiaAntiga(f, antigos) {
  for (const cache of antigos) {
    const salvo = await cache.match(endereco(f));
    if (salvo && (await igual(salvo.clone(), SOMAS[f]))) return salvo;
  }
  return null;
}

async function guardarApp(antigos) {
  const novo = await caches.open(CACHE);
  await Promise.all(
    FILES.map(async f => {
      const salvo = await copiaAntiga(f, antigos);
      if (salvo) return novo.put(endereco(f), salvo);
      // 'no-cache' confere com o servidor: a cópia nova vem toda da mesma publicação
      return novo.add(new Request(endereco(f), { cache: 'no-cache' }));
    }),
  );
}

// aproveita os sons que versões antigas guardavam junto com o app
async function guardarSons(antigos) {
  const sons = await caches.open(SONS_CACHE);
  for (const f of SONS) {
    if (await sons.match(enderecoSom(f))) continue;
    const salvo = await copiaAntiga(f, antigos);
    if (salvo) await sons.put(enderecoSom(f), salvo);
  }
}

// O leitor de código (ZXing, 0,5 MB) fica guardado na instalação, para abrir sem internet
const LEITOR = 'codigo/vendor-zxing-0.21.3/zxing.min.js';
async function guardarLeitor() {
  const c = await caches.open(CAMERA);
  const pedido = new Request(endereco(LEITOR));
  if (await c.match(pedido)) return;
  const res = await fetch(new Request(endereco(LEITOR), { cache: 'no-cache' }));
  if (res.ok) await c.put(pedido, res);
}

async function instalar() {
  const nomes = (await caches.keys()).filter(k => k !== CACHE && !FIXOS.includes(k));
  const antigos = await Promise.all(nomes.map(k => caches.open(k)));
  await guardarApp(antigos);
  await guardarSons(antigos).catch(() => {});
  await guardarLeitor().catch(() => {});
  await guardarDados();
  await self.skipWaiting();
}

// tira os sons que mudaram ou saíram da lista
async function limparSons() {
  const atuais = new Set(SONS.map(enderecoSom));
  const sons = await caches.open(SONS_CACHE);
  for (const pedido of await sons.keys()) if (!atuais.has(pedido.url)) await sons.delete(pedido);
}

// um som pedido duas vezes ao mesmo tempo baixa uma vez só
const baixando = new Map();
function baixarSom(url) {
  if (!baixando.has(url)) {
    const pedido = (async () => {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.status === 200)
        await caches
          .open(SONS_CACHE)
          .then(c => c.put(url, res.clone()))
          .catch(() => {}); // sem espaço: toca mesmo assim
      return res;
    })().finally(() => baixando.delete(url));
    baixando.set(url, pedido);
  }
  return baixando.get(url).then(res => res.clone());
}

async function som(pedido, f) {
  const url = enderecoSom(f);
  const salvo = await (await caches.open(SONS_CACHE)).match(url);
  const res = salvo || (await baixarSom(url));
  return res.ok ? pedaco(pedido, res) : res;
}

// O aviso chega vazio: o texto é o que o app deixou preparado para este horário.
async function avisoDeAgora() {
  const res = await (await caches.open(AVISOS)).match('avisos.json');
  const lista = res ? await res.json() : [];
  const agora = Date.now();
  const a = lista.filter(x => x.quando <= agora + 600000 && x.quando > agora - 2700000).pop();
  // o navegador exige mostrar algo; isto só acontece se o app mudou sem internet
  const texto = a ? a.texto : 'Tudo em dia por aqui.';
  await self.registration.showNotification(a ? a.titulo : 'Passo e Prato', {
    body: texto,
    tag: a ? a.tipo : 'nada',
    silent: !a,
    icon: 'icon-192.png',
    data: a ? a.abrir : 'inicio',
  });
}
self.addEventListener('push', e => e.waitUntil(avisoDeAgora()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./#' + (e.notification.data || 'inicio'), self.location.href).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(abertas => {
      const app = abertas[0];
      if (!app) return self.clients.openWindow(url);
      return app.navigate(url).then(c => (c || app).focus());
    }),
  );
});

self.addEventListener('install', e => e.waitUntil(instalar()));

self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(keys.filter(k => k !== CACHE && !FIXOS.includes(k)).map(k => caches.delete(k))),
      )
      .then(limparSons)
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== 'GET' ||
    url.origin !== location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/livro/')
  )
    return;
  // Câmera e leitor de código: grandes e com a versão no nome da pasta, baixam uma vez só.
  if (/\/(camera|codigo)\/vendor-|\/corpo-foto\/modelo-/.test(url.pathname)) {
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
  // IA da lupa: só do aparelho se a pessoa baixou; sem isso, vem da rede e não é guardada aqui
  if (/\/entende\/(vendor|modelo)-/.test(url.pathname)) {
    e.respondWith(
      caches
        .open(ENTENDE)
        .then(c => c.match(e.request.url))
        .then(salvo => salvo || fetch(e.request)),
    );
    return;
  }
  // Faixa gravada: a do aparelho primeiro; quem guarda é o app/baixar.js
  if (/\/(passos|faixas)\/.*\.mp3$/.test(url.pathname)) {
    e.respondWith(
      caches.open(AUDIO).then(async c => {
        const salvo = await c.match(e.request.url);
        if (salvo) return pedaco(e.request, salvo);
        // tocou sem estar guardada (sem Wi-Fi): baixa inteira, guarda e toca dela
        const res = await baixarFaixa(e.request.url);
        return res.ok ? pedaco(e.request, res) : res;
      }),
    );
    return;
  }
  const f = SONS.find(x => endereco(x) === url.origin + url.pathname);
  if (f) {
    e.respondWith(som(e.request, f));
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
