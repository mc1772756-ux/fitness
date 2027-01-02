// Formas de dados que passam de um módulo para outro. As dos registros ficam em dominio.d.ts.

type Docs = Record<string, Registro>;
/** Diz se um exercício serve para a pessoa. */
type Serve = (id: string) => boolean;
/** Um valor por dia: [dia do mês, valor]. */
type Ponto = [number, number];

/** Uma série na conta de duração: por lado? E o descanso, em segundos. */
interface SeriePrevista {
  lado: boolean;
  descanso: number;
}

/** Correção da meta de calorias pelo peso (perfil.ajuste). */
interface AjusteMeta {
  obj: string;
  date: string;
  kcal: number;
  fase?: string;
}

/** Horário ocupado da semana (perfil.compromissos). */
interface Compromisso {
  de: string;
  ate: string;
  dias: number[];
  /** minutos de deslocamento */
  ida?: string | number;
  n: string;
  /** aula com o personal: não há outro treino perto */
  aula?: boolean;
}

/** Refeição fixa ou impossível (perfil.refrotina): 0 café, 1 almoço, 2 lanche, 3 jantar. */
interface RefeicaoFixa {
  i: number;
  /** fixa ou nao (não consegue fazer) */
  tipo?: string;
  dias: number[];
  /** o que come */
  o?: string;
  /** leve, medio ou grande */
  porte?: string;
  kcal?: string | number;
  p?: string | number;
}

/** Treino curto, de Viagem.montar(). */
interface OpcoesCurto {
  sets: number;
  rest: number;
  aquecer: number;
  alongar: number;
  semPeso: boolean;
}

/** Treino curto: true = até 3 exercícios, com 2 séries. */
type Curto = OpcoesCurto | boolean | undefined;

/** O que o relatório do mês recebe do app. */
interface PedidoRelatorio {
  docs: Docs;
  hoje: string;
  ficha: string[];
  nome: (id: string) => string;
  meta: number;
  semNumeros: boolean;
}

/** O mês resumido, de RelDados.mes(). */
interface MesResumido {
  dias: number;
  peso: Ponto[];
  cintura: Ponto[];
  glicemia: Ponto[];
  maxima: Ponto[];
  minima: Ponto[];
  sono: Ponto[];
  /** noites que a pessoa dormiu bem, mais ou menos e mal */
  noites: number[];
  mediaSono: number | null;
  prot: Ponto[];
  mediaProt: number | null;
  forca: number;
  caminhadas: number;
  minutos: number;
  dores: number;
  semanas: number[];
  cargas: { id: string; ini: Registro; fim: Registro }[];
}

interface OpcoesTexto {
  tam?: number;
  forte?: boolean;
  ancora?: 'fim' | 'meio';
}
interface OpcoesLinha {
  fraca?: boolean;
  tracejada?: boolean;
}
/** Desenha o relatório: na tela (SVG) ou no PDF. */
interface Caneta {
  texto: (x: number, y: number, s: string, o: OpcoesTexto) => void;
  linha: (x1: number, y1: number, x2: number, y2: number, o?: OpcoesLinha) => void;
  barra: (x: number, y: number, l: number, a: number) => void;
}
interface SerieGrafico {
  pontos: Ponto[];
  tracejada?: boolean;
}
interface BlocoRelatorio {
  titulo: string;
  linhas: string[];
  alto?: number;
  desenho?: (p: Caneta, larg: number) => void;
}

/** Foto de progresso, guardada só no aparelho. */
interface FotoProgresso {
  id: string;
  data: string;
  pose: string;
  img: string;
}

/** Um ponto da linha do tempo. */
interface EventoLinha {
  tipo: string;
  date: string;
  titulo?: string;
  nota?: string;
  nome?: string;
  kg?: number;
  lista?: FotoProgresso[];
}
interface PedidoLinha {
  docs: Docs;
  hoje: string;
  nomes: (id: string) => string;
  semPeso?: boolean;
  fotos?: FotoProgresso[];
}

/** Um remédio de REMEDIOS (remedios/lista.ts) e o que se sabe do horário dele. */
interface InfoRemedio {
  nome: string;
  nomes: string[];
  /** fonte */
  f: string | null;
  /** jejum, antes, com, depois */
  q?: string;
  /** minutos de espera antes de comer */
  w?: number;
  g?: string;
  /** minutos longe de qualquer outro */
  so?: number;
  /** horas [antes, depois] longe de cada grupo */
  longe?: Record<string, number[]>;
  /** aviso por tomar junto com outro */
  com2?: Record<string, string>;
  /** o que evitar na refeição, como ferro */
  sem?: string;
  risco?: number;
  [extra: string]: any;
}
/** Remédio cadastrado: nome, hora e o que a pessoa leu na receita. */
interface RemedioDaPessoa {
  n: string;
  h: string;
  r?: string;
}
interface RemedioNaConta {
  n: string;
  h: string;
  /** hora em minutos */
  t: number;
  info: InfoRemedio | null;
  q: string;
  w: number;
}
interface RefeicaoDoDia {
  i: number;
  nome: string;
  h: string;
}
interface EvitarNaRefeicao {
  comidas: string[];
  nome: RegExp;
}

/** Um trecho do cronômetro: o que fazer e por quantos segundos. */
type Trecho = [string, number];
/** Um teste no fim da sessão, como o tempo pendurado na barra. */
interface TesteObjetivo {
  id: string;
  rotulo: string;
  /** unidade */
  un: string;
  min: number;
  max: number;
}
interface TesteFeito {
  id: string;
  rotulo: string;
  un: string;
  v: number;
  data: string;
}
interface SessaoObjetivo {
  titulo: string;
  itens: string[];
  /** semanas depois do parto para abrir a fase */
  semanas?: number;
  blocos?: Trecho[];
  testes?: TesteObjetivo[];
}
/** Onde a pessoa está num programa (docs.objetivo.planos). */
interface EstadoPrograma {
  /** treinos já feitos */
  passo: number;
  /** dia do último */
  ult?: string;
  regiao?: string;
  /** data do parto */
  parto?: string;
  cicatrizado?: boolean;
  /** parou por um sinal de alerta */
  pausa?: boolean;
  /** condições para as quais há liberação de profissional */
  liberado?: string[];
  /** dia em que respondeu se a dor piorou */
  viu?: string;
  testes?: TesteFeito[];
}
/** O registro 'objetivo' do diário. */
interface DocObjetivo extends Registro {
  ativo: string | null;
  planos: Record<string, EstadoPrograma>;
  testes?: Record<string, TesteFeito[]>;
  alerta?: boolean;
}
/** Programa de 12 semanas: um item de ObjPlanos (objetivos/). */
interface PlanoObjetivo {
  id: string;
  nome: string;
  resumo: string;
  /** dias de descanso entre um treino e outro */
  folga: number;
  idadeMin: number;
  sessoes: SessaoObjetivo[];
  sessoesDe?: (regiao?: string) => SessaoObjetivo[];
  regioes?: string[][];
  /** limitações do Perfil que pedem liberação antes */
  cuidaCom: string[];
  /** pergunta sobre sintomas, antes de começar */
  antes?: string;
  sinais: string[];
  dicas: string[];
  fontes: string[][];
  /** pede a liberação de um profissional */
  libera?: boolean;
  parto?: boolean;
  /** pergunta se a dor piorou desde o último treino */
  piora?: boolean;
  impacto?: boolean;
  perdaDePeso?: boolean;
}
/** O que a tela dos programas recebe do app. */
interface PedidoObjetivos {
  docs: Docs;
  hoje: string;
  save: typeof save;
  ready: typeof ready;
  p: Perfil;
  /** conferência de pressão antes do treino */
  antes: (f: () => void) => void;
}
/** O que um programa ativo pede do resto do app (plano/foco.ts). */
interface Programa {
  areas?: string[];
  obj?: string;
  ritmo?: string;
  dica?: string;
}
/** Monta as opções de um campo do Perfil. */
type Chips = (nome: string, tipo: string, opcoes: string[][]) => string;
interface PedidoFoco {
  docs: Docs;
  hoje: string;
  plano: (id: string) => PlanoObjetivo | undefined;
  dias: number[];
  reavaliar: string | null;
}
interface PedidoAjuste {
  docs: Docs;
  hoje: string;
  ajuste: AjusteMeta | null;
  obj: string;
  /** multiplicador da meta sobre o gasto */
  f: number;
  meta: number;
  /** menor meta permitida */
  piso: number;
}
interface PedidoHorario {
  compromissos: Compromisso[] | null;
  wd: number;
  duracao: number;
  pref: string;
  acorda: string;
  dorme: string;
  /** café, almoço, lanche e jantar */
  refeicoes?: (string | undefined)[];
}
interface PedidoViagem {
  nivel: number;
  /** pressão alta, coração ou 70 anos ou mais */
  cuidado: boolean;
  pode: Serve;
  dose: (id: string) => Dose;
  EX: Record<string, Exercicio>;
}

