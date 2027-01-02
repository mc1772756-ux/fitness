// Nomes que um arquivo cria e os outros usam (escopo global do navegador).

declare var webkitAudioContext: typeof AudioContext;
declare var SpeechRecognition: { new (): Reconhecedor };
declare var webkitSpeechRecognition: { new (): Reconhecedor };
declare var claude: any;
declare var ZXing: any;

declare var ACERVO: Acervo;
declare var CerebroRegras: ModCerebroRegras;
declare var Cerebro: ModCerebro;
declare var Replano: ModReplano;
declare var Conselhos: ModConselhos;
declare var MeuDia: ModMeuDia;
declare var Futuro: ModFuturo;
declare var FuturoConta: ModFuturoConta;
declare var FuturoTela: {
  abrir: (pedido?: PedidoMudanca) => void;
  semPeso: () => boolean;
};
declare var FuturoRespostas: { responder: (t: string) => RespostaLupa | null };
declare var EntradaPerfis: ModEntradaPerfis;
declare var EntradaRegras: ModEntradaRegras;
declare var EntradaRotina: ModEntradaRotina;
declare var EntradaPalco: ModEntradaPalco;
declare var EntradaMovimentos: ModEntradaMovimentos;
declare var EntradaGosto: ModEntradaGosto;
declare var EntradaEscolha: ModEntradaEscolha;
declare var EntradaPassos: ModEntradaPassos;
declare var FraseSeparar: ModFraseSeparar;
declare var FraseSono: ModFraseSono;
declare var FraseSinais: ModFraseSinais;
declare var FraseLivre: ModFraseLivre;
/** a IA opcional da lupa (entende/) */
declare var Entende: ModEntende | undefined;
declare var EntendeGuardar: ModEntendeGuardar;
declare var EntendeEscolher: ModEntendeEscolher;
declare var Agua: ModAgua;
declare var Bebidas: ModBebidas;
declare var Desconto: ModDesconto;
declare var Alergia: ModAlergia;
declare var BebidaMenu: ModBebidaMenu;
declare var Aviso: ModAviso;
declare var AvisoBaixar: ModAvisoBaixar;
declare var Backup: ModBackup;
declare var Baixar: ModBaixar;
declare var BaixarGrupos: ModBaixarGrupos;
declare var Banda: ModBanda;
declare var BoasVindas: ModBoasVindas;
declare var TelaBaixar: ModTelaBaixar;
declare var BaixarPassos: ModBaixarPassos;
declare var Boneco3D: ModBoneco3D;
declare var Comecar: ModComecar;
declare var Contagem: ModContagem;
declare var Conversa: ModConversa;
declare var Design: ModDesign;
declare var Duracao: ModDuracao;
declare var Energia: ModEnergia;
declare var Enfeites: ModEnfeites;
declare var Extra: ModExtra;
declare var FAIXAS: Record<string, FaixaGravada> | undefined;
declare var FORA_DADOS: ModFORA_DADOS;
declare var Faixas: ModFaixas;
declare var Falas: ModFalas;
declare var Foco: ModFoco;
declare var Fotos: ModFotos;
declare var FraseFim: ModFraseFim;
declare var Generos: ModGeneros;
declare var Anos80: ModAnos80;
declare var Estudio: ModEstudio;
declare var Intro: ModIntro;
declare var Nomes: ModNomes;
declare var Gravadas: ModGravadas;
declare var Guarda: ModGuarda;
declare var Historia: ModHistoria;
declare var Inteligente: ModInteligente;
declare var Jogo: ModJogo;
declare var Lembretes: ModLembretes;
declare var Linha: ModLinha;
declare var LinhaDados: ModLinhaDados;
declare var Frases: ModFrases;
declare var Rodizio: ModRodizio;
declare var RetroDados: ModRetroDados;
declare var RetroImagem: ModRetroImagem;
declare var Microfone: ModMicrofone;
declare var Musicas: ModMusicas;
declare var ObjPlanos: PlanoObjetivo[];
declare var ObjRegras: ModObjRegras;
declare var ObjRelogio: ModObjRelogio;
declare var Objetivos: ModObjetivos;
declare var PORCOES: ModPORCOES;
declare var Porque: ModPorque;
declare var Prato: ModPrato;
declare var Cozinha: ModCozinha;
declare var Pratos: ModPratos;
declare var RECEITAS: ModRECEITAS;
declare var REGIOES: ModREGIOES;
declare var REMEDIOS: InfoRemedio[];
declare var RelBlocos: ModRelBlocos;
declare var RelDados: ModRelDados;
declare var RelGraficos: ModRelGraficos;
declare var RelPdf: ModRelPdf;
declare var Relatorio: ModRelatorio;
declare var Repetir: ModRepetir;
declare var EXTRAS: string[];
declare var Caseira: {
  de(nome: string, gramas: number): string | null;
  gramas(nome: string, gramas: number): string;
  escrever(unidade: string, vezes: number): string | null;
};
declare var Falta: {
  texto(
    meta: { kcal?: number; p?: number },
    comido: { kcal: number; p: number },
    pode: (k: string) => boolean,
  ): string;
};
declare var Segurar: {
  ligar(
    caixa: HTMLElement,
    alvo: string,
    opcoes: (el: HTMLElement) => [string, () => void][],
  ): void;
  fechar(): void;
};
declare var RefeicaoRapida: {
  escalar(m: Registro, vez: number): Registro;
  deOntem(docs: Docs, dia: string, nome: string): ItemRefeicao[];
};
declare var Roteiro: ModRoteiro;
declare var Roteiros: ModRoteiros;
declare var Rotina: ModRotina;
declare var SerieTempo: ModSerieTempo;
declare var Sono: ModSono;
declare var SonoAnalise: ModSonoAnalise;
declare var PadroesContas: ModPadroesContas;
declare var PadroesIdeias: ModPadroesIdeias;
declare var PadroesSeries: ModPadroesSeries;
declare var PadroesGraficos: ModPadroesGraficos;
declare var Recomeco: ModRecomeco;
declare var Passo: ModPasso;
declare var PassoTela: ModPassoTela;
declare var SonoSons: ModSonoSons;
declare var SonoToque: ModSonoToque;
declare var SonoGraficos: ModSonoGraficos;
declare var SonoPlanos: ModSonoPlanos;
declare var SonoDeitar: ModSonoDeitar;
declare var SonoMeu: ModSonoMeu;
declare var TABELA: AlimentoTaco[];
/* pratos de almoço: [nome na tabela, apelidos separados por |, gramas de uma porção] */
declare var ALMOCO: [string, string, number][] | undefined;
/** alergias possíveis dos alimentos do IBGE (tabela/ibge.js), pelo nome */
declare var ALERGIA_TABELA: Record<string, string>;
declare var Treinador: ModTreinador;
declare var Tutorial: ModTutorial;
declare var Semana: { pendente: () => boolean };
declare var SemanaRegras: {
  avancar: (e: EstadoSemana | null, c: CtxSemana) => EstadoSemana | null;
};
declare var Variar: ModVariar;
declare var Viagem: ModViagem;
declare var CodigoTreino: {
  escrever: (nome: string, itens: ItemManual[]) => string;
  ler: (texto: string) => TreinoLido | null;
  link: (codigo: string) => string;
  limparNome: (s: string) => string;
  MAX_ITENS: number;
};
declare var Recebidos: {
  todos: () => TreinoRecebido[];
  achar: (v?: string) => TreinoRecebido | undefined;
  doDia: (dt: string) => TreinoRecebido | undefined;
  item: (id: string, dt: string) => ItemManual | undefined;
  nome: (v?: string) => string;
  serve: (id: string, cs: boolean) => boolean;
  cabe: (id: string) => boolean;
  ate: (ini: string, semanas: number) => string;
  guardar: (lido: TreinoLido, dias: number[], semanas: number) => TreinoRecebido;
  tirar: (id: string) => void;
};
declare var Voz: ModVoz;
declare var pintarRelatorio: () => void;

