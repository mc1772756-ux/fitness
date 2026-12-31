// A entrada com seis perfis (public/entrada/).

type IdPerfil = 'iniciante' | 'saude' | 'musculo' | 'peso' | 'forca' | 'corredor';

/** Uma pergunta: o campo do Perfil e as opções, com o texto e o valor guardado. */
interface PerguntaEntrada {
  /** campo do Perfil que a resposta grava */
  id: string;
  t: string;
  /** [texto, valor guardado, o que muda no app] */
  o: [string, string, string][];
}

interface PerfilEntrada {
  id: IdPerfil;
  nome: string;
  curto: string;
  /** cor de fundo e do texto por cima dela */
  cor: string;
  on: string;
  /** cores do boneco: pele, cabelo e camiseta */
  pele: string;
  cabelo: string;
  camisa: string;
  peca: 'camiseta' | 'regata' | 'sem';
  /** quanto os músculos aparecem */
  marca: number;
  /** graus de giro do boneco e exercício do desenho simples (sem 3D) */
  giro: number;
  figura: string;
  linha: string;
  treino: string;
  comida: string;
  /** exercícios das cartas "Gosto ou não gosto" */
  exs: string[];
  perguntas: PerguntaEntrada[];
}

interface HoraRotina {
  n:
    | 'Acordar'
    | 'Café'
    | 'Almoço'
    | 'Lanche'
    | 'Jantar'
    | 'Dormir'
    | 'Ocupado desde'
    | 'Ocupado até';
  h: string;
}

/** O que a pessoa respondeu até agora na entrada. */
interface RascunhoEntrada {
  perfil: IdPerfil | '';
  sexo: string;
  nome: string;
  idade: string;
  peso: string;
  altura: string;
  /** '', nao ou sim */
  tem: string;
  doe: string[];
  rem: string[];
  lim: string[];
  temAlergia: string;
  alergias: string[];
  alergiaOutra: string;
  ok: boolean;
  resp: Record<string, string>;
  frase: string;
  horas: HoraRotina[] | null;
  /** comida ou exercício: 1 gosto, -1 não gosto, 0 tanto faz */
  comida: Record<string, number>;
  treino: Record<string, number>;
}

interface Cuidados {
  /** treino só depois da liberação */
  trava: boolean;
  /** sem meta de peso nem corte de comida */
  semMeta: boolean;
  /** saúde marcada: frases calmas, sem ironia */
  calmo: boolean;
  textos: string[];
}

interface ModEntradaPerfis {
  LISTA: PerfilEntrada[];
  achar: (id: string) => PerfilEntrada | undefined;
  /** [campo da comida, nome, ingredientes do desenho] */
  COMIDAS: [string, string, string][];
}

interface ModEntradaRegras {
  novo: () => RascunhoEntrada;
  cuidados: (d: RascunhoEntrada) => Cuidados;
  perguntas: (d: RascunhoEntrada) => PerguntaEntrada[];
  /** o Perfil a gravar; saude = a parte de saúde já foi respondida */
  respostas: (d: RascunhoEntrada, saude: boolean) => Partial<Perfil>;
  erroCorpo: (d: RascunhoEntrada) => string;
  erroSaude: (d: RascunhoEntrada) => string;
  /** o que muda ao escolher o perfil depois, sem apagar resposta dada */
  trocar: (p: Perfil, d: RascunhoEntrada) => Partial<Perfil>;
  barra: (d: RascunhoEntrada) => number;
}

interface ModEntradaRotina {
  ler: (texto: string) => HoraRotina[];
  treino: (horas: HoraRotina[], minutos: number) => string;
  campos: (horas: HoraRotina[], minutos: number) => Partial<Perfil>;
}

interface PedidoPalco {
  perfil: PerfilEntrada;
  sexo: string;
  /** graus */
  giro: () => number;
  /** enquadramento: [x, y, largura, altura] */
  caixa?: Caixa;
  vivo?: boolean;
  t?: number;
}

interface ModEntradaPalco {
  /** desenha o boneco do perfil na tela; false = sem 3D neste aparelho */
  mostrar: (tela: HTMLCanvasElement, o: PedidoPalco) => Promise<boolean>;
  parar: () => void;
  soltar: () => void;
}

interface ModEntradaMovimentos {
  CICLO: Record<IdPerfil, number>;
  postura: (c: Esqueleto3D, perfil: IdPerfil, tempo: number, p: CorpoCarregado) => Pegada3D[];
}

interface ModEntradaGosto {
  abrir: (
    onde: HTMLElement,
    d: RascunhoEntrada,
    exercicios: string[],
    falar: (texto: string) => void,
    fim: () => void,
  ) => void;
}

interface ModEntradaDia {
  pintar: () => void;
}

/** O que as telas da entrada recebem de entrada/tela.ts. */
interface CtxEntrada {
  d: RascunhoEntrada;
  /** perfil que aparece na tela (d.perfil fica vazio até a pessoa escolher) */
  ver: IdPerfil;
  /** frase da faixa, que também atualiza a barra */
  falar: (texto: string) => void;
}

interface ModEntradaEscolha {
  montar: (onde: HTMLElement, c: CtxEntrada) => void;
  /** o desenho de um perfil: 3D, ou o desenho simples se o aparelho não abrir */
  boneco: (tela: HTMLCanvasElement, perfil: PerfilEntrada, o: Omit<PedidoPalco, 'perfil'>) => void;
}

interface ModEntradaPassos {
  corpo: () => string;
  saude: () => string;
  /** acerta o que muda conforme as respostas de saúde e sexo */
  vigiarSaude: (form: HTMLFormElement, c: CtxEntrada) => void;
  foco: (onde: HTMLElement, c: CtxEntrada) => void;
  rotina: (onde: HTMLElement, c: CtxEntrada, mudou: () => void) => void;
  pronto: (onde: HTMLElement, c: CtxEntrada) => void;
  mudancas: (onde: HTMLElement, o: Partial<Perfil>) => void;
}
