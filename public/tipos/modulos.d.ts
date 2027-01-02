// O que cada módulo põe à disposição dos outros (window.X). Mudou a função: mude aqui também.

interface ModAgua {
  /** ml de um copo */
  COPO: number;
  somar: (antes: Registro | Partial<AguaDoDia> | undefined, x: number) => AguaDoDia;
  copos: (ml: number) => number;
  /** copos do dia, com a água das bebidas */
  doDia: (docs: Record<string, Registro>, dia: string) => number;
  mostrar: (n: number) => string;
}

interface ModBebidas {
  LISTA: Bebida[];
  medir: (bebida: Bebida, ml: number, acucar?: boolean) => BebidaMedida;
  adoca: (bebida: Bebida) => boolean;
  /** posição na lista e volume do que a IA viu; null quando não viu bebida */
  daFoto: (r: { bebida?: unknown; ml?: unknown } | null) => { i: number; ml: number } | null;
}

interface ModAlergia {
  /** ingredientes fora da tabela que não deu para conferir */
  duvidas: (p: Perfil, lista: { ing?: string[] }[]) => string[];
  avisoItens: (p: Perfil, lista: { n: string; ing?: string[] }[]) => string;
  /** refeição anotada: nomes e ingredientes dos itens */
  itens: (p: Perfil, lista: { n: string; ing?: string[] }[]) => string[];
  OPCOES: [string, string][];
  tem: (p: Perfil) => boolean;
  /** nomes das alergias da pessoa que aparecem no texto */
  texto: (p: Perfil, ...partes: (string | undefined)[]) => string[];
  chave: (p: Perfil, k: string) => string[];
  chaves: (p: Perfil) => string[];
  prato: (p: Perfil, x: Prato) => boolean;
  nomes: (p: Perfil) => string[];
  aviso: (p: Perfil, achados: string[]) => string;
}

interface ModBebidaMenu {
  ML: number;
  podem: (regras: RegrasBebida) => string[];
  escolher: (i: number, lista: string[], escolha: string | undefined, prato: string) => string;
  da: (p: Perfil, i: number, o: PratoPontuado | null) => string | null;
  item: (nome: string | null) => ItemRefeicao | null;
  trocar: (p: Perfil, i: number, atual: string) => void;
  compra: (nomes: (string | null)[]) => [string, string][];
  escolhas: () => Record<number, string>;
}

interface ModDesconto {
  calcular: (pedido: PedidoDesconto) => number[];
  prato: (
    x: Prato,
    f: number,
    m: number,
  ) => { kcal: number; p: number; gramas: (ingrediente: string) => number };
}

interface ModAviso {
  passo: ({ linha, ctx, id, comeco, pausado }: PedidoAviso) => void;
  calar: () => void;
  fim: (ctx: AudioContext | null) => boolean;
}

interface ModAvisoBaixar {
  perguntar: (mb: number) => Promise<unknown>;
}

interface ModBackup {
  iniciar: (a: ApiBackup) => void;
  lembrar: () => void;
  vencido: (docs: Record<string, Registro>, ultimo: string, agora: string) => boolean;
  ler: (
    texto: string,
    ctx?: ContextoBackup,
  ) => { erro: string } | (BackupLido & { erro?: undefined });
  montar: (
    { prof, docs }: DadosBackup,
    local: Record<string, string | null>,
    fotos: FotoProgresso[],
    criado: string,
  ) => string;
  juntarCodigos: (a: string | null, b: string | null) => string;
}

interface ModBaixarGrupos {
  pacote: () => Promise<string[]>;
  musicas: () => Promise<string[]>;
  faixas: () => string[];
  guardado: (url: string) => Promise<Response | undefined>;
  apagado: (g: string) => string;
  marcar: (g: string, motivo: string) => void;
}

interface ModBaixar {
  comecar: () => Promise<void>;
  agora: (g: 'pacote' | 'musicas') => Promise<void>;
}

interface ModBanda {
  carregar: (c: BaseAudioContext) => Promise<any>;
  compasso: (c: BaseAudioContext, saida: AudioNode, t: number, opcoes: PedidoCompasso) => number;
  nota: (
    c: BaseAudioContext,
    saida: AudioNode,
    t: number,
    nome: string | number,
    { v, dur, taxa, pan, corte, molhado, vibrato, som }?: OpcoesNota,
  ) => void;
  musica: (
    id: string,
    dia: string,
    ordem: number,
  ) => {
    tom: number;
    a: number;
    b: number;
    batida: { bu: number[]; chimbal: number };
    solo: number;
  };
  cadastrar: (id: string, m: Musica) => void;
  faixaDe: (id: string, dia: string, versao?: number | undefined) => Musica | null;
  lista: (id: string) => Musica[];
  carregarGenero: (c: BaseAudioContext, genero: string) => Promise<boolean>;
  ACERVO: Record<string, Musica[]>;
  MAPA: Record<string, number[]>;
  pronta: () => boolean;
}

interface ModBoasVindas {
  talvez: (c: PedidoBv) => void;
  /** abre pelo Perfil, já no perfil pedido */
  trocar: (perfil?: string) => void;
}

interface PassoBaixar {
  svg: string;
  texto: string;
}

interface GuiaBaixar {
  onde: string;
  passos: PassoBaixar[];
  ajuda: string[];
}

interface ModBaixarPassos {
  para: (ua: string, ios: boolean) => GuiaBaixar;
}

interface ModTelaBaixar {
  antes: (depois: () => void) => boolean;
  convite: () => ConviteInstalar | null;
}

interface ModNomes {
  LISTA: string[];
  arrumar: (nome: unknown) => string;
  falas: (nome: unknown) => string[];
  pintar: (nome: unknown) => void;
  CAMPO: string;
}

interface ModIntro {
  frase: (id: string) => string;
  tipo: (p: RespostasBv) => string;
  resultado: (p: RespostasBv) => void;
}

interface ModBoneco3D {
  codigo: () => Promise<void>;
  pintar: (el: Element, id: string, t: number, giro: number) => boolean;
  usar: (sim: boolean) => void;
  ligado: () => boolean;
  repintar: () => void;
  estado: () => string;
}

interface ModComecar {
  usado?: boolean;
  botao: (el: Element) => void;
  fechar: (recado?: string) => void;
  entender: (texto: string) => 'alerta' | 'cancelar' | 'comecar' | null;
}

interface ModContagem {
  criar: (id: string) => {
    quadro: (pts: PontoCorpo[] | undefined, t: number, prop?: number) => QuadroCamera;
    zerar: () => void;
  } | null;
  angulo: (a: Junta, b: Junta, c: Junta) => number;
  nota: (id: string) => string;
  REGRAS: Record<string, RegraCamera>;
}

interface ModConversa {
  iniciar: (dt: string) => void;
  fechar: () => void;
  entenderTreino: (texto: string) => 'dor' | 'alerta' | 'bom' | 'dificil' | 'facil' | null;
  entenderDieta: (texto: string) => 'gostou' | 'naoGostou' | null;
  /** tontura, falta de ar, dor no peito, desmaio */
  mal: (texto: string) => boolean;
  FALAS: Record<string, string>;
}

interface ModDesign {
  ler: (k: string, v?: string) => string;
  gravar: (k: string, v: string) => void;
  parado: MediaQueryList;
  aoPintar: (f: () => void) => void;
  escondido?: (el: HTMLElement, aba: string) => boolean;
  mostrar?: (el: HTMLElement) => void;
}

