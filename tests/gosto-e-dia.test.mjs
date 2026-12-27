// Gosto no treino, "como estou hoje" e pausa ativa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-01-05';
const abrir = (perfil = {}, docs = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  const p = { ...base, nivel: 'int', dias: [1, 3, 5], ...perfil };
  app.estado(p, docs);
  app.com = (mais, d = docs) => app.estado({ ...p, ...mais }, d);
  return app;
};
const musculos = (app, ids) => new Set(ids.map(id => app.musculo(id)[0]));

test('o que a pessoa não quer ver sai, e o músculo continua no treino', () => {
  const app = abrir();
  for (const dia of [1, 3]) {
    app.com({});
    const antes = app.ver(dia).ids;
    for (const tirar of antes) {
      app.com({ fora: [tirar] });
      const depois = app.ver(dia).ids;
      assert.ok(!depois.includes(tirar), tirar);
      for (const g of musculos(app, antes)) assert.ok(musculos(app, depois).has(g), tirar + g);
    }
  }
});

test('preferido entra no lugar de um do mesmo músculo, sem perder nenhum grupo', () => {
  const app = abrir();
  const antes = app.ver(1).ids;
  const fav = app
    .livres()
    .find(id => !antes.includes(id) && (app.com({ gosta: [id] }), app.ver(1).ids.includes(id)));
  assert.ok(fav, 'algum preferido entra');
  app.com({ gosta: [fav] });
  const depois = app.ver(1).ids;
  assert.equal(depois.length, antes.length);
  const todos = l => new Set(l.flatMap(id => [...app.musculo(id)]));
  for (const g of todos(antes)) assert.ok(todos(depois).has(g), g);
});

test('preferido que a saúde veta não entra', () => {
  const app = abrir({ lim: ['joelho'], gosta: ['afundo', 'agachamento'] });
  const ids = app.ver(1).ids;
  assert.ok(!ids.includes('afundo') && !ids.includes('agachamento'));
});

const series = (app, v) => {
  app.com({}, v ? { ['humor-' + HOJE]: { type: 'humor', date: HOJE, v } } : {});
  return app.series(1, HOJE);
};

test('cansado tira uma série, disposto soma uma, normal não muda', () => {
  const app = abrir();
  const normal = series(app);
  assert.deepEqual(series(app, 'normal'), normal);
  assert.deepEqual(
    series(app, 'cansado'),
    normal.map(n => Math.max(1, n - 1)),
  );
  assert.deepEqual(
    series(app, 'disposto'),
    normal.map(n => Math.min(4, n + 1)),
  );
});

test('disposto não soma série para quem pede cuidado', () => {
  const pedem = [{ idade: '66' }, { doe: ['has'] }, { lim: ['joelho'] }, { peso: '130' }];
  for (const perfil of pedem) {
    const app = abrir(perfil);
    assert.deepEqual(series(app, 'disposto'), series(app), JSON.stringify(perfil));
  }
});

test('fácil em dia de cansaço não sobe o degrau', () => {
  const app = abrir();
  const treino = (date, extra) => ({
    type: 'treino',
    date,
    kind: 'forca',
    ids: ['ponte'],
    fb: 'facil',
    at: Date.parse(date),
    ...extra,
  });
  const docs = cansado => ({
    a: treino('2026-01-01', { cansado }),
    b: treino('2026-01-03', { cansado }),
  });
  app.com({}, docs(1));
  assert.equal(app.evolucao().ponte.st, 0);
  app.com({}, docs(0));
  assert.equal(app.evolucao().ponte.st, 1);
});

test('pausas entram no calendário só em dia útil', () => {
  const app = abrir();
  app.guardar('passo-lembretes', '{"pausa":true}');
  const linhas = app.lembretes('20260110', '20260110T000000Z');
  assert.equal(linhas.filter(l => l.startsWith('RRULE:FREQ=WEEKLY;BYDAY=MO')).length, 4);
  assert.ok(linhas.includes('DTSTART:20260112T100000'));
});