/** Nota de riff: tempo, semitons sobre o tom, duração e 1 se abafada (musicas/FORMATO.md). */
type Nota = number[];
interface Batida {
  bu: number[];
  cx: number[];
  chimbal: number;
}
/** A música de um exercício. Formato em musicas/FORMATO.md. */
interface Musica {
  nome?: string;
  frase?: string;
  genero?: string;
  /** arranjo dentro do gênero (banda/generos.ts e banda/anos80.ts) */
  arranjo?: number;
  timbre?: string;
  /** nota MIDI da tônica */
  tom: number;
  a: Nota[][];
  b: Nota[][];
  refrao: number[];
  solo: Nota[][];
  bateria: { a: Batida; refrao: Batida };
  calma?: number[];
}
/** Gravação de instrumentos aberta, com o atraso do mp3. */
interface Amostra {
  buf: AudioBuffer;
  desvio: number;
}
interface OpcoesNota {
  v?: number;
  dur?: number;
  /** velocidade da amostra */
  taxa?: number;
  pan?: number;
  corte?: number;
  molhado?: AudioNode | null;
  vibrato?: boolean;
  som?: Amostra | null;
}
/** Como tocar um compasso numa faixa gravada. */
interface PedidoFaixa {
  n: number;
  bpm: number;
  camadas: number;
  calmo?: boolean;
  final?: boolean;
  semBateria?: boolean;
}
interface PedidoCompasso extends Omit<PedidoFaixa, 'camadas'> {
  id: string;
  dia: string;
  versao?: number;
  ordem?: number;
  /** 1 = baixo e bateria, 2 = com guitarra, 3 = banda completa */
  camadas?: number;
  /** compasso antes de voltar ao movimento */
  ultimo?: boolean;
  parte?: string;
  leve?: boolean;
}
/** Faixa gravada (faixas/lista.js). */
interface FaixaGravada {
  arq: string;
  v?: string;
  bpm: number;
  compassos: number;
  ganho: number;
}
/** O que a banda entrega aos arranjos de cada gênero (banda/generos.ts). */
interface PartesCompasso {
  c: BaseAudioContext;
  saida: AudioNode;
  m: Musica;
  n: number;
  /** duração de um tempo, em segundos */
  b: number;
  leve: boolean;
  camadas: number;
  final: boolean;
  sala: AudioNode;
  bat: (tempo: number, peca: string | number, v: number, pan?: number) => void;
  baixo: (tempo: number, nota: number, dur: number, v?: number) => void;
  soar: (quando: number, nome: string, opcoes: OpcoesNota) => void;
  afinar: (prefixo: string, bases: number[], m: number) => [string, number];
  quando: (tempo: number) => number;
}
/** O momento de uma música de rock anos 80 (banda/anos80.ts). */
interface Momento80 {
  tom: number;
  raiz: number;
  base: number;
  fase: number;
  riff: Nota[];
  refrao: boolean;
  enche: boolean;
  comGuitarra: boolean;
}
/** As ferramentas de um compasso de rock anos 80. */
interface Pecas80 {
  acorde(tempo: number, nota: number, dur: number, abafado?: number, v?: number): void;
  limpa(tempo: number, midi: number, dur: number, v: number, pan?: number): void;
  solo(tempo: number, midi: number, dur: number, v: number, pan: number): void;
  estouro(tempo: number, v: number): void;
  teclado(tempo: number, o: NotaSintetizada): void;
}
/** Um estilo do rock anos 80 (banda/anos80-classicos.ts e anos80-mais.ts). */
interface Estilo80 {
  /** quem faz a melodia */
  voz: 'guitarra' | 'gemeas' | 'teclado' | 'limpa';
  maior?: boolean;
  abreNoRefrao?: boolean;
  semPrato?: boolean;
  tocar(p: PartesCompasso, f: Pecas80, s: Momento80): void;
  virada?(p: PartesCompasso, f: Pecas80): void;
}
/** Uma nota do sintetizador (banda/estudio.ts). */
interface NotaSintetizada {
  midi: number;
  dur: number;
  v: number;
  ataque?: number;
  corte?: number;
  pan?: number;
}
/** O momento da música: acorde do compasso e parte da forma. */
interface Momento {
  raiz: number;
  notas: number[];
  refrao: boolean;
  enche: boolean;
  queda: boolean;
}

/** Uma roupa ou acessório: id, parte do corpo, nome, treinos para liberar e cor. */
type Roupa = [string, string, string, number, string];
/** Ponto na tela, em pixels do desenho. */
type Ponto2D = number[];
type Ponto3D = number[];
/** Põe um pedaço de SVG na profundidade d. */
type PorDesenho = (d: number, svg: string) => void;
interface PedidoJogo {
  docs: Docs;
  hoje: string;
  save: typeof save;
  ready: typeof ready;
}
/** O que o modo jogo pede ao guarda-roupa. */
interface PedidoGuarda {
  ligado: boolean;
  /** treinos que contam */
  lista: Registro[];
  /** parte do corpo e o item escolhido */
  veste?: Record<string, string>;
  vestir: (parte: string, id: string) => void;
}

/** Ponto do corpo dado pelo detector, de 0 a 1. */
interface PontoCorpo {
  x: number;
  y: number;
  visibility?: number;
}
/** Ponto de um lado do corpo, já na proporção da imagem; v = o quanto está visível. */
interface Junta {
  x: number;
  y: number;
  v: number;
}
/** Regra de postura da câmera. */
interface AvisoPostura {
  tipo: string;
  lim: number;
  dica?: string;
  med?: string;
}
/** Como a câmera conta um exercício. */
interface RegraCamera {
  confere: string;
  avisos: AvisoPostura[];
  /** conta segundos, não repetições */
  tempo?: boolean;
  med?: string;
  de?: number;
  ate?: number;
  curto?: string;
  /** junta que fica na altura do ombro */
  deitado?: string;
  inclinado?: number;
  perna?: string;
  frente?: boolean;
  maoAcima?: boolean;
  cotoveloAcima?: boolean;
  joelhos?: number[];
  fora?: string;
}
/** O resultado de um quadro da câmera. */
interface QuadroCamera {
  n: number;
  seg: number;
  ok: boolean;
  aviso: string;
  fim: boolean;
}
interface DetectorCorpo {
  detectForVideo: (video: HTMLVideoElement, t: number) => { landmarks?: PontoCorpo[][] };
}
interface OpcoesCamera {
  id: string;
  nome: string;
  meta?: number;
  mudo?: boolean;
  bip?: () => void;
  aoConcluir?: (() => void) | null;
  aoFechar?: () => void;
}
/** A câmera aberta agora. */
interface SessaoCamera {
  aoFechar?: () => void;
  frente: boolean;
  /** quando cada frase foi falada */
  falado: Record<string, number>;
  ultimoN: number;
  completo: boolean;
  stream?: MediaStream | null;
  pedido?: number;
  quadro?: number;
  tempo?: number;
  fimEm?: number;
  avisoEm?: number;
  trava?: WakeLockSentinel;
  parar?: () => void;
}

