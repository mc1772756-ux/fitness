// Cérebro único, replanejar e aprender o que funciona.
process.env.TZ = 'America/Sao_Paulo';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-01-05'; // segunda
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const abrir = (perfil = {}, docs = {}, hora = '12:00') => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
    ponte: `Object.assign(globalThis.__app, {
      C: window.Cerebro, R: window.CerebroRegras, P: window.Replano, K: window.Conselhos,
      M: window.RecadoDia, hora: d => horaTreino(D8(d).getDay(), 30, d)?.h,
      docs: () => docs, pfDia: d => pfDia(d), pronto: () => { loaded = true; } });`,
  });
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: ['sim'] };
  const p = {
    ...base,
    nivel: 'int',
    dias: [1, 3, 5],
    hora: '18:00',
    hacorda: '07:00',
    hdorme: '23:00',
  };
  app.estado({ ...p, ...perfil }, docs);
  app.relogio(Date.parse(`${HOJE}T${hora}:00-03:00`));
  app.pronto();
  return app;
};
const decisao = (o = {}) => ({
  treino: { nivel: 'normal', h: '18:00', feito: false, min: 30 },
  deitar: '23:00',
  doente: false,
  replanejado: false,
  ...o,
});
const nivel = n => decisao({ treino: { nivel: n, feito: false, min: 30 } });

test('choques C1 a C6', () => {
  const { R } = abrir();
  for (const id of ['ajuste', 'evolucao', 'carga']) {
    assert.equal(R.aceita(id, nivel('normal')), true);
    for (const n of ['leve', 'curto', 'nada']) assert.equal(R.aceita(id, nivel(n)), false, id + n);
  }
  for (const id of ['planob', 'volta', 'parecido']) {
    assert.equal(R.aceita(id, nivel('leve')), true);
    assert.equal(R.aceita(id, nivel('nada')), false);
    assert.equal(R.aceita(id, decisao({ replanejado: true })), false);
  }
  assert.equal(R.aceita('antes', nivel('leve'), { paraHoje: true }), false);
  assert.equal(R.aceita('antes', nivel('leve'), { paraHoje: false }), true);
  assert.equal(R.aceita('brecha', nivel('normal'), { paraHoje: true }), true);
  const hora = h => ({ h, acorda: '07:00', duracao: 30 });
  assert.equal(R.aceita('hora', decisao(), hora('21:30')), true);
  assert.equal(R.aceita('hora', decisao(), hora('21:45')), false);
  assert.equal(R.aceita('planob', decisao({ doente: true })), false);
  assert.equal(R.aceita('carga', decisao({ treino: { nivel: 'normal', feito: true } })), false);
});

test('quem deita depois da meia-noite ou dorme de dia', () => {
  const { R } = abrir();
  assert.equal(R.cabe('23:00', 30, '12:00', '02:00'), true);
  assert.equal(R.cabe('00:45', 30, '12:00', '02:00'), false);
  assert.equal(R.cabe('22:00', 30, '18:00', '10:00'), true);
});

test('o dia decidido: nível, descanso, doença, bloqueio', () => {
  assert.equal(abrir().C.hoje().treino.nivel, 'normal');
  const sono = { ['sono-' + HOJE]: { type: 'sono', date: HOJE, como: 'mal', h: 4 } };
  const leve = abrir({}, sono).C.hoje();
  assert.equal(leve.treino.nivel, 'leve');
  assert.ok(leve.motivos.length && leve.motivos.length <= 3);
  const folga = { ['dia-' + HOJE]: { type: 'dia', date: HOJE, k: 'descanso' } };
  assert.equal(abrir({}, folga).C.hoje().treino.nivel, 'nada');
  const doente = { e: { type: 'evento', date: HOJE, ate: HOJE, tipo: 'doente', palavra: 'gripe' } };
  assert.equal(abrir({}, doente).C.hoje().treino.nivel, 'nada');
  assert.equal(abrir({ pendente: '1', doe: ['cardio'], ok: [] }).C.hoje().treino.nivel, 'nada');
});

test('refeição sem anotação fica atrasada, nunca pulada; transtorno alimentar não pergunta', () => {
  const r = abrir({}, {}, '16:00').C.hoje().refeicoes;
  assert.ok(r.some(x => x.estado == 'atrasada'));
  assert.ok(!r.some(x => x.estado == 'pulada'));
  const ta = abrir({ doe: ['ta'] }, {}, '16:00').C.hoje().refeicoes;
  assert.ok(!ta.some(x => x.estado == 'atrasada'));
});