interface ModDuracao {
  previsto: (series: SeriePrevista[]) => number;
  medir: (segundos: number, feitas: SeriePrevista[], planejadas: number) => number | null;
  fator: (docs: Record<string, Registro>) => number;
  temMedida: (docs: Record<string, Registro>) => boolean;
}

interface ModEnergia {
  kcal: (met: number, peso: number, min: number) => number;
  met: (tipo: string, p: Perfil) => number;
  fator: ({
    trabalho,
    antigo,
    semana,
    bmr,
  }: {
    trabalho: string;
    antigo: number;
    semana: number;
    bmr: number;
  }) => number;
  pesagens: (docs: Record<string, Registro>, hoje: string, desde?: string) => [string, number][];
  ritmo: (lista: [string, number][]) => number | null;
  propor: ({
    docs,
    hoje,
    ajuste,
    obj,
    f,
    meta,
    piso,
  }: PedidoAjuste) => { kcal: number; passo: number; ritmo: number } | null;
  atual: (ajuste: AjusteMeta | null, obj: string, f: number) => number;
  fase: (f: number) => 'perder' | 'ganhar' | 'manter';
}

interface ModEnfeites {
  cabeca: ({
    por,
    tela,
    cab,
    olha,
    co,
    d,
  }: {
    por: PorDesenho;
    tela: (p: Ponto3D) => Ponto2D;
    cab: (s: number, f: number, l: number) => Ponto3D;
    olha: number;
    co: number;
    d: number;
  }) => void;
  perna: ({
    por,
    cam,
    joelho,
    tornozelo,
    d,
    mas,
  }: {
    por: PorDesenho;
    cam: CameraDesenho;
    joelho: Ponto3D;
    tornozelo: Ponto3D;
    d: number;
    mas: boolean;
  }) => void;
  braco: ({
    por,
    cam,
    cotovelo,
    mao,
    d,
    mas,
  }: {
    por: PorDesenho;
    cam: CameraDesenho;
    cotovelo: Ponto3D;
    mao: Ponto3D;
    d: number;
    mas: boolean;
  }) => void;
  peito: ({ por, t, d }: { por: PorDesenho; t: TuboDesenho; d: number }) => void;
}

interface ModExtra {
  calarTeste: () => void | undefined;
  ritmo: () => number;
  genero: () => string;
  vol: (qual: string) => number;
  escolher: (lista: Musica[], n: number, id?: string) => Musica;
  contagem: (c: BaseAudioContext, saida: AudioNode, t: number) => number;
  tema: (c: AudioContext, fim: boolean) => void;
  acordar: (ligar: boolean) => Promise<void>;
  sessao: () => void;
  botoes: (caixa: HTMLElement, nome: string | undefined, trocar: () => void) => void;
  dormir: (caixa: HTMLElement) => void;
}

interface ModFORA_DADOS {
  TACO: Record<string, string>;
  LUGARES: LugarFora[];
}

interface ModFaixas {
  compasso: (
    c: BaseAudioContext,
    saida: AudioNode,
    t: number,
    nome: string | number,
    { n, bpm, camadas, calmo, final, semBateria }: PedidoFaixa,
  ) => number | null;
}

interface ModFalas {
  carregar: (grupo: string) => Promise<GrupoFalas | null>;
  tocar: (
    grupo: string,
    ids: string[],
    { espera, doAviso }?: { espera?: number | undefined; doAviso?: boolean | undefined },
  ) => Promise<Tocou>;
  calar: (soAviso?: boolean) => void;
  ligado: () => boolean;
  volume: () => number;
}

interface ModFoco {
  ativo: (docs: Record<string, Registro>) => { id: string; estado: EstadoPrograma } | null;
  podePuxar: (p: Perfil) => boolean;
  aplicar: (p: Perfil, docs: Record<string, Registro>) => Perfil;
  fator: (p: Perfil) => number;
  series: (p: Perfil) => number;
  descanso: (p: Perfil) => 0 | 30;
  minutos: (p: Perfil) => 0 | 30;
  reforcar: (
    lista: string[],
    areas: string[],
    serve: Serve,
    musculos: Record<string, string>,
  ) => string[];
  nota: (p: Perfil, kcal: number, prot: number) => number;
  proximas: (
    plano: PlanoObjetivo,
    estado: EstadoPrograma,
    hoje: string,
    diasForca: number[],
    n?: number,
  ) => string[];
  sugestao: (p: Perfil) => { ritmo: string; texto: string };
  html: (chips: Chips, fs: (l: string, h: string) => string) => string;
  dica: (p: Perfil) => string;
  pintar: ({ docs, hoje, plano, dias, reavaliar }: PedidoFoco) => void;
}

interface ModFotos {
  iniciar: () => void;
  todas: () => Promise<FotoProgresso[]>;
  somar: (novas: FotoProgresso[]) => Promise<void>;
  apagar: (id?: string | undefined) => Promise<void>;
}

interface ModFraseFim {
  situacao: (d: FimDoTreino, sorte?: () => number) => string;
  escolher: (d: FimDoTreino, sorte?: () => number, usadas?: (string | number)[]) => string;
}

interface ModAnos80 {
  compasso(p: PartesCompasso): void;
  estilos: Record<number, Estilo80>;
}
interface ModEstudio {
  mesa(c: BaseAudioContext, saida: AudioNode): AudioNode;
  caixaGrande(c: BaseAudioContext, saida: AudioNode): AudioNode;
  ecoSolo(c: BaseAudioContext, saida: AudioNode, atraso: number, t: number): AudioNode;
  sintetizador(c: BaseAudioContext, saida: AudioNode, t: number, o: NotaSintetizada): void;
}
interface ModGeneros {
  compasso: (genero: string, p: PartesCompasso) => void;
}

interface ModGravadas {
  tem: (tipo: string) => boolean;
  tocar: (tipo: string, segundos: number, reserva: () => void) => void;
  parar: () => void;
  suspender: () => (() => void) | null;
  tocando: () => MusicaAgora | null;
  restante: () => number;
}

interface ModGuarda {
  ITENS: Roupa[];
  PARTES: string[][];
  liberados: (n: number) => Roupa[];
  proximo: (n: number) => Roupa | null;
  novos: (antes: number, depois: number) => Roupa[];
  vestido: (veste: Record<string, string> | undefined, n: number) => Record<string, Roupa>;
  pintar: (o: PedidoGuarda) => void;
  usando: () => Record<string, Roupa>;
}

interface ModHistoria {
  calc: (lista: Registro[]) =>
    | {
        feitos: Capitulo[];
        total: number;
        atual: { c: Capitulo; cenas: number; meta: string; tem: number; alvo: number };
      }
    | { feitos: Capitulo[]; total: number; atual: null };
  pintar: ({ ligado, lista, hoje }: { ligado: boolean; lista: Registro[]; hoje: string }) => void;
  parar: () => void;
  CAPITULOS: Capitulo[];
}

interface ModInteligente {
  APOIO: Record<string, string>;
  pesado: (p: Perfil) => boolean;
  hipertrofia: (p: Perfil) => boolean;
  dividido: (p: Perfil, cs: boolean, serve: Serve) => boolean;
  dividir: (lista: string[], v: string, cs: boolean, serve: Serve) => string[];
  ciclo: (p: Perfil, hoje: string) => number;
  ajustar: (lista: string[], serve: Serve, hoje: string) => string[];
}