/** O perfil e os registros, como o backup lê e grava. */
interface DadosBackup {
  prof: Perfil | null;
  docs: Docs;
}
interface BackupLido extends DadosBackup {
  local: Record<string, string>;
  fotos: FotoProgresso[];
  /** itens com defeito */
  ignorados: number;
  criado: string;
}
/** Valores padrão do perfil e os ids que existem, para conferir um backup. */
interface ContextoBackup {
  def?: Record<string, unknown>;
  ex?: string[];
  mk?: string[];
}
/** O que o app oferece à tela de backup. */
interface ApiBackup {
  dados: () => DadosBackup;
  ctx: ContextoBackup;
  pronto: () => boolean;
  toast: (texto: string) => void;
  /** devolve o texto do erro, ou vazio */
  importar: (prof: DadosBackup['prof'], docs: Docs) => string | undefined;
  conta: () => boolean;
}

/** Um item de refeição do diário: valores de uma porção e quantas porções. */
interface ItemRefeicao {
  /** nome */
  n: string;
  kcal: number;
  /** proteína, em gramas */
  p: number;
  /** quantas porções */
  q?: number;
  /** copos de água, quando é bebida */
  agua?: number;
  /** ingredientes daquele dia, quando é "meu prato" (para a regra de alergia) */
  ing?: string[];
}
/** Ingrediente de "meu prato": totais para os gramas dados; g = 0 é fora da tabela. */
interface IngredienteMeu {
  n: string;
  g: number;
  kcal: number;
  p: number;
}
/** Prato cadastrado pela pessoa (meuprato/dados.ts). */
interface MeuPrato {
  id: string;
  n: string;
  ing: IngredienteMeu[];
  porcoes: number;
}
/** Alimento da TACO (tabela/dados.js): nome, kcal e proteína em 100 g, e as medidas em gramas. */
type AlimentoTaco = [string, number, number, [string, number][]];
/** Produto lido pelo código de barras, por 100 g. */
interface ProdutoLido {
  nome: string;
  kcal: number | null;
  prot: number | null;
  porcao: number;
  /** "contém", "pode conter" e ingredientes, para o aviso de alergia */
  alergenos?: string;
}
/** O que o app usa da resposta do Open Food Facts. */
interface ProdutoDaBase {
  product_name?: string;
  product_name_pt?: string;
  brands?: string;
  serving_quantity?: string | number;
  nutriments?: Record<string, string | number | undefined>;
  allergens_tags?: string[];
  traces_tags?: string[];
  ingredients_text_pt?: string;
}
/** Lugar de comer fora: cada prato tem nome, gramas por ingrediente e marcas. */
type PratoFora = [string, Record<string, number>, string];
interface LugarFora {
  id: string;
  nome: string;
  dica: string;
  pratos: PratoFora[];
}
interface OpcaoFora {
  nome: string;
  kcal: number;
  p: number;
}
/** Gramas da IA e gramas salvos pela pessoa. */
type ParGramas = number[];
interface CorrecaoGramas {
  chave: string;
  ia: number;
  gramas: number;
}
/** Resposta da IA para uma foto ou texto de refeição, ainda sem conferir. */
interface RespostaIA {
  /** false: a foto não tem comida */
  comida?: boolean;
  dica?: string;
  itens?: {
    nome?: string;
    gramas?: number;
    kcal?: number;
    proteina?: number;
    unidades?: number;
  }[];
}
/** Item da foto na tela, com o que a IA disse. */
interface ItemDaFoto {
  n: string;
  gr: number;
  kcal: number;
  p: number;
  q: number;
  ia: number;
  chave: string;
  costume: boolean;
  /** quantas unidades em q = 1 */
  un?: number;
}
/** Alimento contado: [nome, kcal, proteína] por 100 g e o peso de uma unidade. */
interface AlimentoUnidade {
  alimento: [string, number, number, ...unknown[]] | AlimentoTaco;
  peso: number;
}
/** Reconhecimento de voz do navegador. */
interface EventoFala {
  /** primeiro resultado novo */
  resultIndex: number;
  results: ({ transcript: string }[] & { isFinal: boolean })[];
  error: string;
}
interface Reconhecedor {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: EventoFala) => void) | null;
  onerror: ((e: EventoFala) => void) | null;
  onend: (() => void) | null;
  onaudiostart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
/** Respostas das boas-vindas. */
type RespostasBv = Record<string, FormDataEntryValue | FormDataEntryValue[]>;
interface PedidoBv {
  loaded: boolean;
  prof: Perfil | null;
  docs: Docs;
  salvar: (respostas: RespostasBv) => void;
}

/** Onde fica cada articulação num instante, de articular() (app/figuras/desenho.ts). */
interface ArtDesenho {
  e: Exercicio;
  p: Pose;
  /** quadril, ombro e cabeça */
  H: Ponto2D;
  S: Ponto2D;
  hd: Ponto2D;
  /** o instante pedido, em ms (respiração e passada no 3D) */
  tempo?: number;
  /** pernas e braços: [joelho, pé] e [cotovelo, mão] */
  l1: Ponto2D[];
  l2: Ponto2D[];
  a1: Ponto2D[];
  a2: Ponto2D[];
  /** quanto cotovelo, mão, joelho e pé se afastam para o lado */
  A: number[];
  lz2: number;
  az2: number;
}
/** Câmera do boneco 2D; tela() leva um ponto 3D para [x, y, profundidade]. */
interface CameraDesenho {
  tela: (p: Ponto3D) => Ponto3D;
  co: number;
  se: number;
}
/** Parte do corpo desenhada como tubo, de Forma.tubo(). */
interface TuboDesenho {
  contorno: (cap?: number) => string;
  ponto: (u: number, ang: number, enc?: number) => Ponto3D;
  mancha: (pts: number[][], enc?: number) => string;
  faixa: (sinal: number, de: number, ate: number) => string;
  vista: (ang: number) => number;
  escuro: number;
  prof: number;
}
/** Medidas de uma parte do corpo: linhas [altura, frente, costas, lado]. */
type PerfilTubo = number[][];
interface PernaDesenho {
  l: Ponto2D[];
  z: number;
  /** ângulo do pé */
  pe: number;
  abreJ: number;
  abreP: number;
}
interface BracoDesenho {
  a: Ponto2D[];
  /** 1 = braço de perto, -1 = o de trás */
  s: number;
  abreC: number;
  abreM: number;
  /** desenha o peso na mão */
  peso?: ((q: Ponto3D, z: number) => void) | 0 | false;
}
/** Tudo o que Corpo.montar() precisa para desenhar o boneco. */
interface PedidoCorpo extends CameraDesenho {
  /** sem os enfeites do jogo */
  limpo: boolean;
  por: PorDesenho;
  /** corpo de homem */
  mas: boolean;
  /** letras dos músculos em destaque */
  hl: string;
  H: Ponto2D;
  S: Ponto2D;
  hd: Ponto2D;
  T: number;
  ang: number;
  pernas: PernaDesenho[];
  bracos: BracoDesenho[];
}
interface PedidoCabeca {
  por: PorDesenho;
  tela: CameraDesenho['tela'];
  cab: (sobe: number, frente: number, z?: number) => Ponto3D;
  olha: number;
  co: number;
  d: number;
  mas: boolean;
}

