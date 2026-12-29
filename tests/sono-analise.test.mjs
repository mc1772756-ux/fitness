import test from 'node:test';
import assert from 'node:assert/strict';

await import('../gerado/sono/sono-analise.js');
const A = globalThis.SonoAnalise;
const ruim = r => r.como === 'mal' || r.h < 6;
const noite = (date, o) => ({ ['sono-' + date]: { type: 'sono', date, ...o } });

test('horas entre deitar e levantar, passando da meia-noite', () => {
  assert.equal(A.horas('23:00', '07:00'), 8);
  assert.equal(A.horas('01:30', '07:00'), 5);
  assert.equal(A.horas('02:30', '07:00'), 4);
  assert.equal(A.horas('21:00', '08:00'), 9);
  assert.equal(A.horas('07:00', '07:00'), undefined);
  assert.equal(A.horas('', '07:00'), undefined);
});

test('regularidade trata 23:50 e 00:10 como horários próximos', () => {
  const docs = {
    ...noite('2026-12-23', { deitou: '23:50' }),
    ...noite('2026-12-22', { deitou: '00:10' }),
    ...noite('2026-12-21', { deitou: '00:00' }),
  };
  const r = A.regularidade(docs, '2026-12-23');
  assert.equal(r.deitar.media, '00:00');
  assert.equal(r.deitar.varia, 7);
  assert.equal(r.levantar, null);
});

test('o que atrapalhou só aparece com 3 noites marcadas', () => {
  const docs = {};
  for (let d = 10; d < 16; d++)
    Object.assign(
      docs,
      noite('2026-12-' + d, { como: d < 13 ? 'mal' : 'bem', fatores: d < 13 ? ['cafe'] : [] }),
    );
  Object.assign(docs, noite('2026-12-16', { como: 'mal', fatores: ['tela'] }));
  const f = A.fatores(docs, '2026-12-16', ruim);
  assert.deepEqual(
    f.map(x => x.k),
    ['cafe'],
  );
  assert.deepEqual(f[0].com, { ruins: 3, total: 3 });
  assert.deepEqual(f[0].sem, { ruins: 1, total: 4 });
});

test('sono e treino separa noites boas e ruins', () => {
  const t = (date, fb) => ({ ['treino-' + date]: { type: 'treino', date, fb } });
  const docs = {
    ...noite('2026-12-01', { como: 'bem' }),
    ...noite('2026-12-02', { h: 4 }),
    ...t('2026-12-01', 'facil'),
    ...t('2026-12-02', 'dor'),
    ...t('2026-12-03', 'bom'),
  };
  const g = A.treinos(docs, ruim);
  assert.deepEqual(g.boa, { total: 1, bem: 1, pesado: 0, dor: 0 });
  assert.deepEqual(g.ruim, { total: 1, bem: 0, pesado: 0, dor: 1 });
});

test('plano anda 15 minutos a cada 2 dias, no sentido mais curto', () => {
  const plano = { ini: '2026-12-01', de: ['01:00', '09:00'], para: ['23:00', '07:00'] };
  assert.equal(A.planoDia(plano, '2026-12-01').deitar, '00:45');
  assert.equal(A.planoDia(plano, '2026-12-03').deitar, '00:30');
  const fim = A.planoDia(plano, '2026-12-14');
  assert.equal(fim.deitar, '23:15');
  assert.equal(fim.chegou, false);
  assert.equal(A.planoDia(plano, '2026-12-15').fim, true);
  assert.equal(A.planoDia({ ...plano, para: ['x', '07:00'] }, '2026-12-01'), null);
});

test('jantar tarde e treino à noite entram sozinhos', () => {
  const docs = {};
  for (let d = 10; d < 13; d++) {
    const date = '2026-12-' + d;
    Object.assign(docs, noite('2026-12-' + (d + 1), { como: 'mal' }));
    const at = new Date(2026, 11, d, 22, 0).getTime();
    docs['ref-' + d] = { type: 'meal', date, at };
    docs['treino-' + date] = { type: 'treino', date, at };
  }
  const f = A.fatores(docs, '2026-12-13', ruim, '23:00');
  assert.deepEqual(f.map(x => x.k).sort(), ['jantar', 'treino']);
  assert.deepEqual(f[0].com, { ruins: 3, total: 3 });
  // cedo, anotado noutro dia ou bebida não contam
  for (let d = 10; d < 13; d++) {
    docs['ref-' + d].at = new Date(2026, 11, d, 19, 0).getTime();
    docs['treino-2026-12-' + d].date = '2026-12-01';
  }
  assert.deepEqual(A.fatores(docs, '2026-12-13', ruim, '23:00'), []);
});

test('sono em falta soma só o que faltou e sugere deitar mais cedo', () => {
  const docs = {
    ...noite('2026-12-23', { h: 5 }),
    ...noite('2026-12-22', { h: 6 }),
    ...noite('2026-12-21', { h: 9 }),
    ...noite('2026-12-20', { h: 6 }),
    ...noite('2026-12-01', { h: 4 }),
  };
  assert.deepEqual(A.falta(docs, '2026-12-23', 7), { noites: 4, horas: 4, cedo: 30, dias: 7 });
  assert.equal(A.falta(docs, '2026-12-23', 9).cedo, 60);
  assert.equal(A.mes(docs, '2026-12-23').length, 30);
  assert.equal(A.mes(docs, '2026-12-23')[29].r.h, 5);
});