interface ModJogo {
  calc: (
    docs: Record<string, Registro>,
    hoje: string,
  ) => {
    xp: number;
    sessoes: number;
    nivel: number;
    nome: string;
    base: number;
    prox: number;
    missoes: { t: string; ok: boolean; xp: number }[];
    cheia: boolean;
  };
  contadas: (docs: Record<string, Registro>, hoje: string) => Registro[];
  pintar: ({ docs, hoje, save, ready }: PedidoJogo) => void;
}

interface ModLembretes {
  eventos: (perfil: Perfil, data: string, carimbo: string) => string[];
  horariosDeAgua: (perfil: Perfil) => number[];
}

interface ModLinha {
  pintar: (novos: PedidoLinha) => Promise<void>;
}

interface ModLinhaDados {
  eventos: ({ docs, fotos, nomes, semPeso }: PedidoLinha) => EventoLinha[];
  num: (x: number) => string;
}

interface ModMicrofone {
  recado: (codigo: string) => string;
  explicar: (codigo: string, mostrar: (texto: string) => void) => void;
}

interface ModMusicas {
  parar: () => void;
  suspender: () => (() => void) | null;
  tocar: (lista: FaixaDaLista[], inicio: number, plano?: OpcoesPlaylist) => Promise<void>;
  tocando: () => MusicaAgora | null;
  faixas: (chave: string, ids: string[]) => FaixaDaLista[];
  pintar: () => void;
  caminhar: () => void;
  textoCaminhar: () => 'Parar a música' | 'Ouvir música para caminhar';
}

interface ModObjRegras {
  anotar: (
    e: EstadoPrograma,
    sessao: SessaoObjetivo,
    valores: Record<string, string>,
    hoje: string,
  ) => { erro: string; estado?: undefined } | { estado: EstadoPrograma; erro?: undefined };
  achar: (id: string | null) => PlanoObjetivo | undefined;
  informouMulher: (p: Perfil) => boolean;
  sessoes: (plano: PlanoObjetivo, e: EstadoPrograma) => SessaoObjetivo[];
  dias: (de: string, ate: string) => number;
  semanasDoParto: (e: { parto?: string | undefined }, hoje: string) => number | null;
  impede: (plano: PlanoObjetivo, p: Perfil) => string;
  precisaLiberar: (plano: PlanoObjetivo, p: Perfil) => boolean;
  faltaLiberar: (plano: PlanoObjetivo, e: EstadoPrograma, p: Perfil) => boolean;
  liberar: (e: EstadoPrograma, p: Perfil) => EstadoPrograma;
  iniciar: (
    plano: PlanoObjetivo,
    p: Perfil,
    form: { [k: string]: FormDataEntryValue },
    hoje: string,
    alerta?: boolean | undefined,
  ) => { erro: string; estado?: undefined } | { estado: EstadoPrograma; erro?: undefined };
  atual: (
    plano: PlanoObjetivo,
    e: EstadoPrograma,
    hoje: string,
  ) =>
    | {
        fim: boolean;
        total: number;
        sessao?: undefined;
        indice?: undefined;
        trava?: undefined;
        confirmar?: undefined;
        falta?: undefined;
      }
    | {
        sessao: SessaoObjetivo;
        indice: number;
        total: number;
        trava: number;
        confirmar: boolean;
        falta: number;
        fim?: undefined;
      };
  registrar: (
    plano: PlanoObjetivo,
    e: EstadoPrograma,
    resultado: string,
    hoje: string,
  ) => {
    ult: string;
    passo: number;
    regiao?: string | undefined;
    parto?: string | undefined;
    cicatrizado?: boolean | undefined;
    pausa?: boolean | undefined;
    viu?: string | undefined;
    testes?: TesteFeito[] | undefined;
  };
  voltar: (
    e: EstadoPrograma,
    n?: number,
  ) => {
    passo: number;
    ult?: string | undefined;
    regiao?: string | undefined;
    parto?: string | undefined;
    cicatrizado?: boolean | undefined;
    pausa?: boolean | undefined;
    viu?: string | undefined;
    testes?: TesteFeito[] | undefined;
  };
  retomar: (e: EstadoPrograma, lib: boolean) => EstadoPrograma;
}

interface ModObjRelogio {
  montar: (caixa: Element, blocos: Trecho[], fim: () => void) => void;
  parar: () => void;
  rodando: () => boolean;
  posicao: (blocos: Trecho[], x: number) => { i: number; resta: number };
  tempo: (s: number) => string;
}

interface ModObjetivos {
  pintar: (c: PedidoObjetivos) => void;
}

interface ModPORCOES {
  /** nome do prato: ingrediente:gramas */
  pratos: Record<string, string>;
  aplicar: (FOOD: TabelaAlimentos, MENU: Cardapio) => void;
}

interface ModPorque {
  montar: (perfil: Perfil) => string;
  mostrar: (caixa: HTMLElement, perfil: Perfil) => void;
  TREINO: { t: string; x: string; f: string[][] }[];
  DIETA: { t: string; x: string; f: string[][] }[];
  FALA: { t: string; x: string; f: string[][] };
  PRESSAO: { t: string; x: string; f: string[][] };
}

interface ModPrato {
  candidatos: () => string[];
  reconhecer: (texto: string, lista: string[]) => string[];
  recusar: (nome: string) => { novo: string; opcoes: OpcaoPrato[]; porque: string };
  preferir: (nome: string, o: OpcaoPrato) => void;
  escolhido: (i: number) => PratoPontuado | null;
  soltar: (i: number) => void;
  versao: (nome: string, i: number) => Prato | undefined;
  opcao: (i: number, nome: string) => PratoPontuado | null;
  desfazer: (nome: string) => void;
  recusados: () => Set<string>;
  atuais: () => (string | undefined)[];
  manter: (antes: (string | undefined)[], menos: number) => void;
}

interface ModCozinha {
  abrir: (nome: string, passos: { texto: string; svg: string }[], ingredientes: string) => void;
  minutos: (texto: string) => number;
  espera: (texto: string) => boolean;
  relogio: (segundos: number) => string;
}
interface ModPratos {
  /** cor do contorno */
  K: string;
  /** arredonda para 1 casa */
  n: (v: number) => number;
  sorteio: (texto: string) => Sorteio;
  traco: (cor?: string, w?: number) => string;
  caminho: (d: string, cor: string, extra?: string) => string;
  linha: (d: string, cor: string, w?: number) => string;
  circ: (x: number, y: number, r: number, cor: string, extra?: string) => string;
  oval: (
    x: number,
    y: number,
    a: number,
    b: number,
    cor: string,
    giro?: number,
    extra?: string,
  ) => string;
  em: (x: number, y: number, conteudo: string, escala?: number, giro?: number) => string;
  espalha: (
    qtd: number,
    raio: number,
    r: Sorteio,
    fazer: (x: number, y: number, i: number) => string,
  ) => string;
  monte: (raio: number, cor: string, r: Sorteio, extra?: string) => string;
  /** desenho de cada ingrediente */
  peca: Record<string, PecaPrato>;
  cenas: Record<string, CenaPreparo>;
  pecaDe: Record<string, PecaPrato>;
  panelada: {
    pedacos: (itens: string[], r: Sorteio, escala?: number) => string;
    caldo: (cor: string, raio?: number) => string;
    veu: (cor: string, forca: number) => string;
  };
  cozido: (itens: string[], r: Sorteio, finalizado?: boolean) => string;
  /** cria a variante (cru, picado...) e devolve a chave dela */
  estado: (k: string, sufixo: string) => string;
  mesa: {
    madeira: string;
    louca: (raio: number) => string;
    centro: (cor?: string) => string;
    apoiado: (forma: string) => string;
    comida: (svg: string) => string;
    suave: (svg: string) => string;
  };
  svg: (titulo: string, ingredientes: string) => string;
  montar: {
    ajustar: (nome: string, lista: string[]) => string[];
    formato: (nome: string) => string;
  };
  louca: { porcoes: (lista: string[], r: Sorteio, escala?: number) => string };
  passos: (preparo: string, ingredientes: string, nome: string) => PassoDesenhado[];
  /** utensílios, vistos de cima */
  util: UtensiliosPreparo;
}