/** Osso do boneco 3D em repouso: do ponto a ao ponto b. */
interface Osso3D {
  n: string;
  pai: string;
  a: number[];
  b: number[];
}
type Matriz3 = number[][];
interface Esqueleto3D {
  ossos: Osso3D[];
  por: Record<string, Osso3D>;
  filhos: Record<string, string[]>;
  /** rotação e começo de cada osso, já calculados */
  r: Record<string, Matriz3>;
  h: Record<string, number[]>;
  /** ossos girados de propósito */
  fixo: Record<string, boolean>;
  /** deslocamento do corpo todo */
  mudou: number[];
  comeco: () => void;
  dir: (nome: string, fim?: string) => number[];
  inicio: (nome: string) => number[];
  resolver: (nome: string) => void;
  esquecer: (nome: string) => void;
  girar: (nome: string, rotacao: Matriz3) => void;
  tombar: (ang: number, menos: RegExp) => void;
  alcancar: (
    cima: string,
    baixo: string,
    fim: string,
    alvo: number[],
    dobra: number[],
    sinal: number,
  ) => void;
  onde: (nome: string) => number[];
  matrizes: (saida: Float32Array) => Float32Array;
}
/** Vértices da pele: posição, ossos que os levam, peso de cada osso e peça de roupa. */
interface MalhaPele {
  pos: Float32Array;
  osso: Uint8Array;
  peso: Uint8Array;
  peca: Uint8Array;
}
/** A pele e os vértices de cada parte que podem encostar no cenário. */
interface PeleContato {
  d: MalhaPele;
  g: Record<string, number[]>;
  /** vértices do corpo sem os braços, para o peso não atravessar (calculado no primeiro uso) */
  semBracos?: number[];
}
/** Uma passada do boneco 3D: [fase, graus] de cada junta. */
interface Passada {
  quadril: number[][];
  joelho: number[][];
  pe: number[][];
  /** [meio, balanço] em graus */
  braco: number[];
  cotovelo: number[];
  giro: number;
}
/** Banco ou degrau visto de lado. */
interface Apoio3D {
  de: number;
  ate: number;
  topo: number;
}
interface Pegada3D {
  centro: number[];
  eixo: number[];
  /** mão presa num ponto do cenário */
  presa: boolean;
}
/** Pontos do corpo onde os enfeites do jogo se prendem. */
interface EnfeitesCorpo {
  olho: number;
  altura: number;
  peito: number;
  testa: number;
  topo: number;
  pulso: number[][][];
  meia: number[][][];
  cabeca: number;
  torax: number;
}
type CorRgb = (cor: string) => number[];
/** Enquadramento do desenho: [x, y, largura, altura]. */
type Caixa = number[];

/** Uma parte do passo no treino guiado: o preparo ou um lado da série. */
interface FaseSerie {
  preparo?: string;
  seg: number;
  lado?: number;
  ultima?: boolean;
}
interface PedidoFases {
  sec: number;
  lados: number;
  preparar: boolean;
  falta?: number;
  lado?: number;
}
interface AvisosRelogio {
  aoEntrar: (f: FaseSerie) => void;
  aoMostrar: (f: FaseSerie, seg: number, resta: number, andando: boolean) => void;
  aoFim: (f: FaseSerie) => void;
}
/** Caixa que cabe o movimento inteiro, e o tamanho do colchonete. */
interface Enquadre {
  caixa: Caixa;
  colchao: number[];
}

/** A resposta de "Como foi?" (app/resposta.ts). */
interface RespostaTreino {
  fb: string;
  /** exercícios que doeram ou que pesaram */
  ids?: string[];
  /** o que faltou: folego ou forca */
  falta?: string;
}
/** Um exercício do treino editado à mão. */
interface ItemManual {
  id: string;
  sets: number;
  reps: number;
  sec: number;
}
/** Treinos A e B editados à mão. */
type TreinoManual = Record<string, ItemManual[]>;
/** Uma série anotada: peso, repetições e quantas ainda sobravam. */
interface SerieFeita {
  kg: number;
  reps: number;
  rir?: number;
}
/** O que foi feito no treino em andamento, por exercício (app/serie.ts). */
interface SessaoSeries {
  series: Record<string, number>;
  rir: Record<string, number>;
  peso: Record<string, SerieFeita>;
  /* carga da próxima série, de quem ainda não tinha histórico */
  prox: Record<string, { kg: number; txt: string }>;
}
/* Linha "Comece com..." ou "Hoje: ..." antes da série (app/serie.ts) */
interface DicaCarga {
  kg: number;
  linha: string;
  estimada?: boolean;
}
/** Caminhada com cronômetro (app/caminhada.ts). */
interface CaminhadaEmCurso {
  /** audiolivro que toca nesta caminhada */
  livro?: string;
  dt: string;
  min: number;
  /** segundos já andados antes da última pausa */
  feito: number;
  /** quando voltou a andar; 0 = em pausa */
  desde: number;
  relogio?: number;
  passo: number;
  roteiro: [number, string][];
  retomarMusica?: (() => void) | null;
}
/** Uma música na lista de tocar, feita pela banda (app/musicas.ts). */
interface FaixaDaLista {
  chave: string;
  id: string;
  versao: number;
  nome?: string;
  calmo: boolean;
}
interface OpcoesPlaylist {
  /** batidas por minuto fixas */
  passo?: number;
  /** bateria macia */
  leve?: boolean;
  /** duração total */
  segundos?: number;
  /** compasso em que a primeira música continua */
  n?: number;
}
interface PlaylistTocando extends OpcoesPlaylist {
  lista: FaixaDaLista[];
  i: number;
  fim?: number;
}
/** O que está tocando agora; só as faixas da banda têm id. */
type MusicaAgora = { chave: string; nome?: string; id?: string };
/** Música gravada em arquivo (passos/lista.json). */
interface FaixaPasso {
  arq: string;
  nome: string;
  segundos: number;
  v?: string;
}
/** Playlist gravada em andamento (app/gravadas.ts). */
interface GravadaTocando {
  tipo: string;
  segundos: number;
  /** toca a versão feita pela banda */
  reserva: () => void;
  lista: FaixaPasso[];
  i: number;
  antes: number;
  falhas: number;
  cruzando?: boolean;
}
/** Música do treino guiado (app/rock.ts). */
interface PedidoRock {
  calmo?: boolean;
  /** ordem no treino */
  ordem?: number;
  dia?: string;
  /** segundos do descanso */
  resta?: number;
  /** compassos já tocados de cada exercício */
  voltas?: Record<string, number>;
  /** 1 = baixo e bateria, 2 = com guitarra, 3 = banda completa */
  camadas?: number;
  final?: () => boolean;
  /** baquetas antes de começar */
  contar?: boolean;
}
interface RockTocando {
  g: GainNode;
  cp: DynamicsCompressorNode;
  /** o relógio que agenda os compassos */
  iv: number | null;
  id: string;
  calmo?: boolean;
  contar?: boolean;
}
/** Ajuste do sono aos poucos (perfil.planoSono): horários de deitar e acordar. */
interface PlanoDeSono {
  ini: string;
  de: [string, string];
  para: [string, string];
}
/** Uma noite anotada: docs['sono-AAAA-MM-DD']. */
interface NoiteAnotada {
  type: string;
  date?: string;
  at?: number;
  /** bem, medio ou mal */
  como?: string;
  /** horas dormidas */
  h?: number;
  deitou?: string;
  levantou?: string;
  fatores?: string[];
  /** vezes que acordou à noite: 0, 1, 2 (2 ou 3) ou 4 (4 ou mais) */
  acordou?: number;
  /** 1 = a pessoa pediu o treino normal */
  normal?: number;
}
/** O que a aba Sono recebe do app. */
interface PedidoSono {
  docs: Docs;
  hoje: string;
  prof: Perfil;
  save: (id: string, valor: Registro | null) => void;
  ready: () => boolean;
  temPerfil: boolean;
  perfil: (campos: Partial<Perfil>) => void;
}
/** Um item da foto do prato, na lista para corrigir. */
interface ItemDoPrato extends Partial<ItemDaFoto> {
  /** o nome que a IA deu, só na foto */
  lido?: string;
  /** a pessoa trocou o alimento */
  trocado?: boolean;
  ing?: string[];
  n: string;
  /** medida caseira */
  por?: string;
  kcal: number;
  p: number;
  /** quantas porções */
  q: number;
}
/** A análise do prato em andamento (app/foto.ts). */
interface AnalisePrato {
  /** item com a troca de nome aberta, e o que foi digitado nela */
  trocando?: number;
  tq?: string;
  txt: string;
  /** 0 café, 1 almoço, 2 lanche, 3 jantar */
  meal: number;
  blob?: Blob;
  /** endereço da foto na tela */
  url?: string;
  items?: ItemDoPrato[] | null;
  /** o que a IA disse, antes das correções */
  orig?: { n: string; gr?: number }[];
  dica?: string;
  /** false: montado à mão, sem IA */
  est?: boolean;
  /** a busca de alimentos está aberta */
  add?: boolean;
  fq?: string;
  busy?: boolean;
  err?: string;
  /** mostra o botão de anotar à mão */
  noteBtn?: boolean;
  ac?: AbortController;
  /** quer doar a foto */
  doa?: boolean;
}
/** A análise com a lista já montada. */
type PratoMontado = AnalisePrato & { items: ItemDoPrato[] };
/** Quem analisa o prato: o servidor do app ou o Claude. */
interface Analisador {
  /** 1 = o servidor do app */
  web?: number;
  limits?: () => Promise<{ images?: boolean } | null>;
  json: (pedido: string, o: PedidoAnalise, s: AnalisePrato) => Promise<RespostaIA>;
}
interface PedidoAnalise {
  signal: AbortSignal;
  images?: Blob[];
}
/** Um prato do cardápio com a nota para a pessoa, de opts() (app/dieta/escolha.ts). */
interface PratoPontuado {
  x: Prato;
  /** ingredientes */
  f: string[];
  /** preço: 1 barato, 2 médio, 3 caro */
  pr: number;
  /** 1 bem comum, 2 conhecido, 3 menos comum */
  co: number;
  /** pontos tirados por repetir o que já veio no dia */
  rep?: number;
  sc: number;
  /** o que falta comprar para fazer */
  falta?: string[];
  /** refeição fixa da pessoa: o app não troca nem aumenta */
  fixa?: RefeicaoFixa;
  /** marmita já cozida: porção de cada pote */
  marmita?: number;
  /** ingredientes trocados hoje: [o que acabou, o que entrou] */
  troca?: [string, string][];
}
/** Um prato cozido de uma vez para alguns dias. */
interface TrocaDoDia {
  n: string;
  pares: [string, string][];
}
interface TrocasGuardadas {
  dia: string;
  r: Record<string, TrocaDoDia>;
}

