import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../gerado/plano/duracao.js';

const { previsto, medir, fator, temMedida } = globalThis.Duracao;
const series = Array.from({ length: 10 }, () => ({ lado: false, descanso: 60 }));
const treino = (ritmo, at) => ({ type: 'treino', ritmo, at });

test('previsto soma o tempo fixo, as séries e os descansos', () => {
  assert.equal(previsto(series), 360 + 10 * 100);
  assert.equal(previsto([{ lado: true, descanso: 30 }]), 465);
});

test('medir devolve o ritmo do treino', () => {
  assert.equal(medir(previsto(series) * 1.3, series, 10), 1.3);
});

test('medir ignora treino pela metade, corrido ou esquecido aberto', () => {
  assert.equal(medir(600, series.slice(0, 4), 10), null);
  assert.equal(medir(60, series, 10), null);
  assert.equal(medir(9000, series, 10), null);
});

test('sem medidas a previsão não muda', () => {
  assert.equal(fator({}), 1);
  assert.equal(temMedida({ a: { type: 'treino', at: 1 } }), false);
});

test('a correção cresce até o terceiro treino', () => {
  const um = { a: treino(1.3, 1) };
  const tres = { a: treino(1.3, 1), b: treino(1.3, 2), c: treino(1.3, 3) };
  assert.ok(Math.abs(fator(um) - 1.1) < 1e-9);
  assert.ok(Math.abs(fator(tres) - 1.3) < 1e-9);
});

test('só os 5 treinos mais novos contam, pela mediana', () => {
  const docs = { velho: treino(2, 0) };
  [1, 1.1, 1.2, 1.3, 1.9].forEach((r, i) => {
    docs['t' + i] = treino(r, i + 1);
  });
  assert.ok(Math.abs(fator(docs) - 1.2) < 1e-9);
});
