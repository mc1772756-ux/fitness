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

test('as calorias dos pratos batem com os ingredientes', () => {
  for (const [, pratos] of app.MENU)
    for (const [nome, kcal, prot, , ing, gramas] of pratos) {
      const de = j =>
        ing.split(' ').reduce((s, k) => {
          const f = app.FOOD[k];
          const g = gramas ? gramas[k] : f[4] * (k == 'ovo' && /2 ovos/.test(nome) ? 2 : 1);
          return s + (f[j] * g) / 100;
        }, 0);
      const folga = gramas ? 0.05 : 0.25;
      assert.ok(Math.abs(kcal / de(1) - 1) <= folga, `${nome}: ${kcal} x ${Math.round(de(1))}`);
      assert.ok(Math.abs(prot - de(2)) <= (gramas ? 1 : 6), `${nome}: proteína`);
    }
});
