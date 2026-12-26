// A bebida do cardápio: respeita dieta, diabetes, gosto e remédio, e entra na compra.
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ window: {} });
vm.runInContext(
  readFileSync(new URL('../gerado/cardapio/bebida-menu.js', import.meta.url), 'utf8'),
  ctx,
);
const { podem, escolher, compra } = ctx.window.BebidaMenu;
const regras = extra => ({ dieta: [], evitar: '', gosto: {}, dm: false, vetados: [], ...extra });
const lista = r => [...podem(regras(r))];

test('café da manhã sugere leite e lanche sugere suco', () => {
  assert.strictEqual(escolher(0, lista(), undefined, 'Cuscuz com ovo'), 'Leite desnatado');
  assert.strictEqual(escolher(2, lista(), undefined, 'Maçã'), 'Suco de laranja');
  assert.strictEqual(escolher(1, lista(), undefined, 'Arroz e feijão'), 'Água');
});

test('vegana e sem lactose não recebem leite; diabetes não recebe suco', () => {
  assert.ok(!lista({ dieta: ['e'] }).includes('Leite desnatado'));
  assert.ok(!lista({ dieta: ['l'] }).includes('Leite desnatado'));
  assert.ok(!lista({ dm: true }).includes('Suco de laranja'));
});

test('o que a pessoa não come e o que o remédio tira ficam de fora', () => {
  assert.ok(!lista({ evitar: 'Leite, berinjela' }).includes('Leite desnatado'));
  assert.ok(!lista({ gosto: { laranja: -1 } }).includes('Suco de laranja'));
  assert.ok(!lista({ vetados: ['leite'] }).includes('Leite desnatado'));
});

test('prato que já leva leite ou café fica com água, e a troca da pessoa vale', () => {
  assert.strictEqual(escolher(0, lista(), undefined, 'Cará com ovo e café com leite'), 'Água');
  assert.strictEqual(escolher(0, lista(), 'Suco de laranja', 'Cuscuz'), 'Suco de laranja');
});

test('compra da semana soma os litros, sem a água', () => {
  const nomes = [...Array(7).fill('Leite desnatado'), 'Água', null];
  assert.deepStrictEqual(JSON.parse(JSON.stringify(compra(nomes))), [['Leite desnatado', '1,4 L']]);
});