interface ModRECEITAS {
  /** nomes das receitas novas, para o aviso da Dieta */
  novas?: string[];
  food: Record<string, AlimentoNovo>;
  /** uma lista por refeição, uma receita por linha: nome|ingrediente:gramas|preparo */
  menu: string[];
  /** pratos que só entram na semana temática, por tema */
  temas?: Record<string, string[]>;
  juntar?: (FOOD: TabelaAlimentos, CP: Record<string, number[]>, MENU: Cardapio) => void;
  acrescentar?: (refeicao: number, linhas: string[]) => void;
}

interface ModREGIOES {
  /** as chaves são as regiões: n, ne, co, se e s */
  nomes: Record<string, string>;
  /** quanto a comida custa ali, perto da média do país */
  preco: Record<string, number>;
  food: Record<string, AlimentoNovo>;
  menu: Record<string, string[]>;
}

interface ModRelBlocos {
  montar: (m: MesResumido, op: PedidoRelatorio) => BlocoRelatorio[];
}

interface ModRelDados {
  meses: (docs: Record<string, Registro>, hoje: string) => string[];
  mes: (docs: Record<string, Registro>, m: string) => MesResumido;
}

interface ModRelGraficos {
  linhas: (p: Caneta, larg: number, alt: number, series: SerieGrafico[], dias: number) => void;
  barras: (
    p: Caneta,
    larg: number,
    alt: number,
    pontos: Ponto[],
    dias: number,
    meta?: number | undefined,
  ) => void;
  curto: (v: number) => string;
}

interface ModRelPdf {
  criar: () => {
    caneta: (ox: number, oy: number) => Caneta;
    bytes: () => Uint8Array<ArrayBuffer>;
    novaPagina: () => number;
  };
  quebrar: (s: string, tam: number, max: number) => string[];
  LARG: number;
  ALT: number;
}

interface ModRelatorio {
  pintar: (c: PedidoRelatorio) => void;
  gerarPdf: () => File;
}

interface ModRepetir {
  ultimo: number;
  ontem: (nome: string) => ItemRefeicao[];
  igualOntem: (nome: string) => void;
  renderOntem: () => void;
  frequentes: (docs: Record<string, Registro>, max?: number) => RefeicaoFrequente[];
  render: ({ docs, hide, esc, R, sum, ready, addMeal }: PedidoRepetir) => void;
}

interface ModRoteiro {
  comecar: ({ el, itens, somLigado, nome, primeiro, seguir }: PedidoAnuncio) => void;
  cancelar: () => void;
  ativo: () => boolean;
  frase: (itens: ItemAnunciado[]) => string;
}

interface ModRoteiros {
  alternar: (tipo: string) => void;
  pintar: () => void;
  doTreino: () => {
    chave: string;
    id: string;
    versao: number;
    nome: string | undefined;
    calmo: boolean;
  }[];
  doCardio: (chave: string, quantas: number) => FaixaDaLista[];
}

interface ModRotina {
  /** folga (min) antes e depois da aula com o personal */
  LONGE: number;
  ocupado: (compromissos: Compromisso[] | null, wd: number) => number[][];
  livre: ({
    compromissos,
    wd,
    duracao,
    pref,
    acorda,
    dorme,
  }: PedidoHorario) => { h: string; curto: boolean; mudou: boolean; junto?: string } | null;
  refeicao: (lista: RefeicaoFixa[] | null, i: number, wd: number) => RefeicaoFixa | null;
  estimar: (porte: string, i: number) => number[];
}

interface ModCargaInicial {
  inicial(id: string): number | null;
  ajustar(
    id: string,
    kg: number,
    reps: number,
    rir: number,
    alvo: number,
  ): {
    kg: number;
    txt: string;
  };
  texto(id: string, kg: number): string;
  improvisado(id: string): boolean;
  lerPesos(texto: string): number[];
}
interface ModSerieTempo {
  PREPARO: number;
  anotar: (id: string | number, segundos: number, reps: number, lados: number) => void;
  medido: (id: string | number) => number | null;
  prever: (id: string, reps: number, lados: number) => number;
  fases: ({ sec, lados, preparar, falta, lado }: PedidoFases) => FaseSerie[];
  relogio: (
    lista: FaseSerie[],
    { aoEntrar, aoMostrar, aoFim }: AvisosRelogio,
  ) => {
    tique: () => void;
    fase: () => FaseSerie;
    pausar(): void;
    seguir(): void;
    pular(sobra: number): void;
  };
}

interface ModSono {
  /** a pergunta do sono está aberta neste dia */
  perguntando: (hoje: string) => boolean;
  pintar: (c: PedidoSono) => void;
  leve: (docs: Record<string, Registro>, dia: string) => boolean;
  ruim: (r?: NoiteAnotada | undefined) => boolean;
  FONTES: string[][];
  faixa: (idade: number) => number[];
}

interface ModSonoAnalise {
  FATORES: Record<string, string>;
  /** o que foi anotado perto da hora de deitar: `treino` e `jantar` */
  perto: (docs: Record<string, Registro>, dia: string, deitar: string) => Record<string, boolean>;
  valida: (v?: string | undefined) => boolean;
  minutos: (v: string) => number;
  hhmm: (min: number) => string;
  horas: (deitou?: string | undefined, levantou?: string | undefined) => number | undefined;
  regularidade: (
    docs: Record<string, Registro>,
    hoje: string,
  ) => {
    deitar: { n: number; media: string; varia: number } | null;
    levantar: { n: number; media: string; varia: number } | null;
  };
  fatores: (
    docs: Record<string, Registro>,
    hoje: string,
    ruim: (r?: NoiteAnotada | undefined) => boolean,
    deitar?: string | undefined,
  ) => {
    k: string;
    nome: string;
    com: { ruins: number; total: number };
    sem: { ruins: number; total: number };
  }[];
  treinos: (
    docs: Record<string, Registro>,
    ruim: (r?: NoiteAnotada | undefined) => boolean,
  ) => {
    boa: { total: number; bem: number; pesado: number; dor: number };
    ruim: { total: number; bem: number; pesado: number; dor: number };
  };
  planoDia: (
    plano: PlanoDeSono | null,
    hoje: string,
  ) => { dia: number; deitar: string; acordar: string; chegou: boolean; fim: boolean } | null;
  falta: (
    docs: Record<string, Registro>,
    hoje: string,
    minimo: number,
  ) => { noites: number; horas: number; cedo: number; dias: number };
  mes: (
    docs: Record<string, Registro>,
    hoje: string,
  ) => { dia: string; r: NoiteAnotada | undefined }[];
  somaDia: (dia: string, n: number) => string;
}

interface ModSonoToque {
  pintar: (
    aba: HTMLElement,
    c: PedidoSono,
    gravar: (dia: string, campos: Partial<NoiteAnotada>) => void,
    trocar: (el: Element | null, html: string) => void,
  ) => void;
}