interface MarmitaGuardada {
  n: string;
  de: string;
  dias: number;
  /** porção de cada pote */
  f: number;
  /** ingredientes trocados no preparo: [o que acabou, o que entrou] */
  troca?: [string, string][];
}
/** Um dia do cardápio: café, almoço, lanche e jantar; null sem sugestão. */
type DiaCardapio = (PratoPontuado | null)[];
/** Alimento e quantas porções. */
type Porcao = [string, number];
type TabelaAlimentos = Record<string, Alimento>;
type Cardapio = [string, Prato[], ...any[]][];
/** Uma receita para fazer com o que há em casa. */
interface ReceitaDaDespensa {
  x: Prato;
  i: number;
  /** o ingrediente que falta */
  falta?: string;
}
/** Uma refeição que a pessoa costuma registrar. */
interface RefeicaoFrequente {
  vezes: number;
  name: string;
  items: ItemRefeicao[];
  at?: number;
}
/** O que "Repetir refeição" recebe do app. */
interface PedidoRepetir {
  docs: Docs;
  /** sem mostrar números */
  hide: boolean;
  esc: (t: unknown) => string;
  R: (v: number) => string;
  sum: (itens: ItemRefeicao[]) => { kcal: number; p: number };
  ready: () => boolean;
  addMeal: (nome: string, itens: ItemRefeicao[]) => void;
}
/** Um dia da semana calculado: tamanho da porção e reforços. */
/** um prato na lista de troca, já na porção */
interface OpcaoPerto {
  o: PratoPontuado;
  f: number;
  kcal: number;
  p: number;
  cabe: boolean;
  longe: number;
  falta: string[];
  semProteina: boolean;
  semEnergia: boolean;
}
/** calorias e proteína que uma refeição pede */
interface MetaRefeicao {
  kcal: number;
  p: number;
}
interface PlanoDoDia {
  /** porção de cada refeição */
  f: number[];
  extras: PratoPontuado[];
}
interface RegrasBebida {
  dieta: string[];
  evitar: string;
  gosto: Record<string, number>;
  dm: boolean;
  /** alimentos que o remédio tira desta refeição */
  vetados: string[];
  /** perfil, para as alergias */
  perfil?: Perfil;
}
interface PedidoDesconto {
  /** o prato de cada refeição de hoje */
  pratos: (PratoPontuado | null)[];
  f: number | number[];
  bebidas: { kcal: number; at: number }[];
  /** refeições do cardápio já anotadas */
  feitas: { i: number; at: number }[];
  /** quanto ainda cabe na meta antes de precisar descontar */
  sobra: number;
}
interface SemanaCardapio {
  dias: DiaCardapio[];
  planos: PlanoDoDia[];
  /** custo em reais */
  total: number;
  /** orçamento; 0 = sem */
  orc: number;
}
/** Gramas prontos de cada ingrediente. */
type Gramas = Record<string, number>;
/** Ingrediente, gramas de agora e de antes. */
type LinhaCompra = [string, number?, number?];
interface MudancasCompra {
  novos: LinhaCompra[];
  mais: LinhaCompra[];
  menos: LinhaCompra[];
  nao: LinhaCompra[];
}
/** Os pratos de um dia, pelo nome. */
interface DiaEscolhido {
  dia: string;
  nomes: string[];
}
/** A compra da semana guardada no aparelho (cardapio/compra.ts). Os dias são a chave. */
interface CompraGuardada {
  /** o que acabou antes da hora, em gramas prontos */
  acabou?: Gramas;
  v: number;
  de: string;
  ate: string;
  itens: Gramas;
  /** o que entra "a gosto" */
  fora: string[];
  custo: number;
  dias: Record<string, string[]>;
  extras: Record<string, string[]>;
  /** porção de cada refeição; lista antiga: uma só por dia */
  porcoes: Record<string, number | number[]>;
  previsto: Record<string, Gramas>;
  gasto: Record<string, Gramas>;
  refeito?: Record<string, Gramas>;
  /** a lista não muda mais */
  firme?: boolean;
  hoje?: DiaEscolhido | null;
  /** a compra anterior */
  antes?: Gramas | null;
  prox?: CompraGuardada | null;
  /** o que dura e sobrou da anterior */
  sobra?: Gramas;
  sig?: number;
  copiada?: boolean;
  mudou?: MudancasCompra;
}
/** Ingrediente das receitas: nome, kcal, proteína, medida, gramas, custo da porção e popularidade. */
type AlimentoNovo = [string, number, number, string, number, number, number];
/** Sorteio fixo pelo nome: o mesmo prato sai sempre igual. */
type Sorteio = () => number;
/** Desenho em SVG de um ingrediente. */
type PecaPrato = (r: Sorteio) => string;
/** Uma cena do preparo: panela, tábua, forno... */
type CenaPreparo = (s: ReceitaEmPassos, r: Sorteio) => string;
/** Como a receita está naquele passo (pratos/passos.ts). */
interface ReceitaEmPassos {
  /** ingredientes à vista na vasilha */
  dentro: string[];
  /** o que entrou na massa e some nela */
  massa: string[];
  oleo?: boolean;
  /** molho com colorau ou tomate */
  vermelho?: boolean;
  /** cheiro-verde */
  cheiro?: boolean;
  escala: number;
  /** carnes ainda cruas */
  cru: Set<string>;
  /** p = picado, a = amassado */
  estado: Record<string, string>;
  /** foram para dentro do bolinho */
  absorvidos: string[];
  /** ingrediente principal do bolinho */
  bolo?: string;
  cena?: string;
  /** o que ficou na panela enquanto a carne é desfiada */
  guardado?: string[] | null;
  /** batido, mexido ou pronto */
  ovo?: string;
  molhou?: boolean;
  montou?: boolean;
  panela?: boolean;
  desfiado?: boolean;
  fatiou?: boolean;
}
interface PassoDesenhado {
  texto: string;
  svg: string;
  /** ingredientes que aparecem */
  mostra: string[];
}
interface UtensiliosPreparo {
  /** fundo = cor de dentro; aceso = com a chama embaixo */
  panela: (fundo: string, aceso?: boolean) => string;
  frigideira: (fundo: string, aceso?: boolean) => string;
  grelha: () => string;
  tigela: (fundo?: string) => string;
  colher: () => string;
  garfo: () => string;
  fouet: () => string;
  tabua: () => string;
  faca: () => string;
  liquidificador: (fundo: string) => string;
  helice: () => string;
  forno: () => string;
  airfryer: () => string;
  peneira: () => string;
  vapor: () => string;
  cesto: () => string;
  tampa: (pressao?: boolean) => string;
  jarra: (liquido?: string) => string;
  /** potinhos do que o texto cita; de = primeiro canto livre */
  temperos: (texto: string, r: Sorteio, de?: number) => string;
}

