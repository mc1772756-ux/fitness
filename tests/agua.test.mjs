// Água do dia: copos, garrafa própria e desfazer.
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ window: {} });
vm.runInContext(readFileSync(new URL('../gerado/cardapio/agua.js', import.meta.url), 'utf8'), ctx);
const { somar, copos, mostrar } = ctx.window.Agua;
const igual = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);

test('garrafa conta em copos de 250 ml', () => {
  assert.strictEqual(copos(500), 2);
  assert.strictEqual(copos(600), 2.4);
  assert.strictEqual(mostrar(2.4), '2,4');
});

test('desfazer tira o último acréscimo, copo ou garrafa', () => {
  let a = somar(undefined, 1);
  a = somar(a, 2.4);
  igual(a, { n: 3.4, u: [1, 2.4] });
  a = somar(a, -1);
  igual(a, { n: 1, u: [1] });
  igual(somar(a, -1), { n: 0, u: [] });
});

test('registro antigo sem lista desfaz um copo por vez', () => {
  igual(somar({ n: 3 }, -1), { n: 2, u: [] });
  igual(somar({ n: 0 }, -1), { n: 0, u: [] });
});
