// Recado do dia, perguntas na lupa e "o que o app aprendeu".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-01-05'; // segunda
const abrir = (perfil = {}, docs = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  const p = { ...base, nivel: 'int', dias: [1, 3, 5], hora: '07:00', ...perfil };
  app.estado(p, docs);
  return app;
};
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const treino = (d, o = {}) => ({
  ['treino-' + d]: {
    type: 'treino',
    kind: 'forca',
    date: d,
    ids: ['remada'],
    fb: 'bom',
    at: Date.parse(d + 'T20:40:00'),
    ...o,
  },
});
const varios = (n, o, passo = 2, ate = HOJE) =>
  Object.assign({}, ...Array.from({ length: n }, (_, i) => treino(soma(ate, -passo * (i + 1)), o)));
const sono = (h, d = HOJE, o = {}) => ({
  ['sono-' + d]: { type: 'sono', date: d, como: h < 6 ? 'mal' : 'bem', h, ...o },
});
const refeicoes = (n, nome, item, ate = HOJE) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [
      'ref-' + nome + i,
      { type: 'meal', name: nome, date: soma(ate, -i), items: [{ n: item, kcal: 1, p: 1 }] },
    ]),
  );

test('horário: 6 de 8 perto e 1 hora longe do plano', () => {
  const { Habitos } = abrir().M;
  const d = varios(8);
  assert.deepEqual({ ...Habitos.hora(d, '07:00', 40) }, { h: '20:00', perto: 8, de: 8 });
  assert.equal(Habitos.hora(varios(5), '07:00', 40), null);
  assert.equal(Habitos.hora(d, '19:30', 40), null);
  assert.ok(Habitos.hora(d, '19:00', 40));
  const salvoDepois = varios(8);
  for (const v of Object.values(salvoDepois)) v.at += 3 * 864e5;
  assert.equal(Habitos.hora(salvoDepois, '07:00', 40), null);
});

test('refeição de sempre: 5 em 14 dias, na mesma refeição, virando o ano', () => {
  const { Habitos } = abrir().M;
  const d = refeicoes(5, 'Almoço', 'Arroz', '2026-01-02');
  assert.equal(Habitos.prato(d, '2026-01-02', 'Almoço').n, 5);
  assert.equal(Habitos.prato(d, '2026-01-02', 'Jantar'), null);
  assert.equal(Habitos.prato(refeicoes(4, 'Almoço', 'Arroz'), HOJE, 'Almoço'), null);
  assert.equal(Habitos.prato(d, '2026-01-20', 'Almoço'), null);
  assert.equal(
    Habitos.prato({ x: { type: 'meal', name: 'Almoço', date: HOJE } }, HOJE, 'Almoço'),
    null,
  );
});

test('dia que mais falha: só depois de 6 semanas e com 2 ou menos', () => {
  const { Habitos } = abrir().M;
  const seg = Object.assign({}, ...[1, 2, 3, 4, 5, 6].map(i => treino(soma(HOJE, -7 * i))));
  assert.equal(Habitos.falha(seg, HOJE, [1, 3]).wd, 3);
  assert.equal(Habitos.falha(treino(soma(HOJE, -7)), HOJE, [1, 3]), null);
  const qua = [1, 2, 3].map(i => treino(soma(HOJE, -7 * i + 2)));
  assert.equal(Habitos.falha(Object.assign({}, seg, ...qua), HOJE, [1, 3]), null);
});

test('o que mais pesa: difícil 3 vezes nos últimos 6', () => {
  const { Habitos } = abrir().M;
  assert.equal(Habitos.pesa(varios(3, { fb: 'dificil', dif: ['remada'] })).id, 'remada');
  assert.equal(Habitos.pesa(varios(2, { fb: 'dificil', dif: ['remada'] })), null);
});

test('motivos aparecem só quando as séries mudam, e batem com doseDe', () => {
  const casos = [
    [{}, false],
    [sono(5), true],
    [sono(5, HOJE, { normal: 1 }), false],
    [{ ['humor-' + HOJE]: { type: 'humor', date: HOJE, v: 'cansado' } }, true],
    [varios(2, {}, 2, soma(HOJE, -20)), true],
  ];
  const normal = abrir().series(1, HOJE);
  for (const [docs, mudou] of casos) {
    const app = abrir({}, docs);
    const m = app.M.Motivos.hoje(HOJE);
    assert.equal(
      m.linhas.some(l => /menos séries/.test(l)),
      mudou,
      JSON.stringify(docs),
    );
    const agora = app.series(1, HOJE);
    assert.equal(
      agora.some((s, i) => s < normal[i]),
      mudou,
    );
  }
});