/** Pose lida campo a campo, para misturar duas poses. */
type PoseSolta = Record<string, number | (number | string)[]>;
/** Ferramentas de aparelhos() (app/figuras/aparelhos.ts), no desenho e no 3D. */
interface FerramentasAparelho extends FerramentasDesenho {
  tela: CameraDesenho['tela'];
  se: number;
  por: PorDesenho;
  l1: Ponto2D[];
  maos: Ponto3D[];
  /** ponto entre a e b; u vai de 0 a 1 */
  m3: (a: Ponto3D, b: Ponto3D, u: number) => Ponto3D;
  PR: string;
}
/** Bolas que formam o contorno: [centro, raio]. */
type BolaDesenho = [Ponto3D, number?];
/** Desenho que o dedo está girando. */
interface GiroDoDedo {
  el: Element;
  x: number;
  y: number;
  g: number;
  mexeu: boolean;
}

/** Triângulos dos aparelhos em 3D e como somar mais. */
interface Cenario3D {
  pos: number[];
  nor: number[];
  cor: number[];
  tubo: (a: Ponto3D, b: Ponto3D, raio: number, k: number, lados?: number) => void;
  placa: (pts: Ponto3D[], esp: number, k: number) => void;
}
/** Corpo 3D já na placa de vídeo. */
interface CorpoCarregado {
  vao: WebGLVertexArrayObject;
  n: number;
  olhos: number[][];
  cores: WebGLTexture;
  relevo: WebGLTexture;
  esqueleto: Esqueleto3D;
  enfeites: EnfeitesCorpo;
  contato: PeleContato;
}
type NomeSolto = 'pos' | 'nor' | 'uv';
interface SoltosCarregados {
  vao: WebGLVertexArrayObject;
  bufs: Record<NomeSolto, WebGLBuffer>;
}
/** O que o 3D precisa para achar o enquadramento de um exercício. */
interface PedidoJusta {
  sexo: string;
  id: string;
  giro: number;
  caixa: Caixa;
}
/** Um quadro do boneco 3D. */
interface PedidoQuadro extends PedidoJusta {
  art: ArtDesenho;
  w: number;
  h: number;
  colchao?: number[];
  cores: Record<string, number[]>;
  musculos: string;
  usando: Record<string, Roupa>;
  rgb: CorRgb;
}
interface Visor3D {
  tela: HTMLCanvasElement;
  corpos: Record<string, CorpoCarregado>;
  soltar: () => void;
  carregar: (sexo: string) => Promise<void>;
  gl: WebGL2RenderingContext;
  programa(): WebGLProgram;
  textura(url: string, filtro: number): Promise<WebGLTexture>;
  posar(p: CorpoCarregado, o: Pick<PedidoQuadro, 'art' | 'id' | 'sexo'>): Pegada3D[];
  montar(chave: string, info: any, bin: ArrayBuffer, pasta: string): Promise<void>;
  atributo(
    nome: string,
    dados: Float32Array<ArrayBuffer> | null,
    n: number,
    tipo: number,
  ): WebGLBuffer;
  desenhar: (o: PedidoQuadro) => boolean;
  justa: (o: PedidoJusta, instantes: ArtDesenho[]) => Enquadre;
}

/** Cor em luminosidade e dois eixos, de oklab(). */
type CorLab = number[];
/** Minutos do dia em que cada cor começa; treino fica vazio sem treino hoje. */
interface HorasDoDia {
  treino: number | null;
  cafe: number;
  almoco: number;
  jantar: number;
  dorme: number;
}
interface OpcoesCarga {
  dor?: boolean;
  lento?: boolean;
  segurar?: boolean;
  agora?: number;
}
interface OpcoesEvoluir {
  lento?: boolean;
  hoje: string;
  /** quando a pessoa zerou cada exercício */
  zera?: Record<string, number>;
}
interface PedidoPlano12 {
  ini: string;
  hoje: string;
  treinos: Registro[];
  porSemana: number;
}

/** Convite do Android para instalar o site (beforeinstallprompt). */
interface ConviteInstalar extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: string }>;
}
/** O que escolhe a frase do fim do treino. */
interface FimDoTreino {
  /** dia do treino, AAAA-MM-DD */
  data: string;
  hora: number;
  anteriores: string[];
  recorde: boolean;
  dormiuMal: boolean;
  seguidos: boolean;
  curto: boolean;
}

/** Evento 'passo:voz': a voz começou (detail true) ou parou. */
interface EventoVoz extends Event {
  /** é o aviso falado, não o treinador */
  doAviso?: boolean;
}
/** O treino chama o aviso falado a cada passo. */
interface PedidoAviso {
  linha: Element;
  ctx: AudioContext | null;
  id?: string | null;
  /** _primeiro ou _ultima; sem ele, "A seguir" */
  comeco: string | null;
  pausado: () => boolean;
}
/** Um passo do treino guiado, como o treinador por voz precisa dele. */
interface PassoFalado {
  /** serie, leve, descanso, aquecer ou alongar */
  tipo: string;
  nome: string;
  serie?: number;
  series: number;
  reps: number;
  sec: number;
  lado: boolean;
}
/** Um exercício no anúncio de antes do treino. */
interface ItemAnunciado {
  id: string;
  nome: string;
  sets: number;
  reps: number;
  sec: number;
  lado: boolean;
}
interface PedidoAnuncio {
  el: Element;
  itens: ItemAnunciado[];
  somLigado: boolean;
  /** nome da pessoa, falado antes da lista */
  nome?: string;
  /** id do passo que abre o treino, falado depois da lista */
  primeiro: string;
  seguir: () => void;
}
/** Falas gravadas de um grupo: o som e onde fica cada trecho [início, duração]. */
interface GrupoFalas {
  tabela: Record<string, number[]>;
  som: AudioBuffer;
}
/** true: tocou até o fim; false: sem gravação; null: calada no meio. */
type Tocou = boolean | null;
/** O que a pessoa respondeu quando a conversa pergunta o prato ou o exercício. */
interface EscolhaFalada {
  achados?: string[];
  nomes?: string[];
  nenhum?: boolean;
  tudo?: boolean;
  alerta?: boolean;
}

/** Copos de água do dia; u guarda cada acréscimo, para desfazer o último. */
interface AguaDoDia {
  n: number;
  u: number[];
}

/** Bebida pronta: nome, % de água, kcal e proteína por 100 ml, tamanho comum em ml. */
type Bebida = [string, number, number, number, number];

/** Uma bebida num tamanho: o item da refeição e a água em copos. */
interface BebidaMedida {
  item: ItemRefeicao;
  agua: number;
}

/** o que o Início precisa saber para escolher o destaque (inicio/proximo.ts) */
interface EstadoInicio {
  semPerfil: boolean;
  perguntaSono: boolean;
  /** minutos desde a meia-noite */
  agora: number;
  /** horário "HH:MM" do treino que falta, ou null */
  treino: string | null;
  refeicoes: { hora: string; faz: boolean; anotada: boolean }[];
}
/* Primeira semana guiada (inicio/semana.ts). */
/** cartões: quando apareceram, em que dias foram abertos e a arrumação da semana */
interface EstadoUso {
  semana?: string;
  visto: Record<string, string>;
  dias: Record<string, string[]>;
  ordem: Record<string, string[]>;
  mais: Record<string, string[]>;
}

interface EstadoSemana {
  ini?: string;
  /** dia em que o passo atual foi mostrado */
  dia?: string;
  i?: number;
  feito?: boolean;
  fim?: boolean;
}
interface CtxSemana {
  hoje: string;
  jaUsava: boolean;
  temPerfil: boolean;
  datas: string[];
}

interface ProximoInicio {
  tipo: 'perfil' | 'sono' | 'treino' | 'refeicao' | 'fim';
  hora?: string;
  refeicao?: number;
}

