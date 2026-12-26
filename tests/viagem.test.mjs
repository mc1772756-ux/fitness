import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../gerado/plano/viagem.js';

const EX = new Proxy(
  {},
  { get: (_, id) => ({ side: ['afundo', 'inseto', 'perdigueiro'].includes(id) }) },
);
const base = { nivel: 1, cuidado: false, pode: () => true, dose: () => ({ rest: 60 }), EX };
const montar = (m, extra) => globalThis.Viagem.montar(m, { ...base, ...extra });
const COM_PESO = ['remada', 'terra', 'desenvolvimento', 'goblet', 'supino', 'legpress', 'puxada'];

test('5 minutos: 1 série, poucos exercícios', () => {
  const { ids, opcoes } = montar(5);
  assert.equal(opcoes.sets, 1);
  assert.ok(ids.length >= 2 && ids.length <= 4, ids.join());
});

test('10 minutos: 2 séries', () => {
  assert.equal(montar(10).opcoes.sets, 2);
});

test('nunca usa peso ou aparelho', () => {
  for (const nivel of [0, 1, 2]) {
    for (const id of montar(10, { nivel }).ids) assert.ok(!COM_PESO.includes(id), id);
  }
});

test('respeita o que a pessoa não pode fazer', () => {
  const proibidos = ['agachamento', 'afundo', 'parede', 'joelhos', 'flexao', 'prancha'];
  const { ids } = montar(10, { nivel: 2, pode: id => !proibidos.includes(id) });
  assert.ok(ids.length >= 2);
  for (const id of ids) assert.ok(!proibidos.includes(id), id);
});

test('com pressão alta mantém descanso de 90 s e aquece 2 minutos', () => {
  const { opcoes } = montar(5, { cuidado: true, dose: () => ({ rest: 90 }) });
  assert.equal(opcoes.rest, 90);
  assert.equal(opcoes.aquecer, 120);
});