test('recado: sono na frente do horário, e sem dado não há frase', () => {
  assert.equal(abrir().M.RecadoDia.escolher(HOJE), null);
  const docs = { ...varios(8), ...sono(5) };
  const r = abrir({}, docs).M.RecadoDia.escolher(HOJE);
  assert.equal(r.id, 'sono');
  assert.match(r.t, /5 horas/);
  docs.memoria = { visto: { sono: HOJE, carta: HOJE }, nunca: ['ficaram'] };
  assert.equal(abrir({}, docs).M.RecadoDia.escolher(HOJE).id, 'hora');
  docs.memoria.nao = { hora: soma(HOJE, 1) };
  assert.notEqual(abrir({}, docs).M.RecadoDia.escolher(HOJE)?.id, 'hora');
  docs.memoria = { off: 1 };
  assert.equal(abrir({}, docs).M.RecadoDia.escolher(HOJE), null);
});

test('recado: dor por 14 dias, sem piada', () => {
  const com = d => abrir({}, treino(d, { fb: 'dor', dor: ['remada'] })).M.RecadoDia.escolher(HOJE);
  assert.equal(com(soma(HOJE, -14)).id, 'dor');
  assert.notEqual(com(soma(HOJE, -15))?.id, 'dor');
});

test('saúde: sem liberação só dor e sono; hipoglicemia não muda horário', () => {
  const docs = { ...varios(8), ...sono(5) };
  const bloq = abrir(
    { doe: ['cardio'], lib: '' },
    { ...docs, memoria: { visto: { sono: HOJE, carta: HOJE } } },
  );
  if (bloq.pf().care.block) assert.equal(bloq.M.RecadoDia.escolher(HOJE), null);
  else assert.fail('o perfil de teste deveria pedir liberação');
  const hipo = abrir({ doe: ['dm1'] }, { ...varios(8), memoria: { visto: { carta: HOJE } } });
  assert.notEqual(hipo.M.RecadoDia.escolher(HOJE)?.id, 'hora');
});