interface ModSonoGraficos {
  pintar: (
    aba: HTMLElement,
    c: PedidoSono,
    conta: { minimo: number; deitar: string },
    trocar: (el: Element | null, html: string) => void,
  ) => void;
}

interface ModSonoPlanos {
  alvo: (agora: number, hoje: string, acordar: string) => string;
  deitar: (d: {
    acordar: string;
    min: number;
    max: number;
    cedo: number;
    horasFalta: number;
    treino: boolean;
    ideal?: number;
  }) => { hora: string; sono: number; motivos: string[] };
  meuSono: (
    docs: Record<string, Registro>,
    hoje: string,
  ) => {
    noites: number;
    melhor: { h: number; n: number; bem: number; como: number; bons: number; t: number } | null;
  };
  comparar: (
    docs: Record<string, Registro>,
    ini: string,
    ruim: (r?: NoiteAnotada) => boolean,
  ) => Record<'antes' | 'depois', { noites: number; media: number; ruins: number }>;
  fimDeSemana: (
    docs: Record<string, Registro>,
    hoje: string,
    padrao: string,
  ) => { usual: string; atraso: number };
  texto: (min: number) => string;
  diaDaSemana: (dia: string) => number;
}

interface ModSonoDeitar {
  pintar: (
    aba: HTMLElement,
    c: PedidoSono,
    h: { p: Partial<Perfil>; deitar: string; acordar: string; min: number; max: number },
    trocar: (el: Element | null, html: string) => void,
  ) => void;
  cama: (dt: string) => string;
}

interface ModSonoMeu {
  pintar: (
    aba: HTMLElement,
    c: PedidoSono,
    minimo: number,
    trocar: (el: Element | null, html: string) => void,
  ) => void;
}

interface ModSonoSons {
  sons: (caixa: Element) => void;
  cochilo: (caixa: Element, horaDeDeitar: () => number) => () => void;
  tarde: (agora: number, deitar: number) => boolean;
  parar: () => void;
}

interface ModTreinador {
  abrir: (opcoes: OpcoesCamera) => Promise<void>;
  fechar: () => void;
  suporta: (id: string) => boolean;
  disponivel: () => boolean;
  nota: (id: string) => string;
  carregar: (() => Promise<DetectorCorpo>) | null;
}

interface ModTutorial {
  abrir: () => void;
}

interface ModVariar {
  /** cortes do mesmo alimento */
  IGUAL: Record<string, string>;
  PROTEINAS: string[];
  BASES: string[];
  nome: (k: string) => string;
  proteina: (f: string[]) => string | undefined;
  tipo: (f: string[], refeicao: number) => string;
  repetido: (f: string[], ja: Set<string>) => number;
  melhores: (lista: PratoPontuado[], refeicao: number, max?: number) => PratoPontuado[];
  doDia: (top: PratoPontuado[], dia: number) => PratoPontuado[];
  semana: (
    o: PratoPontuado,
    refeicao: number,
    vezes: Record<string, number>,
    ontem?: PratoPontuado | null,
  ) => number;
  tipos: (f: string[], refeicao: number) => string[];
  reforco: (
    lista: PratoPontuado[],
    proteina: number,
    kcal: number,
    dia: DiaCardapio,
    extras: PratoPontuado[],
    casa?: Set<string>,
  ) => PratoPontuado;
}

interface ModViagem {
  montar: (
    minutos: number,
    { nivel, cuidado, pode, dose, EX }: PedidoViagem,
  ) => {
    ids: string[];
    opcoes: { sets: number; rest: number; aquecer: number; alongar: number; semPeso: boolean };
  };
  botoes: () => string;
}

interface ModVoz {
  semMic: () => void;
  passo: (el: Element, p: PassoFalado) => void;
  parar: () => void;
  fim: () => void;
  contar: (n: number) => void;
  comando: (texto: string) => string | null;
  pausarContagem: () => void;
  falando: boolean;
  ligada: boolean;
}

interface ModB3D {
  V: {
    soma: (a: number[], b: number[]) => number[];
    sub: (a: number[], b: number[]) => number[];
    vezes: (a: number[], k: number) => number[];
    ponto: (a: number[], b: number[]) => number;
    cruz: (a: number[], b: number[]) => number[];
    tam: (a: number[]) => number;
    uni: (a: number[]) => number[];
  };
  M: {
    um: number[][];
    em: (m: number[][], v: number[]) => number[];
    vezes: (a: number[][], b: number[][]) => number[][];
    x: (g: number) => number[][];
    mirar: (d0: number[], l0: number[], d1: number[], l1: number[]) => number[][];
    eixo: (a: number[], ang: number) => number[][];
  };
  Esqueleto: new (ossos: Osso3D[]) => Esqueleto3D;
  cenario: {
    fazer: (
      art: ArtDesenho,
      maos: Pegada3D[],
      colchao?: number[],
      giro?: number,
    ) => {
      pos: number[];
      nor: number[];
      cor: number[];
      tubo: (a: Ponto3D, b: Ponto3D, raio: number, k: number, lados?: number) => void;
      placa: (pts: Ponto3D[], esp: number, k: number) => void;
    };
  };
  contato: {
    preparar: (nomes: string[], d: MalhaPele) => PeleContato;
    pele: (c: Esqueleto3D, { d }: { d: MalhaPele }, lista: number[]) => number[][];
    ajustar: (
      c: Esqueleto3D,
      k: PeleContato,
      art: ArtDesenho,
      id: string,
      mas: boolean,
    ) => { presa: boolean; centro: number[]; eixo: number[] }[];
    dedos: (c: Esqueleto3D, s: string, jeito: string) => void;
  };
  natural: {
    corpo: (c: Esqueleto3D, tempo: number, bracos: Record<string, number[]>) => void;
    soltar: (c: Esqueleto3D, s: string) => void;
    folga: (c: Esqueleto3D, k: PeleContato, art: ArtDesenho, pegadas: () => Pegada3D[]) => void;
    andando: (id: string) => boolean;
    andar: (c: Esqueleto3D, art: ArtDesenho, id: string) => void;
    pisar: (c: Esqueleto3D, k: PeleContato) => void;
  };
  enfeites: {
    preparar: (
      ossos: Osso3D[],
      pos: Float32Array<ArrayBufferLike>,
      olho: number,
    ) => {
      olho: number;
      altura: number;
      peito: number;
      testa: number;
      topo: number;
      pulso: number[][][];
      meia: number[][][];
      cabeca: number;
      torax: number;
    };
    pintar: (
      gl: WebGL2RenderingContext,
      u: (nome: string) => WebGLUniformLocation | null,
      e: EnfeitesCorpo,
      usando: Record<string, Roupa>,
      rgb: CorRgb,
    ) => void;
    pecas: (
      e: EnfeitesCorpo,
      usando: Record<string, Roupa>,
      rgb: CorRgb,
    ) => { cor: number[]; osso: number; pos: number[]; nor: number[] }[];
  };
  mov: {
    posar: (c: Esqueleto3D, art: ArtDesenho, id: string, mas: boolean) => void;
    refazer: (c: Esqueleto3D, art: ArtDesenho, mas: boolean) => void;
    ponto: (q: number[], z?: number) => number[];
    dePonto: (p: number[]) => number[];
    S: number;
  };
  VERTICE: string;
  PIXEL: string;
  Visor: new () => Visor3D;
}

