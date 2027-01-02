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
  /** por que o dia tem menos séries */
  cortes?: string[];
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
  /** zerado quando o treino foi fácil */
  d?: number;
}

/** Um dia do plano: forca, caminhada ou descanso, com o treino (A ou B) ou os minutos. */
interface DiaPlano {
  k: string;
  v?: string;
  min?: number;
  movido?: number;
}

/** Onde o corpo fica preso ao cenário: junta (h, k, f ou sh), x e y no desenho. */
type Pino = [string, number, number];

/** Uma pose do boneco: ângulos em graus de cada parte (app/figuras/). */
interface Pose {
  /** tronco, e a cabeça quando é diferente */
  t: number;
  hd?: number;
  /** braço e antebraço; 2 = os de trás */
  a?: number;
  b?: number;
  a2?: number;
  b2?: number;
  /** coxa e canela */
  h?: number;
  s?: number;
  h2?: number;
  s2?: number;
  /** pés */
  fa?: number;
  fa2?: number;
  /** pontos presos no lugar */
  foot?: number[];
  foot2?: number[];
  pin?: Pino;
  /** encurtamento de braço e perna que abrem para o lado */
  cu?: number;
  cu2?: number;
  cb?: number;
  cp2?: number;
  /** afastamento extra da perna e do braço de trás */
  lz2?: number;
  az2?: number;
}

/** Um exercício de EX: textos e as poses do boneco. */
interface Exercicio {
  /** nome */
  n: string;
  /** músculos */
  m: string;
  /** poses, na ordem do movimento */
  k: Pose[];
  /** passo a passo */
  s: string[];
  /** erro comum */
  e: string;
  /** versão mais leve */
  l: string;
  /** versão mais difícil */
  d?: string;
  /** um lado de cada vez */
  side?: number;
  /** conta segundos, não repetições */
  time?: number;
  /** milissegundos de cada pose */
  ms?: number;
  /** aparelho pronto: mat, chair, bench, wall, stool, low ou press */
  prop?: string;
  /** aparelho próprio do exercício */
  apar?: (f: FerramentasDesenho) => void;
  cable?: number[];
  /* aparelho de musculação sem cabo desenhado (cadeira extensora e flexora) */
  maquina?: number;
  /** vista de início, em graus */
  giro?: number;
  /** mãos e pés presos em todas as poses */
  hand?: number[];
  hand2?: number[];
  foot?: number[];
  foot2?: number[];
  pin?: Pino;
  /** pesos nas mãos; um: numa mão só (1) ou o mesmo nas duas ('meio') */
  w?: number;
  um?: string | number;
  /** afastamento de cotovelo, mão, joelho e pé, por pose */
  abre?: number[][];
  /** barra do levantamento terra (entrada) */
  terra?: boolean;
  liso?: number;
  volta?: number;
  toca?: number;
  alto?: number;
  apoia?: string;
}

/** O que o filtro de aparelhos e de limitações precisa saber de um exercício. */
interface InfoExercicio {
  nivel: number;
  /** letras dos músculos */
  musc: string;
  /** aparelhos */
  eq: string[];
  /** limitações que tiram o exercício */
  evitar: string[];
  abre?: number[][];
}

/** Como desenhar as peças de um aparelho, no 2D e no 3D. */
interface FerramentasDesenho {
  barra: (a: number[], b: number[], w?: number, cor?: string) => void;
  par: (x1: number, y1: number, x2: number, y2: number, w: number, z?: number) => void;
  placa: (pts: number[][], cor: string, d?: number, op?: number) => void;
  banco: (x1: number, x2: number, y: number, z?: number) => void;
  /** cor do que fica longe e dos contornos */
  G: string;
  K: string;
}

/** Um alimento de FOOD: nome, kcal e proteína em 100 g, medida caseira e gramas dela. */
type Alimento = [string, number, number, string, number, ...any[]];

/** Um prato do cardápio: nome, kcal, proteína, etiquetas, ingredientes e o resto. */
type Prato = [string, number, number, string, string, ...any[]];

// Só existem em alguns navegadores.
interface Navigator {
  connection?: EventTarget & { type?: string; saveData?: boolean };
  deviceMemory: number;
  standalone: boolean;
  audioSession?: { type: string };
}

interface Element {
  content: string;
  hash: string;
}