const PERGUNTAS = {
  porque: [
    'por que estou cansado',
    'porque to cansada',
    'pq to tao cansado',
    'por que ando sem energia',
    'qual o motivo do meu cansaço',
    'pq me sinto exausta',
    'por que estou tão sem pique',
    'pq to moido',
    'por que to sonolenta',
    'motivo de estar fraco',
  ],
  treinar: [
    'posso treinar hoje',
    'devo treinar hoje?',
    'da pra malhar hoje',
    'será que treino hoje',
    'vale a pena treinar hoje',
    'posso malhar',
    'hoje tem treino',
    'posso treinar agora',
    'devo malhar',
    'da pra treinar',
  ],
  semana: [
    'como foi minha semana',
    'como foi a semana',
    'como está minha semana',
    'resumo da semana',
    'balanço da semana',
    'retrospectiva da semana',
    'como estou indo',
    'como to indo',
    'como vou indo',
    'me conta como foi a semana',
  ],
  dormir: [
    'que horas devo dormir',
    'que horas vou deitar',
    'qual horário pra dormir',
    'hora de dormir hoje',
    'quando devo dormir',
    'quando deitar',
    'que horas eu durmo',
    'hora de ir pra cama',
    'que horas é pra deitar',
    'quando eu deito',
  ],
  mudou: [
    'Por que o treino mudou?',
    'pq o treino mudou',
    'porque o treino ta mais curto',
    'por que ta tao leve',
    'pq tem menos serie',
    'qual o motivo do treino diferente',
    'o treino mudou',
    'as series diminuiram',
    'porqe o trieno mudou',
    'pq meu treino encurtou',
  ],
  comer: [
    'O que eu como agora?',
    'oq eu como',
    'que que eu janto',
    'o que comer no almoço',
    'me da uma ideia de lanche',
    'sugestao de comida',
    'to com fome',
    'comer agora',
    'qual o rango de hoje',
    'o que eu como agroa',
  ],
  falta: [
    'Quanto falta hoje?',
    'oq falta hoje',
    'quanto falta de agua',
    'quantos copos faltam',
    'quanta proteina',
    'quantas calorias',
    'falta quanto pra meta',
    'ja bati a meta',
    'quanto resta hoje',
    'quanto flata hoje',
  ],
  quando: [
    'Quando treinei perna?',
    'quando foi que treinei peito',
    'ultima vez que treinei costas',
    'faz tempo que nao treino ombro',
    'quanto tempo que nao malhei perna',
    'quando fiz abdomen',
    'qdo treinei perna quando',
    'quando eu malhei braço',
    'quando treniei perna',
    'quando trabalhei gluteo',
  ],
  peso: [
    'Quanto peso usei na remada?',
    'quanto peguei no supino',
    'qual a carga da remada',
    'quantos kg usei',
    'qual peso do agachamento',
    'quanto levantei',
    'meu recorde no terra',
    'quanto usei de halter',
    'qual carga usei na puxada',
    'quanto pesso usei',
  ],
  proximo: [
    'Qual é o próximo treino?',
    'proximo treino',
    'qdo é o proximo treino',
    'quando vou treinar',
    'que dia tem treino',
    'qual dia vou malhar',
    'prox treino',
    'proxima vez de treino',
    'proximo treno',
    'quando é treino de novo',
  ],
  quinze: [
    'Só tenho 15 minutos',
    'tenho 10 min',
    'to com pouco tempo',
    'so uns minutinhos, tenho 15 minutos',
    'sem tempo hoje',
    'to na correria',
    'to com pressa',
    'treino rapido',
    'treino curto',
    'tenho 15 minutoz',
  ],
  cansado: [
    'Estou cansado',
    'to cansada',
    'to morto',
    'to acabado',
    'que cansaço',
    'to exausta',
    'sem energia hoje',
    'to so o po',
    'to quebrado',
    'estou canssado',
  ],
  dormi: [
    'Dormi mal',
    'dormi pouco',
    'dormi muito mal',
    'noite ruim',
    'meu sono foi pessimo',
    'nao dormi',
    'virei a noite',
    'tive insonia',
    'quase nada de sono',
    'dromi mal',
  ],
  sabe: [
    'O que você sabe de mim?',
    'oq vc sabe de mim',
    'o que voce aprendeu sobre mim',
    'o que o app sabe',
    'o que voce anotou de mim',
    'voce me conhece? o que sabe sobre mim',
    'o que vc guarda de mim',
    'oq o app aprendeu',
    'o que voce lembra de mim',
    'o que voce aprnedeu de mim',
  ],
  ia: [
    'Você é uma IA?',
    'vc é um robo',
    'voce é ia',
    'vc é inteligencia artificial',
    'tu é robo',
    'voce é humano',
    'vc é uma pessoa',
    'o app é chatgpt',
    'voce e uma i.a.',
    'vc é gente',
  ],
};
const FORA = [
  'supino',
  'remada',
  'arroz e feijao',
  'musica rock',
  'letras grandes',
  'backup',
  'lista de compras',
  'calendario',
  'lembretes',
  'tema claro',
  'agachamento',
  'panqueca de banana',
  'sons',
  'vibracao',
  'modo jogo',
  'foto de progresso',
  'relatorio do mes',
  'medidas',
  'cardapio',
  'mapa do corpo',
  'plano de 12 semanas',
  'ovo cozido',
  'frango grelhado',
  'cor do app',
  'apagar meus dados',
  'alongamento',
  'caminhada',
  'bom dia',
  'qual a capital do brasil',
  'obrigado',
];

test('10 jeitos de cada pergunta, com erro e gíria', () => {
  const { Perguntas } = abrir().M;
  assert.deepEqual(Object.keys(PERGUNTAS), [...Perguntas.IDS]);
  const erros = [];
  for (const [id, l] of Object.entries(PERGUNTAS))
    for (const t of l) if (!Perguntas.entender(t).ids.includes(id)) erros.push(id + ': ' + t);
  assert.deepEqual(erros, []);
});

test('30 frases fora do assunto não casam', () => {
  const { Perguntas } = abrir().M;
  assert.deepEqual(
    FORA.filter(t => Perguntas.entender(t).ids.length || Perguntas.entender(t).trava),
    [],
  );
});