/** Treino que chegou por QR ou link (compartilhar/codigo.ts). */
interface TreinoLido {
  nome: string;
  itens: ItemManual[];
  /** quantos exercícios vieram e não foram reconhecidos */
  ignorados: number;
}

/** Treino recebido e colocado na semana (compartilhar/recebidos.ts). */
interface TreinoRecebido {
  id: string;
  nome: string;
  itens: ItemManual[];
  /** dias da semana, 0 = domingo */
  dias: number[];
  ini: string;
  /** último dia; '' = sem fim */
  fim: string;
}

/** Sua evolução (padroes/series.ts): um valor por semana, do mais antigo ao atual. */
interface SeriesEvolucao {
  /** primeiro dia da primeira semana */
  inicio: string;
  peso: (number | null)[];
  exercicio: (number | null)[];
  dieta: (number | null)[];
  sono: (number | null)[];
  agua: (number | null)[];
  recuperacao: (number | null)[];
}

/** `a` de `n` no grupo observado e `b` de `m` no outro. */
interface Par {
  /** a diferença comparando só dias iguais da semana */
  semana?: number;
  id: number;
  a: number;
  n: number;
  b: number;
  m: number;
}

interface PedidoPares {
  de: string;
  ate: string;
  /** meta de proteína; 0 = não comparar */
  meta: number;
  /** hora de deitar do perfil */
  deitar: string;
  semDor?: boolean;
}

interface TesteDePadrao {
  id: string;
  padrao: number;
  ini: string;
  feitos: string[];
}

/** docs.padroes: o que a pessoa escolheu. */
interface MemoriaPadroes {
  off?: number;
  nunca?: string[];
  /** ideia → dia em que pode voltar */
  depois?: Record<string, string>;
  teste?: TesteDePadrao;
}

interface TravasPadroes {
  semIdeias: boolean;
  semProteina: boolean;
  hipo: boolean;
  semNum?: boolean;
}

interface PedidoPadroes {
  hoje: string;
  meta: number;
  deitar: string;
  travas: TravasPadroes;
  memoria: MemoriaPadroes;
}

interface TextoPadrao {
  nome: string;
  lados: [string, string];
  conta: string;
  ideia: string;
}

interface TesteNaTela extends TesteDePadrao {
  dia: number;
  fim: boolean;
  podeMarcar: boolean;
  ontem: string;
  antes: Par;
  agora: Par;
}

/** Catálogo de audiolivros (livros/acervo.js, gerado por tools/livros.py). */
interface Acervo {
  categorias: string[];
  /** id, título, autor, categoria, sotaque do Brasil, [arquivo, título, segundos, kB][] */
  livros: [string, string, string, number, number, [string, string, number, number][]][];
}

/** docs.memoria: o que o app lembra sobre recados e hábitos */
interface MemoriaApp {
  type?: 'memoria';
  off?: number;
  /** dispensados hoje: id → data */
  visto?: Record<string, string>;
  /** recusados: id → não voltar antes desta data */
  nao?: Record<string, string>;
  nunca?: string[];
  /** refeições que vêm primeiro em Repetir */
  primeiro?: string[];
  horaVista?: string;
  /** perguntas: id → dia em que apareceu sem resposta */
  perg?: Record<string, string>;
  /** "dia|id" das perguntas mostradas nos últimos 7 dias */
  pdias?: string[];
  /** vezes que recusou mudar o dia que mais falha */
  /** recusas por tipo de sugestão: datas */
  naos?: Partial<Record<TipoNao, string[]>>;
  /** tipo que a pessoa confirmou calar → quando */
  certo?: Partial<Record<TipoNao, string>>;
  /** ponto facultativo em que a pessoa disse que tem folga */
  folga?: Record<string, number>;
  /** gosto marcado → desde quando vale */
  desde?: Record<string, string>;
  /** gosto marcado → quando perguntei se ainda vale */
  pedi?: Record<string, string>;
  /** dias especiais desfeitos */
  sem?: Record<string, number>;
  /** aniversário, "MM-DD" */
  aniv?: string;
  /** exercícios que vão para o fim do treino */
  fim?: string[];
}
interface BotaoMemoria {
  r: string;
  a: 'treino' | 'fechar' | 'normal' | 'hora' | 'nao' | 'faz';
  v?: string;
  faz?: () => void;
}
interface Recado {
  id: string;
  t: string;
  q: string[];
  b: BotaoMemoria[];
  /** texto do botão que abre (padrão: Por quê?) */
  rot?: string;
  /** conta no limite de perguntas */
  pergunta?: boolean;
  incomodo?: boolean;
  proposta?: PropostaRecado;
}
interface MotivosHoje {
  forca: boolean;
  linhas: string[];
  ids: string[];
}
interface Entendido {
  trava?: 'crise' | 'mal' | 'remedio' | 'posso';
  comida?: string;
  ids: string[];
  /** o texto sem acento */
  t?: string;
}
interface RespostaLupa {
  t: string;
  linhas: string[];
  b: { r: string; faz: () => void | RespostaLupa; fica?: boolean }[];
  /** perguntas prontas para continuar */
  fichas?: string[];
  /** função do app que esta resposta atende */
  f?: string;
}

interface CfgEntende {
  pasta: string;
  motor: string;
  partes: string[];
  funcoes: string[];
  fatos: string[];
  certeza: number;
  certezaFato: number;
}

interface SugestaoEntende {
  f: string;
  fatos: string[];
}

/** o pouco que se usa do onnxruntime-web */
interface OrtLeve {
  env: { wasm: { wasmPaths: string; numThreads: number } };
  Tensor: new (tipo: 'int64', dados: BigInt64Array, forma: number[]) => unknown;
  InferenceSession: {
    create: (modelo: Uint8Array) => Promise<{
      run: (e: Record<string, unknown>) => Promise<Record<string, { data: Float32Array }>>;
    }>;
  };
}

interface Assunto {
  id: string;
  dia?: string;
  refeicao?: number;
  porque?: string[];
}
interface Continuacao {
  tipo: 'porque' | 'troca' | 'dia' | 'refeicao' | 'alvo';
  dia?: string;
  refeicao?: number;
  texto?: string;
}

type TipoEvento = 'festa' | 'semtempo' | 'viagem' | 'doente' | 'chuva' | 'semacademia';
interface Imprevisto {
  tipo: TipoEvento;
  palavra: string;
  de: string;
  ate: string;
  febre?: boolean;
}
interface PedidoDestino {
  de: string;
  hoje: string;
  fora: (d: string) => boolean;
  forca: (d: string) => boolean;
  livre: (d: string) => boolean;
}

interface Conto {
  a: 'incomodo' | 'data' | 'meta' | 'privado';
  parte?: string;
  txt: string;
  quando?: string;
}
interface ContoSalvo extends Conto {
  chave: string;
  date: string;
  ult?: string;
  fim?: number;
  igual?: number;
}

type IdParte =
  'base' | 'treino' | 'hora' | 'comida' | 'sono' | 'exercicios' | 'pratos' | 'respostas';
interface PedidoConhece {
  hoje: string;
  /** dias e hora do plano, e nomes dos pratos do cardápio: para conferir se acertou */
  dias: number[];
  hora: string;
  sugestoes: string[];
  docs: Record<string, Registro>;
  salvo: boolean;
  base: number;
  nDias: number;
  exercicios: number;
  pratos: number;
  respostas: number;
  fora: IdParte[];
}
interface ParteConhece {
  id: IdParte;
  f: number;
  pts: number;
  nome: string;
  como: string;
  aba: string;
  sei: string;
}
interface Conhecimento {
  /** pontos (até 30) de acerto nas últimas 4 semanas */
  acerto: number;
  total: number;
  partes: ParteConhece[];
  falta: ParteConhece[];
  velho: ParteConhece[];
}

type TipoNao = 'dia' | 'hora' | 'curto' | 'troca' | 'viagem' | 'replano';
interface PedidoTroca {
  semNumeros: boolean;
  emCasa: (k: string) => boolean;
  safra: (k: string) => boolean;
  nome: (k: string) => string;
  favorito: boolean;
}

interface PedidoCarta {
  docs: Record<string, Registro>;
  meta: number;
  nome: (id: string) => string;
}

