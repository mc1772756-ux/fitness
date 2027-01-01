/* ---------- Dados ---------- */
const DEF = {
  nome: '',
  /* a entrada com seis perfis (entrada/) */
  perfilEntrada: '',
  perfilEm: '',
  tempo: '',
  proximo: '',
  dificil: '',
  cuidar: '',
  mov: '',
  cintura: '',
  magra: '',
  braco: '',
  coxa: '',
  panturrilha: '',
  pendente: '',
  /* vazio até a pessoa informar: as contas usam o valor mais baixo, o feminino */
  sexo: '',
  /* refinamento do objetivo (opcional; ver foco.js) */
  obj2: '',
  foco: '',
  ritmo: '',
  prazo: '',
  prazoIni: '',
  idade: '',
  peso: '',
  altura: '',
  obj: 'naosei',
  local: 'ambos',
  meta: 'app',
  regiao: '',
  orc: '',
  mkcal: '',
  mprot: '',
  magua: '',
  hist: '',
  sono: '',
  /* whey e creatina: o que a pessoa toma e quando respondeu */
  supl: [] as string[],
  suplVisto: '',
  acad: [] as string[],
  eqcasa: [] as string[],
  /* quilos dos halteres de casa, como '2 4 6' (app/carga-inicial.ts) */
  pesos: '',
  eqacad: [
    'halteres',
    'banco',
    'legpress',
    'extensora',
    'flexora',
    'puxada',
    'remadacabo',
    'esteira',
    'bike',
  ],
  doe: [] as string[],
  outra: '',
  rem: [] as string[],
  semrem: [] as string[],
  refeicoes: ['0', '1', '2', '3'],
  outrem: '',
  gi: [] as string[],
  lib: '',
  lesao: '',
  food: {} as Record<string, number>,
  ok: [] as string[],
  troca: {} as Record<string, string>,
  zera: {} as Record<string, number>,
  plano: null as { ini: string } | null,
  manual: null as TreinoManual | null,
  /* treinos recebidos por QR ou link (compartilhar/) */
  recebidos: [] as TreinoRecebido[],
  fora: [] as string[],
  gosta: [] as string[],
  depois: [] as string[],
  hcafe: '07:00',
  halm: '12:30',
  hlan: '16:00',
  hjan: '19:30',
  hdorme: '23:00',
  hacorda: '',
  planoSono: null as PlanoDeSono | null,
  gasto: 'medio',
  estilo: 'comum',
  nivel: 'ini',
  /* como é o dia fora do treino: '', sentado, pe ou pesado */
  trab: '',
  /* correção da meta pelo peso: { obj, date, kcal } */
  ajuste: null as AjusteMeta | null,
  /* Minha rotina: horários ocupados e refeições fixas ou impossíveis (rotina.js) */
  compromissos: [] as Compromisso[],
  refrotina: [] as RefeicaoFixa[],
  dias: [1, 3, 5],
  hora: '18:30',
  lim: [] as string[],
  dieta: [] as string[],
  evitar: '',
  /* '', nao ou sim: alergia é bloqueio total (cardapio/alergia.ts) */
  temAlergia: '',
  alergias: [] as string[],
  alergiaOutra: '',
  nums: 'sim',
};
// null até a pessoa salvar o perfil ou os dados carregarem
let prof: Perfil | null = null,
  docs: Record<string, Registro> = {},
  col: any = null,
  // @ts-expect-error o navegador também tem um status, que o app não usa
  status = 'load',
  loaded = false,
  sel = new Date().getDay(),
  tab = 'inicio',
  scan: AnalisePrato | null = null,
  sample = null as Analisador | null,
  sampleState = 'load',
  menuPick = [0, 0, 0, 0],
  dirty = false;
const imc = (p: Perfil) => (+p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0);
const doencas = (p: Perfil) => (p.sexo == 'm' ? p.doe.filter(x => x != 'gest') : p.doe);
const base = () => {
  const p: Perfil = { ...DEF, ...(prof || {}) } as Perfil;
  if (p.saude == 'sim' && !p.doe.length) p.doe = ['outra'];
  /* gravidez e amamentação não valem no perfil masculino; o dado salvo fica como estava */
  p.doe = doencas(p);
  return p;
};
/* Sem as respostas de saúde (boas-vindas puladas ou perfil vazio), o app sugere só o mais leve */
const pend = (p: Perfil) => !p.idade || !!p.pendente,
  LEVE = ['marcha', 'cadeira', 'parede', 'panturrilha'];
const pf = () => {
  const p = base(),
    c = (p.care = care(p));
  p.prioridade = window.Musculos?.prioridade(p) || [];
  /* gestação e amamentação também não veem calorias, proteína nem peso */
  if (c.d.ta || c.d.gest || (+p.idade && +p.idade < 18)) p.nums = 'nao';
  if (c.d.ta || c.d.gest) p.obj = 'saude';
  if (['nunca', '6m'].includes(p.hist) || +p.idade >= 70 || imc(p) >= 40) p.nivel = 'ini';
  p.pend = pend(p);
  if (p.pend) {
    p.nivel = 'ini';
    p.sug = 1;
    p.obj = 'saude';
  }
  if (p.obj == 'emagrecer' && ((+p.idade && +p.idade < 18) || (imc(p) && imc(p) < 18.5)))
    p.obj = 'saude';
  if (p.obj == 'naosei') {
    const b = imc(p);
    p.sug = 1;
    p.obj =
      !b || +p.idade < 18 || c.noGoal
        ? 'saude'
        : b >= 25
          ? 'emagrecer'
          : b < 18.5
            ? 'musculo'
            : 'saude';
  }
  window.Foco?.aplicar(p, docs);
  return p;
};