interface Window {
  UsoRegras: {
    abrir: (e: EstadoUso | null, id: string, hoje: string) => EstadoUso;
    atualizar: (
      e: EstadoUso | null,
      abas: Record<string, string[]>,
      visiveis: string[],
      hoje: string,
    ) => EstadoUso;
  };
  Uso?: { arrumar: () => void; abriu: (id: string) => void };
  Alergia?: ModAlergia;
  PerfilPassos?: { mostrar: (el: Element) => void };
  Ajuste: typeof Ajuste;
  Vibrar?: (padrao: number | number[]) => void;
  Perfis?: ModPerfis;
  PerfisRegras: ModPerfisRegras;
  B3D: ModB3D;
  Casar: typeof Casar;
  MeusPratos: ModMeusPratos;
  PratoTela: {
    abrir: (o?: { nome?: string; id?: string; depois?: (nome: string) => void }) => void;
    fechar: () => void;
  };
  NomesFoto: {
    sugerir: (lido: string) => string | null;
    registrar: (itens: { lido: string; escolhido?: string; ignorou?: boolean }[]) => void;
  };
  Trocar: ModTrocar;
  Corpo: ModCorpo;
  Correcoes: typeof Correcoes;
  Unidades: {
    achar: (nome: string) => AlimentoUnidade | null;
    CONTAVEIS: string[];
  };
  Despensa: typeof Despensa;
  Tematicas: typeof Tematicas;
  Equipamentos: typeof Equipamentos;
  Dupla: typeof Dupla;
  CodigoTreino: typeof CodigoTreino;
  Recebidos?: typeof Recebidos;
  CargaInicial?: ModCargaInicial;
  Encaixe: typeof Encaixe;
  FOOD: typeof FOOD;
  Fala: typeof Fala;
  FalaTela: typeof FalaTela;
  Fora: typeof Fora;
  Anilhas?: {
    montar: (total: number, barra: number) => { lado: number[]; total: number } | null;
    texto: (total: number, barra: number) => string;
    caixa: (id: string, onde: Element) => void;
    lugar: () => string;
  };
  ComiFora: { anotar: () => void; daHora: (hora: number) => number };
  Leitura: typeof Leitura;
  Musculos: ModMusculos;
  Recuperacao?: ModRecuperacao;
  Pausa: typeof Pausa;
  Proteina: typeof Proteina;
  Suplementos: {
    pode(p: Perfil): string[];
    ativos(p: Perfil): string[];
    indicaCreatina(p: Perfil): boolean;
    pergunta(p: Perfil): string;
    oferta(p: Perfil): string[];
    render(): void;
    perfil(p: Perfil): void;
  };
  Remedios: typeof Remedios;
  Resposta: typeof Resposta;
  fixaDe: typeof fixaDe;
  naoDa: typeof naoDa;
  parar: typeof parar;
  Compra: typeof Compra;
  CompraTela: typeof CompraTela;
  Favoritos: typeof Favoritos;
  Marmita: typeof Marmita;
  Metas: typeof Metas;
  TrocarPrato: typeof TrocarPrato;
  Troca: typeof Troca;
  Safra: typeof Safra;
}
declare var Vazio:
  | undefined
  | {
      html: (
        tipo: 'linha' | 'barras',
        frase: string,
        botao?: { nome: string; ir: string },
      ) => string;
    };