interface ModCorpo {
  ver: (p: Perfil) => { magra: number; origem: string; alta: boolean } | null;
  risco: (p: Perfil) => boolean;
  texto: (p: Perfil) => string;
}

interface ModRecuperacao {
  faltam(treinos: Registro[], hl: Record<string, string>, agora: number): Record<string, number>;
  prazo(horas: number): string;
}

interface ModMusculos {
  LIMITES: Record<string, [string, number, number]>;
  panturrilhaBaixa: (p: Perfil) => boolean;
  prioridade: (p: Perfil) => string[];
  minutosExtra: (p: Perfil) => 0 | 50;
  texto: (p: Perfil) => string;
  erro: (o: Record<string, string>) => string[] | null;
}

type ChaveRetro = 'nenhum' | 'recorde' | 'mais' | 'umAMais' | 'menos' | 'muitos' | 'normal';

type DadosFrase = Record<string, string | number>;
interface OndeFrase {
  hoje?: string;
  /** separa dois usos no mesmo dia */
  ocasiao?: string;
}
interface ModFrases {
  lista: Record<string, string[]>;
  dizer: (chave: string, dados?: DadosFrase, onde?: OndeFrase) => string;
}
interface ModRodizio {
  escolher: (chave: string, total: number, hoje: string, ocasiao?: string) => number;
  recentes: (chave: string, hoje: string) => (string | number)[];
  anotar: (chave: string, frase: string | number, dia: string, ocasiao?: string) => void;
}

interface MesRetro {
  treinos: number;
  /** treinos do mês anterior */
  antes: number;
  minutos: number;
  dias: number;
  recordes: { nome: string; marca: string }[];
  /** diferença em kg no mês; null sem dois pesos ou sem mostrar números */
  peso: number | null;
}

interface ModRetroDados {
  anterior: (m: string) => string;
  meses: (docs: Record<string, Registro>, hoje: string) => string[];
  inicial: (docs: Record<string, Registro>, hoje: string) => string;
  mes: (
    docs: Record<string, Registro>,
    m: string,
    nomes: (id: string) => string,
    semPeso: boolean,
  ) => MesRetro;
  humor: (r: MesRetro, fechado: boolean) => [ChaveRetro, number];
}

interface ModRetroImagem {
  desenhar: (titulo: string, r: MesRetro, frase: string) => Promise<Blob | null>;
  enviar: (titulo: string, r: MesRetro, frase: string) => Promise<void>;
}

interface ModPadroesSeries {
  semanas: (docs: Record<string, Registro>, hoje: string) => SeriesEvolucao;
}

interface ModPadroesGraficos {
  cartoes: (s: SeriesEvolucao, semPeso: boolean) => string;
  ligar: (el: HTMLElement, series: () => SeriesEvolucao) => void;
}

interface ModPadroesContas {
  juntados: (
    docs: Record<string, Registro>,
    hoje: string,
  ) => { noites: number; treinos: number; comida: number };
  pares: (docs: Record<string, Registro>, c: PedidoPares) => Par[];
  fisher: (a: number, n: number, b: number, m: number) => number;
  diferenca: (x: Par) => number;
  vale: (x: Par) => boolean;
}

interface ModPadroesIdeias {
  TEXTOS: Record<number, TextoPadrao>;
  IDEIAS: Record<string, { nome: string; ver: string; marca: string }>;
  escolher: (
    docs: Record<string, Registro>,
    c: PedidoPadroes,
  ) => { padrao: Par | null; ideia: string | null; dor: boolean };
  teste: (docs: Record<string, Registro>, c: PedidoPadroes) => TesteNaTela | null;
}

interface ModFrasesRecado {
  FRASES: Record<string, string[]>;
  dizer: (chave: string, hoje: string, dados?: Record<string, string | number>) => string;
}
interface ModHabitos {
  hora: (
    docs: Record<string, Registro>,
    plano: string,
    duracao: number,
  ) => { h: string; perto: number; de: number } | null;
  prato: (
    docs: Record<string, Registro>,
    hoje: string,
    nome: string,
  ) => {
    nome: string;
    chave: string;
    itens: string[];
    comida: ItemRefeicao[];
    n: number;
    de: number;
  } | null;
  falha: (
    docs: Record<string, Registro>,
    hoje: string,
    dias: number[],
  ) => { wd: number; de: number; fez: number } | null;
  pesa: (docs: Record<string, Registro>) => { id: string; n: number; de: number } | null;
  chavePrato: (itens: ItemRefeicao[]) => string;
}
interface ModMotivos {
  hoje: (dt: string) => MotivosHoje;
}
interface ModMemoria {
  ler: () => MemoriaApp;
  gravar: (campos: Partial<MemoriaApp>) => boolean;
  visto: (id: string) => void;
  adiar: (id: string, dias: number) => void;
  nunca: (id: string) => void;
  recusado: (id: string) => boolean;
  mudarHora: (h: string) => void;
  ir: (aba: string, alvo?: string) => void;
}
interface ModRecadoDia {
  escolher: (hoje: string) => Recado | null;
  habitoHora: (hoje: string) => { h: string; perto: number; de: number } | null;
}
interface ModPerguntas {
  entender: (texto: string) => Entendido;
  titulo: (id: string) => string;
  limpo: (s: string) => string;
  IDS: string[];
}
interface ModEntende {
  sugerir: (
    texto: string,
    doCodigo: RespostaLupa[],
    atual: () => boolean,
    juntar: (r: RespostaLupa, antes: boolean) => void,
  ) => void;
  botoes: (s: SugestaoEntende, texto: string) => RespostaLupa['b'];
}
interface ModEntendeGuardar {
  ler: () => Promise<CfgEntende>;
  pronto: () => Promise<boolean>;
  baixar: (andou: (feito: number, total: number) => void, pode?: () => boolean) => Promise<void>;
  apagar: () => Promise<void>;
}
interface ModEntendeEscolher {
  escolher: (
    saida: { f: number[]; t: number[] },
    cfg: CfgEntende,
    doCodigo: string[],
    recusas?: Record<string, number>,
  ) => SugestaoEntende | null;
  pedacos: (frase: string) => string[];
  reservada: (frase: string) => boolean;
}
interface ModRespostas {
  responder: (id: string, texto: string) => RespostaLupa;
  trava: (e: Entendido) => RespostaLupa;
  conversa: (e: Entendido, texto: string) => RespostaLupa[];
}
interface ModConhece {
  conta: (e: PedidoConhece) => Conhecimento;
  frase: (n: number) => string;
}
interface ModComparar {
  prato: (velho: Prato, novo: Prato, c: PedidoTroca) => string;
  evolucao: (
    docs: Record<string, Registro>,
    id: string,
    hoje: string,
  ) => { dias: number; de: number; para: number } | null;
  frase: (nome: string, e: { dias: number; de: number; para: number }) => string;
}
interface ModNao {
  anotar: (tipo: TipoNao) => void;
  calado: (tipo: TipoNao) => boolean;
  recado: (hoje: string) => Recado | null;
  comida: (hoje: string) => Recado | null;
  motivo: (pratos: string[][], serve: (g: string) => boolean) => string | undefined;
}
interface ModDia {
  naJanela: (agora: number, hora: number) => boolean;
  planoB: (hoje: string) => Recado | null;
  parecidos: (
    d: Record<string, Registro>,
    hoje: string,
    marca: 'leve' | 'cansado',
  ) => { n: number; bem: number } | null;
  parecido: (hoje: string) => Recado | null;
}
interface ModEspeciais {
  pascoa: (ano: number) => number;
  feriado: (dia: string) => string;
  facultativo: (dia: string) => string;
  compromissos: <T extends { n?: string; aula?: unknown }>(l: T[], dia: string) => T[];
  aniversario: (dia: string, aniv?: string) => boolean;
  voltou: (d: Record<string, Registro>, dia: string) => boolean;
  leveNaVolta: (dia: string) => boolean;
  recado: (hoje: string) => Recado | null;
}
interface ModDatas {
  achar: (t: string, hoje: string) => { de: string; ate: string } | null;
  extenso: (d: string) => string;
  soma: (d: string, n: number) => string;
  semana: (d: string) => number;
  NOME: string[];
}
interface ModAssunto {
  guardar: (a: Assunto) => void;
  ler: () => Assunto | null;
  fechar: () => void;
  continuar: (t: string, hoje: string) => Continuacao | null;
}
interface ModImprevistos {
  TIPOS: Record<TipoEvento, { nome: string; re: RegExp }>;
  achar: (t: string, hoje: string) => Imprevisto | null;
  destinos: (p: PedidoDestino) => string[];
  no: (docs: Record<string, Registro>, dia: string) => Registro | undefined;
  emCasa: (dia: string) => boolean;
  frase: (e: Registro, quando: string) => string;
  partes: (e: Registro, quando: string) => { frase: string; f: string };
}
interface ModImprevistoTela {
  cartao: (x: Imprevisto, texto: string) => RespostaLupa;
}
interface ModContos {
  achar: (t: string, original: string, hoje: string) => Conto | null;
  lista: () => ContoSalvo[];
  frase: (c: Conto) => string;
  guardar: (c: Conto) => boolean;
  apagar: (chave: string) => void;
  mudar: (chave: string, campos: Partial<ContoSalvo>) => void;
  cartao: (c: Conto) => RespostaLupa;
}
interface ModCarta {
  janela: (hoje: string, hora: number) => string;
  montar: (c: PedidoCarta, seg: string) => string[] | null;
}
interface ModCartaTela {
  atual: (hoje: string) => string[] | null;
}
interface ModValidade {
  atualizar: (hoje: string) => void;
  perguntou: (chave: string, hoje: string) => void;
  recado: (hoje: string) => Recado | null;
}
interface ModAvisos {
  pode: (id: string, hoje: string, urgente?: boolean) => boolean;
  apareceu: (id: string, hoje: string) => void;
  respondeu: (id: string) => void;
}
interface ModAntes {
  recado: (hoje: string) => Recado | null;
}
interface ModVoltaPergunta {
  pulados: (
    d: Record<string, Registro>,
    hoje: string,
  ) => { id: string; n: number; motivo: string } | null;
  faltas: (d: Record<string, Registro>, hoje: string, plano: number[]) => number;
  pulo: (hoje: string) => Recado | null;
  ficaram: (hoje: string) => Recado | null;
  conto: (hoje: string, so?: 'incomodo' | 'data') => Recado | null;
}
interface ModRecomeco {
  METAS: Record<IdMeta, MetaRecomeco>;
  permitidas: (t: TravasRecomeco) => IdMeta[];
  sugerir: (
    docs: Record<string, Registro>,
    hoje: string,
    t: TravasRecomeco,
  ) => { id: IdMeta; porque: string };
  andamento: (docs: Record<string, Registro>, hoje: string) => AndamentoRecomeco | null;
  trocarDia: (docs: Record<string, Registro>, hoje: string, dia: string) => Record<string, boolean>;
  aberto: (docs: Record<string, Registro>, hoje: string) => boolean;
  ativo: (docs: Record<string, Registro>, hoje: string) => boolean;
}

