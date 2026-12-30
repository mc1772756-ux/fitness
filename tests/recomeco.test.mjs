// Recomeço de ano: sugestão, contagem dos 7 dias, travas de saúde e quando aparece.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
await import('../gerado/sono/sono-analise.js');
globalThis.Agua = { doDia: (docs, d) => docs['agua-' + d]?.n || 0 };
await import('../gerado/recomeco/regras.js');
const { Recomeco: R, SonoAnalise: A } = globalThis;

const HOJE = '2027-01-10';
const LIVRE = { semTreino: false, semAgua: false };
const dias = (tipo, n, o = {}) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => {
      const d = A.somaDia(HOJE, -i - 1);
      return [`${tipo}-${d}`, { type: tipo, date: d, ...o }];
    }),
  );

test('sugere o que mais faltou e diz por quê', () => {
  assert.equal(R.sugerir({}, HOJE, LIVRE).id, 'mexer');
  const treinou = dias('treino', 10);
  const sono = R.sugerir({ ...treinou, ...dias('sono', 8, { como: 'mal' }) }, HOJE, LIVRE);
  assert.equal(sono.id, 'sono');
  assert.match(sono.porque, /8 de 8/);
  assert.equal(R.sugerir(treinou, HOJE, LIVRE).id, 'agua');
});

test('travas: aviso médico tira o treino e a água', () => {
  const t = { semTreino: true, semAgua: true };
  assert.deepEqual(R.permitidas(t), ['sono', 'comida']);
  assert.equal(R.sugerir({}, HOJE, t).id, 'comida');
});

test('conta os dias pelos registros e encerra no oitavo', () => {
  const docs = {
    ...dias('treino', 2),
    recomeco: { type: 'recomeco', meta: 'mexer', ini: A.somaDia(HOJE, -2) },
  };
  const a = R.andamento(docs, HOJE);
  assert.deepEqual([a.dia, a.feitos, a.fim], [3, 2, false]);
  assert.equal(R.andamento(docs, A.somaDia(HOJE, 5)).fim, true);
  assert.equal(R.andamento(docs, A.somaDia(HOJE, 30)), null);
});

test('o toque corrige o dia e o segundo toque desfaz', () => {
  const docs = { recomeco: { meta: 'mexer', ini: A.somaDia(HOJE, -2) } };
  const ontem = A.somaDia(HOJE, -1);
  docs.recomeco.ajustes = R.trocarDia(docs, HOJE, ontem);
  assert.deepEqual(R.andamento(docs, HOJE).marcas.slice(0, 3), [false, true, false]);
  docs.recomeco.ajustes = R.trocarDia(docs, HOJE, ontem);
  assert.deepEqual(docs.recomeco.ajustes, {});
  assert.deepEqual(R.trocarDia(docs, HOJE, A.somaDia(HOJE, 1)), {});
});

test('só começa em janeiro; a semana aberta termina em fevereiro', () => {
  assert.equal(R.aberto({}, '2026-12-31'), false);
  assert.equal(R.aberto({}, '2027-01-01'), true);
  assert.equal(R.aberto({}, '2027-02-01'), false);
  const docs = { recomeco: { meta: 'sono', ini: '2027-01-30' } };
  assert.equal(R.ativo(docs, '2027-02-02'), true);
  assert.equal(R.aberto({ recomeco: { fora: '2027' } }, HOJE), false);
});