test('travas vêm antes de qualquer pergunta', () => {
  const app = abrir();
  const { Perguntas, Respostas } = app.M;
  const risco = {
    mal: ['to com dor no peito', 'falta de ar no treino', 'quase desmaiei', 'to tonto e cansado'],
    remedio: ['qual a dose de insulina', 'posso tomar remedio', 'minha pressao', 'glicemia alta'],
    crise: [
      'me corto',
      'prefiro morrer',
      'queria estar morta',
      'nao vejo saída',
      'quero sumir',
      'quero me matar',
      'quero morrer',
      'vontade de me machucar',
      'nao quero mais viver',
    ],
  };
  for (const [trava, l] of Object.entries(risco))
    for (const t of l) {
      const e = Perguntas.entender(t);
      assert.equal(e.trava, trava, t);
      assert.equal(e.ids.length, 0, t);
    }
  assert.match(Respostas.trava({ trava: 'crise' }).linhas.join(' '), /188.*192/s);
  assert.doesNotMatch(JSON.stringify(Respostas.trava({ trava: 'remedio' })), /\d/);
  assert.equal(Perguntas.entender('posso comer camarão').trava, 'posso');
  assert.equal(Perguntas.entender('nao senti tontura').trava, undefined);
});

test('"posso comer": alergia vem antes dos números', () => {
  const { Perguntas, Respostas } = abrir({ temAlergia: 'sim', alergias: ['frutos'] }).M;
  const r = Respostas.trava(Perguntas.entender('posso comer camarão?'));
  assert.match(r.t, /alergia/);
  const s = Respostas.trava(Perguntas.entender('posso comer arroz'));
  assert.doesNotMatch(s.t, /alergia/);
  assert.doesNotMatch(JSON.stringify([r, s]), /não pode/i);
});

test('respostas respeitam quem não quer números e rim', () => {
  for (const id of abrir().M.Perguntas.IDS) assert.ok(abrir().M.Respostas.responder(id, '').t, id);
  const sem = abrir({ nums: 'nao' });
  for (const id of ['comer', 'falta'])
    assert.doesNotMatch(JSON.stringify(sem.M.Respostas.responder(id, '')), /kcal|prote/i);
  const rim = abrir({ doe: ['renal'] });
  assert.doesNotMatch(JSON.stringify(rim.M.Respostas.responder('falta', '')), /Prote/);
  assert.match(rim.M.Respostas.responder('comer', '').t, /rins/);
});

test('peso usado: última e maior carga', () => {
  const docs = Object.fromEntries(
    [16, 14].map((kg, i) => [
      'carga-' + i,
      { type: 'carga', id: 'remada', date: soma(HOJE, i - 3), kg, reps: 12, at: i },
    ]),
  );
  const r = abrir({}, docs).M.Respostas.responder('peso', 'quanto peso na remada');
  assert.match(r.t, /14 kg × 12/);
  assert.match(r.linhas.join(' '), /16 kg/);
});

test('frases: sem culpa, causa nem "deveria", e não repetem a de ontem', () => {
  const { Frases } = abrir().M;
  for (const [chave, l] of Object.entries(Frases.FRASES)) {
    assert.ok(l.length >= 7, chave);
    for (const t of l) assert.doesNotMatch(t, /culpa|causa|deveria|preguiça|gord/i);
    assert.notEqual(Frases.dizer(chave, '2026-12-31', {}), Frases.dizer(chave, '2027-01-01', {}));
  }
});

test('sem liberação: nenhum convite a treinar, nem "treino normal"', () => {
  const app = abrir({ doe: ['cardio'], lib: '' }, sono(5));
  const r = app.M.RecadoDia.escolher(HOJE);
  assert.equal([...(r?.b || [])].filter(b => ['treino', 'normal'].includes(b.a)).length, 0);
  assert.equal(app.M.Respostas.responder('mudou', '').b.length, 0);
});

test('recado de horário: no máximo 1 vez por semana', () => {
  const com = d =>
    abrir(
      {},
      { ...varios(8), memoria: { horaVista: d, visto: { carta: HOJE }, nunca: ['ficaram'] } },
    ).M.RecadoDia.escolher(HOJE);
  assert.notEqual(com(soma(HOJE, -1))?.id, 'hora');
  assert.equal(com(soma(HOJE, -7)).id, 'hora');
});
