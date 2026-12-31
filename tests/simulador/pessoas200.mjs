// 200 pessoas inventadas, montadas por sorteio de semente fixa. Nenhuma é real.
// Idade, doença, remédio, alergia, dieta, rotina e hábitos variam; a lista é sempre a mesma.
import * as base from './um-ano-pessoa.mjs';
import { p } from './pessoas.mjs';

let s = 200;
const rnd = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const um = l => l[Math.floor(rnd() * l.length)];
const chance = x => rnd() < x;
const entre = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const alguns = (l, n) => {
  const r = [...l];
  return Array.from(
    { length: Math.min(n, r.length) },
    () => r.splice(entre(0, r.length - 1), 1)[0],
  );
};

const NOMES_F = ['Ana', 'Beatriz', 'Cida', 'Dalva', 'Elisa', 'Flávia', 'Glória', 'Helena', 'Iara'];
const NOMES_M = ['André', 'Bruno', 'Caio', 'Davi', 'Edson', 'Fábio', 'Gil', 'Hugo', 'Ivo'];
const DOENCAS = ['predm', 'dm2', 'dm1', 'has', 'dislip', 'cardio', 'renal', 'gest', 'ta', 'outra'];
const ALERGIAS = ['leite', 'ovo', 'gluten', 'peixe', 'frutos', 'amendoim', 'castanha', 'soja'];
ALERGIAS.push('gergelim');
const OUTRAS = ['kiwi', 'banana', 'tomate', 'milho', 'mandioca', 'abacate', 'feijão', 'frango'];
const REMEDIOS = {
  predm: ['metf'],
  dm2: ['metf', 'sulf', 'sglt2', 'glp1', 'insulina'],
  dm1: ['insulina'],
  has: ['antih', 'diur', 'betab'],
  dislip: ['estatina'],
  cardio: ['betab', 'estatina', 'antih', 'diur'],
};
const EQUIP = ['halteres', 'elastico', 'barra', 'esteira', 'bike', 'colchonete', 'banco'];
const JORNADAS = [
  null,
  ['08:00', '17:00'],
  ['06:00', '14:00'],
  ['13:00', '22:00'],
  ['22:00', '06:00'],
  ['09:00', '19:00'],
  ['07:00', '12:30'],
];
const HORAS = ['06:00', '07:00', '08:00', '12:00', '17:30', '18:30', '19:30', '21:00'];
const FRASES = [
  'amanhã vou viajar',
  'meu joelho está doendo',
  'estou com gripe',
  'sábado tem churrasco',
  'minhas costas doem',
  'estou com tontura',
  'meu ombro está doendo',
  'quero conseguir correr 5 km',
  'sexta tem festa',
  'dormi mal essa semana',
  'estou de férias',
  'mudei de horário no trabalho',
  'descobri que estou grávida',
  'o médico disse que estou com pressão alta',
];
const sai = (ini, dias) =>
  new Date(Date.parse(ini + 'T12:00Z') + dias * 864e5).toISOString().slice(0, 10);

