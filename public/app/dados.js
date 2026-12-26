/* ---------- Dados ---------- */
const DEF = {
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
  rotina: '',
  sono: '',
  acad: [],
  eqcasa: [],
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
  doe: [],
  outra: '',
  rem: [],
  semrem: [],
  refeicoes: ['0', '1', '2', '3'],
  outrem: '',
  gi: [],
  lib: '',
  lesao: '',
  food: {},
  ok: [],
  troca: {},
  zera: {},
  plano: null,
  manual: null,
  fora: [],
  depois: [],
  hcafe: '07:00',
  halm: '12:30',
  hlan: '16:00',
  hjan: '19:30',
  hdorme: '23:00',
  hacorda: '',
  planoSono: null,
  gasto: 'medio',
  estilo: 'comum',
  nivel: 'ini',
  /* como é o dia fora do treino: '', sentado, pe ou pesado */
  trab: '',
  /* correção da meta pelo peso: { obj, date, kcal } */
  ajuste: null,
  /* Minha rotina: horários ocupados e refeições fixas ou impossíveis (rotina.js) */
  compromissos: [],
  refrotina: [],
  dias: [1, 3, 5],
  hora: '18:30',
  lim: [],
  dieta: [],
  evitar: '',
  nums: 'sim',
};
let prof = null,
  docs = {},
  col = null,
  status = 'load',
  loaded = false,
  sel = new Date().getDay(),
  tab = 'exercicio',
  scan = null,
  sample = null,
  sampleState = 'load',
  menuPick = [0, 0, 0, 0],
  dirty = false;
const imc = p => (+p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0);
const doencas = p => (p.sexo == 'm' ? p.doe.filter(x => x != 'gest') : p.doe);
const base = () => {
  const p = { ...DEF, ...(prof || {}) };
  if (p.saude == 'sim' && !p.doe.length) p.doe = ['outra'];
  /* gravidez e amamentação não valem no perfil masculino; o dado salvo fica como estava */
  p.doe = doencas(p);
  return p;
};
/* Sem as respostas de saúde (boas-vindas puladas ou perfil vazio), o app sugere só o mais leve */
const pend = p => !p.idade || !!p.pendente,
  LEVE = ['marcha', 'cadeira', 'parede', 'panturrilha'];
const pf = () => {
  const p = base(),
    c = (p.care = care(p));
  p.prioridade = window.Musculos?.prioridade(p) || [];
  if (c.d.ta || (+p.idade && +p.idade < 18)) p.nums = 'nao';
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