test('um teste de 7 dias por vez, de qualquer fonte', () => {
  const casos = [
    [{ recomeco: { meta: 'agua', ini: soma(HOJE, -2) } }, 'recomeco'],
    [{ padroes: { teste: { id: 'x', ini: soma(HOJE, -6) } } }, 'padroes'],
    [{ passo: { ini: HOJE } }, 'passo'],
    [{ testesono: { date: soma(HOJE, -1) } }, 'sono'],
    [{ testesono: { date: soma(HOJE, -7) } }, null],
  ];
  for (const [docs, esperado] of casos) assert.equal(abrir({}, docs).C.compromisso(), esperado);
});

test('atraso: treino depois de agora e antes da folga; almoço empurra o resto', () => {
  const app = abrir({}, {}, '19:00');
  const x = app.P.propor('atraso', 19 * 60);
  assert.equal(x.hora, '19:15');
  /* o jantar sai de cima do treino, sem passar da hora de deitar */
  assert.ok(x.refs[3] >= '19:45' && x.refs[3] <= '22:30', x.refs[3]);
  const tarde = abrir({}, {}, '17:00').P.propor('atraso', 17 * 60);
  assert.ok(tarde.refs[2] >= '17:00');
});

test('perto de deitar vira curto ou outro dia; depois de deitar, nada', () => {
  const x = abrir({}, {}, '21:45').P.propor('atraso', 21 * 60 + 45);
  assert.ok(x.curto || x.passar || x.aviso);
  if (x.hora) assert.ok(x.hora <= '22:00', x.hora);
  assert.equal(abrir({}, {}, '23:30').P.propor('atraso', 23 * 60 + 30), null);
});

test('travas: hipoglicemia e bloqueio não movem nada', () => {
  const hipo = abrir({ doe: ['dm1'] }, {}, '19:00').P.propor('atraso', 19 * 60);
  assert.equal(hipo, null);
  const travado = abrir({ doe: ['cardio'], ok: [] }, {}, '19:00').P.propor('atraso', 19 * 60);
  assert.equal(travado?.hora, undefined);
  assert.equal(travado?.passar, undefined);
});

test('aceitar muda todas as abas; desfazer e virada do dia', () => {
  const app = abrir({}, {}, '19:00');
  const x = app.P.propor('atraso', 19 * 60);
  app.P.aceitar(x);
  assert.equal(app.pfDia(HOJE).hora, x.hora);
  assert.equal(app.pfDia(soma(HOJE, 1)).hora, '18:00');
  const uma = JSON.stringify(app.docs()['replano-' + HOJE].refs);
  app.P.aceitar(x);
  assert.equal(JSON.stringify(app.docs()['replano-' + HOJE].refs), uma);
});

test('300 situações sorteadas: nunca em hora ocupada nem perto de deitar', () => {
  let s = 7;
  const r = n => ((s = (s * 48271) % 2147483647), s % n);
  const hh = m =>
    String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  for (let i = 0; i < 300; i++) {
    const de = 13 * 60 + r(20) * 15,
      ate = de + 60 + r(8) * 30,
      agora = 8 * 60 + r(54) * 15;
    const c = { n: 'x', dias: [1], de: hh(de), ate: hh(Math.min(ate, 23 * 60)), ida: '0' };
    const app = abrir({ compromissos: [c] }, {}, hh(agora));
    const x = app.P.propor(['atraso', 'cansado', 'semtempo'][r(3)], agora);
    if (!x?.hora) continue;
    const [h, m] = x.hora.split(':').map(Number),
      t = h * 60 + m;
    assert.ok(t >= agora, `${x.hora} antes de ${hh(agora)}`);
    assert.ok(t + 15 <= 22 * 60, `${x.hora} perto de deitar`);
    assert.ok(t + 15 <= de || t >= Math.min(ate, 23 * 60), `${x.hora} ocupado ${c.de}-${c.ate}`);
  }
});

const conferidos = (id, certos, total) => ({
  conselhos: {
    type: 'conselhos',
    l: Array.from({ length: total }, (_, i) => ({ id, d: soma(HOJE, -i - 1), ok: +(i < certos) })),
  },
});

