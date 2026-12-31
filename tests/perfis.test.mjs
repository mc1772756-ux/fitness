// Perfis da entrada no dia a dia: ordem do Início, meta da semana e a saúde acima do perfil.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../gerado/perfis/regras.js', import.meta.url), 'utf8'), ctx);
const R = ctx.window.PerfisRegras;

const semana = [4, 5, 6, 7, 8, 9, 10].map(d => `2027-01-${String(d).padStart(2, '0')}`);
const pessoa = (perfilEntrada, mais = {}, care = {}) => ({
  perfilEntrada,
  idade: '35',
  peso: '80',
  altura: '175',
  dias: [1, 3, 5],
  doe: [],
  rem: [],
  lim: [],
  ...mais,
  care: { d: {}, ...care },
});
const olhar = (docs = {}, mais = {}) => ({ semana, docs, anotou: () => false, ...mais });
const carga = (id, date, kg, reps = 8) => ({ type: 'carga', id, date, kg, reps });
const IDS = ['iniciante', 'saude', 'musculo', 'peso', 'forca', 'corredor'];

test('cada perfil ordena as quatro linhas, sem perder nenhuma', () => {
  for (const id of IDS) assert.equal(new Set(R.ordem(pessoa(id))).size, 4, id);
  assert.equal(R.ordem(pessoa('musculo'))[0], 'dieta');
  assert.equal(R.ordem(pessoa('saude', { cuidar: 'sono' }))[0], 'sono');
  assert.equal(R.ordem(pessoa('')).length, 0);
});

test('todo perfil tem meta; sem perfil ou pendente, nenhuma', () => {
  for (const id of IDS) assert.ok(R.meta(pessoa(id), olhar()), id);
  assert.equal(R.meta(pessoa(''), olhar()), null);
  assert.equal(R.meta(pessoa('forca', { pend: '1' }), olhar()), null);
});

test('sem meta de peso, Perder peso vira Saúde', () => {
  for (const p of [
    pessoa('peso', {}, { d: { ta: 1 } }),
    pessoa('peso', {}, { d: { gest: 1 } }),
    pessoa('peso', { idade: '16' }),
    pessoa('peso', { peso: '50' }),
  ])
    assert.equal(R.id(p), 'saude');
  assert.equal(R.id(pessoa('peso')), 'peso');
});

test('transtorno alimentar não recebe meta de anotar comida', () => {
  const m = R.meta(pessoa('saude', { cuidar: 'comida' }, { d: { ta: 1 } }), olhar());
  assert.equal(m.un, 'noites');
});

test('treino bloqueado não cobra exercício', () => {
  for (const id of ['iniciante', 'musculo', 'forca', 'corredor'])
    assert.equal(R.meta(pessoa(id, {}, { block: 1 }), olhar()).un, 'noites', id);
});

test('músculo conta quem subiu a carga nesta semana', () => {
  const docs = {
    a: carga('supino', '2026-12-28', 20),
    b: carga('supino', '2027-01-04', 22),
    c: carga('remada', '2026-12-28', 10),
    d: carga('remada', '2027-01-05', 10),
    e: carga('terra', '2027-01-05', 40),
  };
  assert.equal(R.meta(pessoa('musculo'), olhar(docs)).feito, 1);
  assert.equal(R.meta(pessoa('musculo'), olhar()).total, undefined);
});

test('força mostra o recorde do movimento escolhido', () => {
  const docs = { a: carga('agachamento', '2027-01-04', 40), b: carga('supino', '2027-01-04', 60) };
  const m = R.meta(pessoa('forca', { mov: 'agachar' }), olhar(docs, { movimento: /agacha/ }));
  assert.equal(m.s, 'Melhor: 40 kg × 8');
});

test('corrida soma só as caminhadas e corridas da semana', () => {
  const docs = {
    'treino-2027-01-05': { kind: 'caminhada', min: 25 },
    'treino-2027-01-06': { kind: 'forca', min: 40 },
  };
  const m = R.meta(pessoa('corredor'), olhar(docs));
  assert.equal(m.feito, 1);
  assert.match(m.s, /25 minutos/);
});

test('com doença, remédio ou dor, o tom é calmo', () => {
  assert.equal(R.calmo(pessoa('forca')), false);
  for (const m of [{ doe: ['has'] }, { rem: ['betab'] }, { lim: ['joelho'] }])
    assert.equal(R.calmo(pessoa('forca', m)), true);
});

test('quem pede cuidado não recebe meta de treino ou carga, em nenhum perfil', () => {
  const docs = { a: carga('agachamento', '2027-01-04', 40) };
  const casos = [
    [{}, { d: { ta: 1 } }],
    [{}, { d: { gest: 1 } }],
    [{ idade: '16' }, {}],
    [{}, { noGoal: 'sem meta' }],
  ];
  for (const id of IDS)
    for (const [mais, care] of casos) {
      const p = pessoa(id, { cuidar: 'comida', mov: 'agachar', ...mais }, care);
      assert.equal(R.id(p), 'saude', id);
      assert.equal(R.meta(p, olhar(docs, { movimento: /agacha/ })).un, 'noites', id);
    }
  assert.equal(R.id(pessoa('', {}, { d: { ta: 1 } })), '');
});