declare var Icones: { svg: (nome: string) => string };
declare var Proximo: { escolher: (e: EstadoInicio) => ProximoInicio };
declare var Datas: ModDatas;
declare var Comparar: ModComparar;
declare var Nao: ModNao;
declare var Validade: ModValidade;
declare var Dia: ModDia;
declare var Especiais: ModEspeciais;
declare var Conhece: ModConhece;
declare var Assunto: ModAssunto;
declare var Posso: ModPosso;
declare var Jeitos: ModJeitos;
declare var Dialogo: ModDialogo;
declare var Imprevistos: ModImprevistos;
declare var ImprevistoTela: ModImprevistoTela;
declare var Contos: ModContos;
declare var Carta: ModCarta;
declare var CartaTela: ModCartaTela;
declare var Avisos: ModAvisos;
declare var Antes: ModAntes;
declare var VoltaPergunta: ModVoltaPergunta;
declare var FrasesRecado: ModFrasesRecado;
declare var Habitos: ModHabitos;
declare var Motivos: ModMotivos;
declare var Memoria: ModMemoria;
declare var RecadoDia: ModRecadoDia;
declare var Perguntas: ModPerguntas;
declare var Respostas: ModRespostas;
declare var PerfisRegras: ModPerfisRegras;
declare var Perfis: ModPerfis;
declare var Notificacoes: ModNotificacoes;
declare var AvisosPlano: ModAvisosPlano;
declare var AvisosDados: ModAvisosDados;

/* Medir pela foto (corpo-foto/) */
interface Window {
  CorpoContas?: ModCorpoContas;
  CorpoGuardar?: ModCorpoGuardar;
  CorpoSilhueta?: ModCorpoSilhueta;
  CorpoRecorte?: ModCorpoRecorte;
  CorpoCamera?: ModCorpoCamera;
  CorpoRede?: ModCorpoRede;
  CorpoFita?: ModCorpoFita;
  CorpoFoto?: ModCorpoFoto;
}