test('nota só com 5 conferidos; quem quase nunca ajuda descansa; dor nunca cala', () => {
  assert.equal(abrir({}, conferidos('planob', 4, 4)).K.nota('planob'), null);
  assert.equal(abrir({}, conferidos('planob', 5, 5)).K.nota('planob'), 6 / 7);
  const app = abrir({}, conferidos('planob', 0, 6));
  app.K.fechar(HOJE);
  assert.equal(app.K.descansa('planob', HOJE), true);
  assert.equal(app.K.descansa('planob', soma(HOJE, 46)), false);
  app.K.mostrou('dor');
  assert.ok(!app.docs().conselhos.l.some(x => x.id == 'dor'));
});

test('cada conselho é conferido pelo que aconteceu; recusado não conta', () => {
  const ontem = soma(HOJE, -1);
  const um = (id, docs, extra = {}) => {
    const conselhos = { type: 'conselhos', l: [{ id, d: ontem, ...extra }] };
    const app = abrir({}, { conselhos, ...docs });
    app.K.fechar(HOJE);
    return app.docs().conselhos.l[0].ok;
  };
  const treino = fb => ({ ['treino-' + ontem]: { type: 'treino', date: ontem, fb } });
  assert.equal(um('planob', treino('bom')), 1);
  assert.equal(um('planob', treino('dificil')), 0);
  assert.equal(um('planob', {}, { r: 0 }), undefined);
  assert.equal(um('antes', treino('bom'), { para: ontem }), 1);
  const noite = h => ({ ['sono-' + HOJE]: { type: 'sono', date: HOJE, deitou: h } });
  assert.equal(um('deitar', noite('23:20'), { h: '23:00' }), 1);
  assert.equal(um('deitar', noite('00:10'), { h: '23:00' }), 0);
  assert.equal(um('deitar', {}, { h: '23:00' }), undefined);
});

test('no máximo 300 itens', () => {
  const app = abrir({}, conferidos('brecha', 400, 400));
  app.K.mostrou('planob', HOJE);
  assert.ok(app.docs().conselhos.l.length <= 300);
});

test('refeição que passou há muito tempo não é remarcada, nem cola no treino', () => {
  const x = abrir({}, {}, '19:40').P.propor('atraso', 19 * 60 + 40);
  assert.deepEqual(Object.keys(x.refs || {}), ['3']);
  assert.ok(x.refs[3] >= '20:30', x.refs[3]);
});

test('oferta de replano no máximo 3 dias em 7', () => {
  const comidas = {};
  for (let i = 1; i <= 3; i++)
    comidas['meal-' + i] = {
      type: 'meal',
      date: soma(HOJE, -i),
      name: 'Almoço',
      items: [{ n: 'Prato', kcal: 400, p: 20, q: 1 }],
    };
  const oferta = n => {
    const l = Array.from({ length: n }, (_, i) => ({ id: 'replano', d: soma(HOJE, -1 - i) }));
    const app = abrir({}, { ...comidas, conselhos: { type: 'conselhos', l } }, '14:30');
    return app.M.escolher(HOJE)?.id;
  };
  assert.equal(oferta(2), 'replano');
  assert.notEqual(oferta(3), 'replano');
});

test('mover refeição não muda a hora do treino, e o jantar não cai dentro dele', () => {
  const app = abrir({ hora: '21:30', hdorme: '23:30' }, {}, '21:19');
  const antes = app.hora(HOJE);
  const x = app.P.propor('pulou', 21 * 60 + 19);
  if (x.refs?.[3]) assert.ok(x.refs[3] < '20:30' || x.refs[3] >= '21:45', x.refs[3]);
  app.P.aceitar(x);
  assert.equal(app.hora(HOJE), antes);
});

test('depois da meia-noite o replano respeita o fim do turno', () => {
  const turno = { n: 'Trabalho', de: '20:00', ate: '00:00', dias: [1], ida: '60' };
  const noite = { hacorda: '13:45', hdorme: '05:00', hcafe: '14:00', halm: '17:00', hlan: '19:00' };
  const app = abrir({ ...noite, hjan: '02:00', hora: '14:30', compromissos: [turno] }, {}, '23:36');
  const x = app.P.propor('atraso', 23 * 60 + 36);
  if (x?.hora) assert.ok(x.hora >= '01:00' && x.hora < '05:00', x.hora);
});