function uma(i) {
  const sexo = chance(0.55) ? 'f' : 'm';
  /* uma em cada dez é menor de idade, duas em cada dez têm 60 ou mais */
  const idade = i % 10 == 0 ? entre(12, 17) : i % 10 < 3 ? entre(60, 92) : entre(18, 59);
  const altura = sexo == 'm' ? entre(158, 198) : entre(145, 182);
  const imc = um([17, 19, 22, 24, 27, 30, 33, 38, 45]);
  const peso = Math.round(imc * (altura / 100) ** 2);
  /* cada doença aparece várias vezes; metade das pessoas não tem nenhuma */
  const doe = chance(0.5) ? [DOENCAS[i % DOENCAS.length]] : [];
  if (doe.length && chance(0.35)) doe.push(um(DOENCAS));
  const doencas = [...new Set(doe)].filter(
    d => d != 'gest' || (sexo == 'f' && idade >= 16 && idade <= 45),
  );
  if (doencas.includes('dm1'))
    doencas.splice(0, 9, ...doencas.filter(d => !/^(pre)?dm2?$/.test(d)));
  const rem = [
    ...new Set(doencas.flatMap(d => (REMEDIOS[d] ? alguns(REMEDIOS[d], entre(0, 2)) : []))),
  ];
  const alergias = chance(0.3) ? [ALERGIAS[i % ALERGIAS.length]] : [];
  if (alergias.length && chance(0.4)) alergias.push(um(ALERGIAS));
  const outra = chance(0.06) ? alguns(OUTRAS, entre(1, 2)).join(', ') : '';
  const temAlergia = alergias.length || outra ? 'sim' : 'nao';
  const dieta = chance(0.25) ? alguns(['v', 'e', 'g', 'l'], chance(0.3) ? 2 : 1) : [];
  const local = um(['casa', 'casa', 'academia', 'ambos']);
  const jornada = um(JORNADAS);
  const noite = jornada?.[0] == '22:00';
  const dias = alguns([0, 1, 2, 3, 4, 5, 6], entre(2, 5)).sort();
  const horaPerfil = um(HORAS);
  const horaReal = um(HORAS);
  const nivel = um(['ini', 'ini', 'int', 'adv']);
  const lim = chance(0.22) ? alguns(['joelho', 'coluna', 'ombro'], entre(1, 2)) : [];

  const perfil = {
    sexo,
    idade: String(idade),
    altura: String(altura),
    peso: String(peso),
    cintura: chance(0.5) ? String(Math.round(altura * (0.35 + imc / 100))) : '',
    obj: um(['emagrecer', 'emagrecer', 'saude', 'musculo', 'naosei']),
    nivel,
    hist: um(['nunca', '6m', 'pouco', 'ativo']),
    trab: um(['', 'sentado', 'pe', 'pesado']),
    local,
    eqcasa: alguns(EQUIP, chance(0.4) ? 0 : entre(1, 3)),
    dias,
    hora: horaPerfil,
    lim,
    doe: doencas,
    outra: doencas.includes('outra')
      ? um(['artrose', 'hipotireoidismo', 'asma', 'labirintite'])
      : '',
    rem,
    gi: rem.includes('glp1') || rem.includes('metf') ? alguns(['enjoo', 'preso', 'solto'], 1) : [],
    lib: doencas.length ? um(['sim', 'sim', 'sim', 'nao']) : '',
    temAlergia,
    alergias,
    alergiaOutra: outra,
    dieta,
    gasto: um(['eco', 'medio', 'livre']),
    regiao: um(['', 'n', 'ne', 'co', 'se', 'sul']),
    estilo: um(['comum', 'novo']),
    nums: chance(0.12) ? 'nao' : 'sim',
    supl: chance(0.15) ? alguns(['whey', 'creatina'], entre(1, 2)) : [],
    refeicoes: chance(0.15) ? alguns(['0', '1', '2', '3'], 3).sort() : ['0', '1', '2', '3'],
    compromissos: jornada
      ? [{ n: 'Trabalho', de: jornada[0], ate: jornada[1], dias: [1, 2, 3, 4, 5] }]
      : [],
    ...(noite ? { hacorda: '14:00', hdorme: '07:30', hcafe: '15:00', halm: '18:30' } : {}),
    ...(noite ? { hlan: '01:00', hjan: '04:00' } : {}),
  };

  const meio = um(HORAS);
  /* o que ela anota é o que ela pode comer: o app só repete o que ouviu */
  const restrita = temAlergia == 'sim' || dieta.length;
  const verdade = {
    ...(restrita ? { cafeItem: 'Fruta da casa', outra: 'Prato da casa' } : {}),
    ...(restrita || chance(0.5) ? { naoCome: null } : {}),
    treino: [
      { ate: entre(2, 5), hora: horaPerfil },
      { ate: 8, hora: horaReal },
      { ate: 12, hora: meio },
    ],
    faz: {
      outro: um([0.2, 0.5, 0.75, 0.9, 0.95]),
      [um(dias)]: 0.2,
    },
    noiteRuim: { 1: rnd() * 0.8, outro: um([0.05, 0.15, 0.4, 0.7]) },
    cansada: { 5: rnd() * 0.7, outro: um([0.05, 0.2, 0.45]) },
    esquece: um([0.05, 0.18, 0.4, 0.6]),
    copos: um([
      [0, 1],
      [2, 4],
      [5, 8],
      [9, 12],
    ]),
    dorJoelho: um([0, 0.05, 0.2]),
    naoGosta: chance(0.6) ? alguns(['pranchaj', 'cadeira', 'ponte', 'remada'], entre(1, 2)) : [],
    gosta: chance(0.5) ? alguns(['parede', 'panturrilha', 'perdigueiro'], entre(1, 2)) : [],
  };

  const paradas = chance(0.25);
  const periodos = paradas
    ? Array.from({ length: entre(1, 3) }, (_, k) => {
        const de = sai(base.INICIO, k * 110 + entre(10, 60));
        return { nome: `parada ${k}`, de, ate: sai(de, entre(8, 45)), parada: true, treina: 0 };
      })
    : base.PERIODOS;
  const conta = {};
  for (let k = entre(2, 8); k > 0; k--) conta[sai(base.INICIO, entre(1, 362))] = um(FRASES);

  const quem = sexo == 'f' ? um(NOMES_F) : um(NOMES_M);
  const resumo = [doencas.join('+'), temAlergia == 'sim' ? 'alergia' : '', dieta.join('+')];
  if (noite) resumo.push('noite');
  const rotulo = `${quem}, ${idade}, nº ${i} ${resumo.filter(Boolean).join(' ')}`.trim();
  return p(rotulo, perfil, verdade, { periodos, conta });
}

export const PESSOAS = Array.from({ length: 200 }, (_, i) => uma(i));