// ---- cérebro único ----
interface ModCerebroRegras {
  decidir: (e: EstadoDia) => DecisaoDia;
  aceita: (id: string, d: DecisaoDia, x?: PropostaRecado) => boolean;
  cabe: (h: string, duracao: number, acorda: string, deitar: string) => boolean;
  desde: (h: string, acorda: string) => number;
  FOLGA: number;
}
interface ModCerebro {
  ler: (hoje?: string) => EstadoDia;
  decidir: (e: EstadoDia) => DecisaoDia;
  aceita: (id: string, d: DecisaoDia, x?: PropostaRecado) => boolean;
  hoje: () => DecisaoDia;
  compromisso: (hoje?: string) => EstadoDia['compromisso'];
  desligado: () => boolean;
}
interface ModReplano {
  propor: (m: MotivoReplano, agora: number) => Proposta | null;
  aplicar: (dt: string, p: Perfil) => Perfil;
  aceitar: (x: Proposta) => void;
  risco: (x: Proposta) => string[];
}
interface ModConselhos {
  mostrou: (id: string, hoje?: string, extra?: Partial<Conselho>) => void;
  respondeu: (id: string, sim: boolean, hoje?: string, extra?: Partial<Conselho>) => void;
  fechar: (hoje?: string) => void;
  nota: (id: string, hoje?: string) => number | null;
  descansa: (id: string, hoje?: string) => boolean;
  menos: (id: string, sim: boolean) => void;
  lista: (hoje?: string) => {
    id: string;
    nome: string;
    aceitos: number;
    certos: number;
    vistos: number;
    descansa: boolean;
  }[];
  ordenar: <T extends { id: string }>(l: T[], hoje?: string) => T[];
  NOMES: Record<string, string>;
}
interface ModMeuDia {
  pintar: () => void;
  propor: (m: MotivoReplano) => void;
}

interface ModFraseSeparar {
  limpo: (s: string) => string;
  semAcento: (s: string) => string;
  frases: (t: string) => { pergunta: boolean; partes: string[] }[];
}
interface ModFraseSono {
  sono: (t: string) => Fato | null;
}
interface ModFraseSinais {
  sinais: (t: string) => Fato[];
}
interface ModFraseLivre {
  ler: (texto: string, agora: Date) => Leitura;
  cartao: (l: Leitura) => RespostaLupa;
}

