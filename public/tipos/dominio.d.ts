// Os dados principais do app. Quem usa: quase todos os arquivos.

/** O que a pessoa respondeu no Perfil (DEF, em app/dados.ts), mais o que o app calcula. */
type Perfil = Omit<typeof DEF, 'peso' | 'altura' | 'idade' | 'cintura'> & {
  // digitados como texto e usados em contas
  peso: any;
  altura: any;
  idade: any;
  cintura: any;
  /** cuidados de saúde, de care() */
  care: ReturnType<typeof care>;
  /** partes do corpo com prioridade, de musculos.ts */
  prioridade?: string[];
  /** faltam respostas de saúde: o app sugere só o mais leve */
  pend?: boolean;
  /** o objetivo foi sugerido pelo app */
  sug?: number;
  saude?: string;
  parto?: string;
  sinais?: string;
  piora?: string;
  [extra: string]: any;
};

/** Um item do diário (docs): treino, refeição, peso, sono, dor... O campo type diz qual. */
interface Registro {
  type: string;
  /** dia, como 2026-12-26 */
  date?: string;
  /** hora em que foi salvo, em milissegundos */
  at?: number;
  [campo: string]: any;
}

/** Quanto fazer de um exercício, de doseDe(). */
interface Dose {
  sets: number;
  reps: number;
  sec: number;
  /** descanso, em segundos */
  rest: number;
  st?: number;
}

/** O degrau de um exercício, de evoluir(). */
interface Grau {
  /** 0 a 4 */
  st: number;
  /** treinos fáceis seguidos */
  f: number;
  dor: boolean;
  /** dia do último treino */
  ult: string;
  al?: boolean;
  [extra: string]: any;
}

/** Um dia do plano: forca, caminhada ou descanso, com o treino (A ou B) ou os minutos. */
interface DiaPlano {
  k: string;
  v?: string;
  min?: number;
  movido?: number;
}

/** Um exercício de EX: textos e as poses do boneco. */
interface Exercicio {
  /** nome */
  n: string;
  /** músculos */
  m: string;
  /** poses, na ordem do movimento */
  k: any[];
  /** passo a passo */
  s: string[];
  /** erro comum */
  e: string;
  /** versão mais leve */
  l: string;
  [campo: string]: any;
}

/** Um alimento de FOOD: nome, kcal e proteína em 100 g, medida caseira e gramas dela. */
type Alimento = [string, number, number, string, number, ...any[]];

/** Um prato do cardápio: nome, kcal, proteína, etiquetas, ingredientes e o resto. */
type Prato = [string, number, number, string, string, ...any[]];

// Só existem em alguns navegadores.
interface Navigator {
  connection: any;
  deviceMemory: number;
  standalone: boolean;
  audioSession: any;
}

interface Element {
  content: any;
  hash: string;
}
