// Bebida com calorias: as refeições seguintes encolhem um pouco, sem mexer na proteína.
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const FOOD = { arroz: ['Arroz', 128, 2.5], frango: ['Frango', 159, 32] };
const ctx = vm.createContext({ window: {}, FOOD });
vm.runInContext(
  readFileSync(new URL('../gerado/cardapio/desconto.js', import.meta.url), 'utf8'),
  ctx,
);
const { calcular, prato } = ctx.window.Desconto;

const x = ['Arroz com frango', 351, 36, '', 'arroz frango', { arroz: 150, frango: 100 }];
const pratos = [{ x }, { x }, { x }, { x }];
const as = h => new Date(2026, 11, 26, h).getTime();
const pedido = extra => ({ pratos, f: 1, bebidas: [], feitas: [], sobra: 0, ...extra });
const lista = v => [...v];

test('sem bebida nada muda', () => {
  assert.deepStrictEqual(lista(calcular(pedido())), [1, 1, 1, 1]);
});

test('só as refeições que vêm depois encolhem', () => {
  const m = calcular(pedido({ bebidas: [{ kcal: 120, at: as(16) }] }));
  assert.strictEqual(m[0], 1);
  assert.strictEqual(m[1], 1);
  assert.ok(m[2] < 1 && m[2] === m[3]);
});

test('proteína do prato não cai pelo frango, e as calorias caem', () => {
  const r = prato(x, 1, 0.8);
  assert.strictEqual(r.gramas('frango'), 100);
  assert.strictEqual(r.gramas('arroz'), 120);
  assert.strictEqual(Math.round(r.kcal), 313);
  assert.ok(r.p > 35);
});

test('comer depois não muda o desconto do resto do dia', () => {
  const bebidas = [{ kcal: 120, at: as(9) }];
  const antes = calcular(pedido({ bebidas }));
  const depois = calcular(pedido({ bebidas, feitas: [{ i: 1, at: as(12) }] }));
  assert.deepStrictEqual(lista(depois), lista(antes));
});

test('muita bebida não corta mais que o limite, e folga na meta é respeitada', () => {
  const muita = calcular(pedido({ bebidas: [{ kcal: 2000, at: as(8) }] }));
  assert.deepStrictEqual(lista(muita), [0.7, 0.7, 0.7, 0.7]);
  const folga = calcular(pedido({ bebidas: [{ kcal: 100, at: as(8) }], sobra: 150 }));
  assert.deepStrictEqual(lista(folga), [1, 1, 1, 1]);
});