interface ModFuturo {
  simular: (p: PedidoFuturo) => Estimativa | { falta: string };
  parar: (p: PedidoFuturo, semanas: number) => number;
  falta: (docs: Record<string, Registro>, hoje: string) => string | null;
  chances: (docs: Record<string, Registro>, hoje: string, plano: number[]) => number[];
  escolher: (plano: number[], c: number[], n: number) => number[];
}
interface ModPasso {
  PASSOS: Record<IdPasso, MetaPasso>;
  TOQUE: IdPasso[];
  nome: (id: IdPasso, nivel: number) => string;
  permitidos: (p: Perfil, docs?: Record<string, Registro>) => IdPasso[];
  feitoEm: (id: IdPasso, nivel: number, docs: Record<string, Registro>, dia: string) => boolean;
  andamento: (docs: Record<string, Registro>, hoje: string) => AndamentoPasso | null;
  resultado: (docs: Record<string, Registro>, a: AndamentoPasso) => ResultadoPasso;
  opcoes: (
    docs: Record<string, Registro>,
    hoje: string,
    p: Perfil,
  ) => { poucos: boolean; lista: OpcaoPasso[] };
  ajuda: (id: IdPasso, f: string[], i: number) => boolean;
  noCardapio: (i: number, p: Perfil) => { pratos: Prato[]; pontos: (f: string[]) => number } | null;
  guarda: () => (o: PratoPontuado, outro: PratoPontuado, i: number) => boolean;
  trocarArroz: (semana: DiaCardapio[], pools: PratoPontuado[][][], de: number) => void;
  versao: (nome: string, i: number) => Prato | undefined;
  retomar: (docs: Record<string, Registro>, hoje: string) => Partial<MemoriaPasso>;
  assinatura: () => unknown[];
  integral: (x: Prato) => Prato | null;
}
interface ModPassoTela {
  linhaCompra: (m: MudancasCompra) => string;
  ativo: () => boolean;
}
/** "Meu prato" (meuprato/dados.ts). */
interface ModMeusPratos {
  ler: () => MeuPrato[];
  achar: (nome: string) => MeuPrato | undefined;
  porcao: (x: { ing: IngredienteMeu[]; porcoes: number }) => {
    g: number;
    kcal: number;
    p: number;
    incompleto: boolean;
  };
  alimento: (x: MeuPrato) => AlimentoTaco;
  problema: (nome: string, id?: string) => string;
  salvar: (x: MeuPrato) => string;
  apagar: (id: string) => () => void;
  buscar: (texto: string) => MeuPrato[];
  opcao: (nome: string) => AlimentoTaco | undefined;
  ingredientes: (nome: string) => string[] | undefined;
  limpo: (t: string) => string;
}
/** Troca de nome na foto (foto/trocar.ts). */
interface ModTrocar {
  lembrado: (x: ItemDoPrato) => string | null;
  sugestao: (x: ItemDoPrato) => string | null;
  trocar: (x: ItemDoPrato, nome: string) => ItemDoPrato;
  nome: (x: ItemDoPrato, i: number, s: AnalisePrato) => string;
  abaixo: (x: ItemDoPrato, i: number, s: AnalisePrato) => string;
  ligar: (s: PratoMontado) => void;
  clique: (b: HTMLElement, s: PratoMontado) => boolean;
  aprender: (itens: ItemDoPrato[]) => void;
}

interface ModPosso {
  responder: (comida: string) => RespostaLupa | null;
  procurar: (comida: string) => { nome: string; alimento: string; kcal: number; p: number }[];
}

interface ModDialogo {
  porque: () => RespostaLupa;
  treinar: (texto?: string) => RespostaLupa;
  semana: () => RespostaLupa;
  dormir: () => RespostaLupa;
}

interface ModJeitos {
  TAMBEM: Record<string, RegExp[]>;
  MENOS: Record<string, RegExp>;
  NAO_SEI: RegExp;
}

/** A meta da semana do perfil da entrada; sem `total`, só o texto. */
interface MetaPerfil {
  t: string;
  s: string;
  feito?: number;
  total?: number;
  un?: string;
}
/** O que a meta da semana olha. */
interface CtxMeta {
  /** os 7 dias da semana, de segunda a domingo */
  semana: string[];
  docs: Record<string, Registro>;
  anotou: (dia: string) => boolean;
  /** exercícios do movimento escolhido no perfil Força */
  movimento?: RegExp;
}
interface ModPerfisRegras {
  id: (p: Perfil) => string;
  calmo: (p: Perfil) => boolean;
  ordem: (p: Perfil) => string[];
  meta: (p: Perfil, c: CtxMeta) => MetaPerfil | null;
}
interface ModPerfis {
  frase: (quando: 'comecar' | 'fim', onde?: OndeFrase) => string;
  fixoAte: () => string;
  id: () => string;
}

interface EscolhaAvisos {
  treino?: boolean;
  refeicao?: boolean;
  agua?: boolean;
  deitar?: boolean;
}

interface Aviso {
  quando: number;
  tipo: string;
  titulo: string;
  texto: string;
  /** aba que o toque abre */
  abrir: string;
}

/** o que um dia tem, para os avisos */
interface DiaDoAviso {
  /** hora do treino, ou vazio */
  treino: string;
  treinou: boolean;
  /** café, almoço, lanche e jantar */
  refeicoes: string[];
  comeu: boolean[];
  /** em minutos do dia */
  agua: number[];
  copos: number;
  deitar: string;
  /** horário preferido de treino, para o aviso de saudade */
  hora: string;
  acorda: number;
  dorme: number;
  ocupado: number[][];
}

interface ContextoAvisos {
  agora: number;
  hoje: string;
  escolha: EscolhaAvisos;
  nome: string;
  calmo: boolean;
  semComida: boolean;
  ultimoTreino?: string;
  dia: (dia: string) => DiaDoAviso;
  dizer: (chave: string, dados: DadosFrase, onde: OndeFrase) => string;
  dados: (tipo: string, dia: string) => DadosFrase;
}

interface ModNotificacoes {
  ligado: (tipo: keyof EscolhaAvisos) => boolean;
  depois: () => void;
  sincronizar: () => Promise<void>;
  apagar: () => Promise<void>;
  suporta: () => boolean;
  tipos: readonly (readonly [keyof EscolhaAvisos, string])[];
}

interface ModAvisosPlano {
  montar: (c: ContextoAvisos) => Aviso[];
  DIAS: number;
}

interface ModAvisosDados {
  escolha: () => EscolhaAvisos;
  contexto: () => ContextoAvisos;
}

interface ModCorpoContas {
  NOMES: Record<string, string>;
  FOLGA: Record<string, number>;
  LETRA: Record<string, string>;
  SO_FITA: string[];
  esperado: (cfg: CfgCorpo, p: Perfil) => number[];
  entrada: (cfg: CfgCorpo, p: Perfil) => number[];
  ler: (cfg: CfgCorpo, p: Perfil, s: SaidaCorpo[]) => Record<string, LidaCorpo>;
  situacao: (cfg: CfgCorpo, p: Perfil, g: CorpoGuardado) => { falta: string[]; forte: string[] };
  podeOferecer: (p: Perfil, medida: string) => boolean;
  esconder: (p: Perfil) => boolean;
  pronto: (p: Perfil) => boolean;
}
interface ModCorpoGuardar {
  ler: () => CorpoGuardado;
  gravar: (m: Partial<CorpoGuardado>) => CorpoGuardado;
  escolher: (medida: string, quero: boolean) => CorpoGuardado;
  letras: () => string[];
}
interface ModCorpoSilhueta {
  recortar: (m: Float32Array, w: number, h: number) => Float32Array | null;
  conferir: (
    vista: 'frente' | 'lado',
    pts: PontoCorpo[] | undefined,
    m: Float32Array,
    w: number,
    h: number,
  ) => string;
  ladosDiferentes: (s: Float32Array) => boolean;
}
interface ModCorpoRecorte {
  recortar: (foto: HTMLCanvasElement) => Promise<{
    pessoas: number;
    pontos: PontoCorpo[] | undefined;
    mascara: Float32Array;
    w: number;
    h: number;
  }>;
}
interface ModCorpoCamera {
  abrir: (
    onde: HTMLElement,
    vista: 'frente' | 'lado',
    pronta: (c: HTMLCanvasElement) => void,
  ) => () => void;
}
interface ModCorpoRede {
  medir: (pares: Float32Array[], dados: number[]) => Promise<SaidaCorpo[]>;
  config: () => Promise<CfgCorpo>;
}
interface ModCorpoFita {
  html: (quais: string[], g: CorpoGuardado) => string;
  colher: (
    caixa: HTMLElement,
    g: CorpoGuardado,
  ) => { erro: string } | Pick<CorpoGuardado, 'fita' | 'lados'>;
  diferencas: (g: CorpoGuardado) => { m: string; cm: number; menor: string }[];
}
interface ModCorpoFoto {
  abrir: (onde?: 'foto' | 'resultado' | 'fita') => void;
}
