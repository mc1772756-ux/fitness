// "Não como" vale também para o que não aparece no nome do prato.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../public/index.html', import.meta.url)));
const pratos = evitar => {
  app.estado({ ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165', evitar }, {});
  return [0, 1, 2, 3].flatMap(i => app.cardapio(i));
};
const usa = (evitar, ...ingredientes) =>
  pratos(evitar)
    .filter(o => o.f.some(k => ingredientes.includes(k)))
    .map(o => o.x[0]);

test('amendoim, milho e mandioca saem de todos os pratos', () => {
  assert.ok(usa('', 'amendoim').length && usa('', 'cuscuz').length && usa('', 'tapioca').length);
  for (const n of ['amendoim', 'Amendoins', 'pasta de amendoim'])
    assert.deepEqual(usa(n, 'amendoim'), [], n);
  assert.deepEqual(usa('milho', 'milho', 'cuscuz', 'polenta'), []);
  assert.ok(!pratos('milho').some(o => /pipoca/i.test(o.x[0])));
  assert.deepEqual(usa('mandioca', 'mandioca', 'tapioca', 'farofa'), []);
});
