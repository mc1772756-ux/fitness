// Bebidas prontas: calorias, água em copos e a soma na água do dia.
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { BEBIDAS } from '../src/instrucoes.ts';

const ctx = vm.createContext({ window: {} });
for (const f of ['agua', 'bebidas'])
  vm.runInContext(
    readFileSync(new URL(`../gerado/cardapio/${f}.js`, import.meta.url), 'utf8'),
    ctx,
  );
const { LISTA, medir, daFoto } = ctx.window.Bebidas;
const de = nome => LISTA.find(b => b[0] === nome);

test('lata de refrigerante: kcal e água', () => {
  const r = medir(de('Refrigerante cola'), 350);
  assert.strictEqual(r.item.n, 'Refrigerante cola, 350 ml');
  assert.strictEqual(r.item.kcal, 119);
  assert.strictEqual(r.agua, 1.3);
});

test('garrafinha de Guaraná Jesus, 250 ml', () => {
  const b = de('Guaraná Jesus');
  assert.strictEqual(b[4], 250);
  assert.strictEqual(medir(b, 250).item.kcal, 98);
});

test('copo de suco', () => {
  const r = medir(de('Suco de laranja'), 250);
  assert.strictEqual(r.item.kcal, 83);
  assert.strictEqual(r.agua, 0.9);
});

test('cerveja não conta como água', () => {
  assert.strictEqual(medir(de('Cerveja'), 350).agua, 0);
});

test('água do dia soma os copos e as bebidas só daquele dia', () => {
  const docs = {
    'agua-2026-12-26': { type: 'agua', date: '2026-12-26', n: 2 },
    a: { type: 'meal', date: '2026-12-26', items: [{ agua: 1.3 }] },
    b: { type: 'meal', date: '2026-12-25', items: [{ agua: 1 }] },
    c: { type: 'meal', date: '2026-12-26', items: [{}] },
  };
  assert.strictEqual(ctx.window.Agua.doDia(docs, '2026-12-26'), 3.3);
});

test('leite tem proteína', () => {
  assert.strictEqual(medir(de('Leite desnatado'), 250).item.p, 8.8);
});

test('foto: bebida desconhecida vira "Outro suco" e mantém o volume', () => {
  const r = daFoto({ bebida: '', ml: 296 });
  assert.strictEqual(LISTA[r.i][0], 'Outro suco');
  assert.strictEqual(r.ml, 300);
  assert.strictEqual(daFoto({ bebida: '', ml: 0 }), null);
});

test('o pedido da IA usa os mesmos nomes da lista do app', () => {
  assert.deepStrictEqual([...LISTA.map(b => b[0])], BEBIDAS);
});

test('sucos: com e sem açúcar', () => {
  const suco = de('Suco de maracujá');
  assert.strictEqual(medir(suco, 250).item.kcal, 85);
  const doce = medir(suco, 250, true).item;
  assert.strictEqual(doce.kcal, 178);
  assert.strictEqual(doce.n, 'Suco de maracujá com açúcar, 250 ml');
  assert.strictEqual(medir(de('Água'), 250, true).item.kcal, 0);
  assert.strictEqual(medir(de('Suco de uva integral'), 100, true).item.kcal, 60);
});