/** Recomeço de ano (recomeco/): as metas de 7 dias. */
type IdMeta = 'mexer' | 'sono' | 'agua' | 'comida';

interface MetaRecomeco {
  nome: string;
  /** dias da semana que cumprem a meta */
  alvo: number;
  como: string;
}

/** docs.recomeco: a meta escolhida, ou o ano em que a pessoa não quis. */
interface MemoriaRecomeco {
  meta?: IdMeta;
  ini?: string;
  fora?: string;
  /** dias corrigidos à mão */
  ajustes?: Record<string, boolean>;
}

interface TravasRecomeco {
  semTreino: boolean;
  semAgua: boolean;
}

interface AndamentoRecomeco {
  id: IdMeta;
  dia: number;
  fim: boolean;
  datas: string[];
  marcas: boolean[];
  feitos: number;
}

/** Um jeito de mudar o prato recusado; `sem` é o ingrediente que sai. */
interface OpcaoPrato {
  rotulo: string;
  nome: string;
  sem?: string;
}

// ---- cérebro único ----
type MotivoReplano = 'atraso' | 'pulou' | 'dormimal' | 'cansado' | 'semtempo';
interface EstadoDia {
  hoje: string;
  agora: string;
  acorda: string;
  travado: boolean;
  doente: boolean;
  tipo: string;
  hora: string | null;
  curto: boolean;
  replanoCurto: boolean;
  replanejado: boolean;
  duracao: number;
  cortes: boolean;
  feito: boolean;
  semPergunta: boolean;
  refeicoes: { i: number; h: string; feita: boolean; pulada: boolean; faz: boolean }[];
  deitar: string;
  motivos: string[];
  compromisso: 'recomeco' | 'padroes' | 'passo' | 'sono' | null;
}
interface DecisaoDia {
  treino: { nivel: 'nada' | 'curto' | 'leve' | 'normal'; h?: string; feito: boolean; min: number };
  refeicoes: { i: number; h: string; estado: 'feita' | 'pulada' | 'atrasada' | 'vem' }[];
  deitar: string;
  motivos: string[];
  compromisso: EstadoDia['compromisso'];
  doente: boolean;
  replanejado: boolean;
}
interface PropostaRecado {
  para?: string;
  paraHoje?: boolean;
  cabeHoje?: boolean;
  h?: string;
  acorda?: string;
  duracao?: number;
}
interface Proposta {
  m: MotivoReplano;
  linhas: { o: string; de: string; para: string }[];
  hora?: string;
  curto?: number;
  passar?: string;
  refs?: Record<string, string>;
  pular?: number;
  aviso?: string;
}
interface Conselho {
  id: string;
  d: string;
  r?: 0 | 1;
  ok?: 0 | 1;
  h?: string;
  para?: string;
}
interface MemoriaConselhos {
  l?: Conselho[];
  volta?: Record<string, string>;
  menos?: Record<string, string>;
}

// ---- frase livre ----
type Fato = {
  tipo: 'comida' | 'agua' | 'sono' | 'cansaco' | 'treino' | 'dor' | 'pulou' | 'atraso' | 'evento';
  evento?: Imprevisto;
  item?: { alimento: AlimentoTaco; gramas: number };
  i?: number;
  n?: number;
  h?: number;
  como?: 'bem' | 'medio' | 'mal';
  parte?: string;
  ontem?: boolean;
};
interface Leitura {
  fatos: Fato[];
  sobrou: string[];
  trava?: string;
  antigo?: boolean;
}

// ---- testar o futuro ----
/** a mudança montada na tela "E se eu…" */
interface Mudanca {
  /** treinos por semana */
  vezes: number;
  /** minutos de caminhada a mais por dia */
  caminhar: number;
  /** bebidas por semana hoje e depois (id: quantas) */
  hoje: Record<string, number>;
  depois: Record<string, number>;
}
/** o que a frase da lupa pediu */
interface PedidoMudanca {
  vezes?: number;
  caminhar?: number;
  bebidas?: Record<string, 'metade' | 'nenhuma'>;
}
interface PrevisaoGuardada {
  dia: string;
  de: number;
  ate: number;
}
interface ModFuturoConta {
  SUCO_DOCE: RegExp;
  efeito: (kcal: number, dias: number) => number;
  peso: (
    menos: number,
    dias: number,
    atual: number,
    ritmo: number | null,
  ) => { de: number; ate: number; meio: number };
  forca: (
    cargas: { date: string; kg: number }[],
    hoje: string,
    dias: number,
    mais?: number,
  ) => { hoje: number; de: number; ate: number } | null;
}
interface PedidoFuturo {
  docs: Record<string, Registro>;
  hoje: string;
  dias: number[];
  semanas: 4 | 8 | 12;
  vezes?: number;
  lento: boolean;
  zera: Record<string, number>;
}
interface Estimativa {
  feitos: [number, number];
  sobem: [number, number];
  hoje: [number, number];
  plano: number[];
}
/** Passo da semana (cardapio/passo.ts). */
type IdPasso = 'fruta' | 'verdura' | 'feijao' | 'integral' | 'bebida' | 'lanche';
interface MetaPasso {
  nome: string;
  /** nome do segundo degrau */
  dois?: string;
  como: string;
}
/** docs.passo: o passo em andamento e o que já aconteceu. */
interface MemoriaPasso {
  type?: 'passo';
  id?: IdPasso;
  nivel?: number;
  /** dias da semana */
  meta?: number;
  ini?: string;
  ajustes?: Record<string, boolean>;
  como?: 'facil' | 'deu' | 'dificil';
  hist?: { id: IdPasso; nivel: number; meta: number; feitos: number }[];
  /** nível já firme de cada passo */
  firmes?: Partial<Record<IdPasso, number>>;
  reoferta?: IdPasso[];
  /** dia em que a pessoa pausou */
  pausado?: string;
  fora?: boolean;
  /** o perfil mudou e o passo saiu */
  guardado?: boolean;
}
interface OpcaoPasso {
  id: IdPasso;
  nivel: number;
  meta: number;
}
interface AndamentoPasso extends OpcaoPasso {
  dia: number;
  fim: boolean;
  /** semana acabada há mais de 14 dias */
  parado: boolean;
  datas: string[];
  marcas: boolean[];
  feitos: number;
}
interface ResultadoPasso {
  /** a semana tem registro suficiente */
  conta: boolean;
  meta: number;
  firme?: boolean;
  naoEncaixou?: boolean;
}

/** Medir pela foto (corpo-foto/). */
interface CfgCorpo {
  medidas: string[];
  sd: number[];
  media_dados: number[];
  desvio_dados: number[];
  base: {
    expoentes: number[][];
    media: number[];
    escala: number[];
    coef: number[][];
    fixo: number[];
  };
  limite_duvida: Record<string, number>;
}
interface SaidaCorpo {
  desvio: number[];
  log_duvida: number[];
}
interface LidaCorpo {
  cm: number;
  /** a foto não bastou: pedir a fita */
  fita: boolean;
}
interface CorpoGuardado {
  /** o que a pessoa aceitou treinar mais e o que recusou */
  sim: string[];
  nao: string[];
  data?: string;
  foto?: Record<string, LidaCorpo>;
  fita?: Record<string, number>;
  lados?: Record<string, [number, number]>;
  lados_aviso?: boolean;
}
interface PedidoRede {
  id: number;
  pares: Float32Array[];
  dados: number[];
}
interface SessaoCorpo {
  run: (x: unknown) => Promise<Record<string, { data: Float32Array }>>;
}
interface OrtCorpo {
  env: { wasm: { wasmPaths: string; numThreads: number } };
  InferenceSession: { create: (m: Uint8Array) => Promise<SessaoCorpo> };
  Tensor: new (tipo: 'float32', dados: Float32Array, forma: number[]) => unknown;
}
interface LeitorFoto {
  detect: (c: HTMLCanvasElement) => {
    landmarks?: PontoCorpo[][];
    segmentationMasks?: {
      width: number;
      height: number;
      getAsFloat32Array: () => Float32Array;
      close: () => void;
    }[];
  };
}
