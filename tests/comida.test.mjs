import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const window = {
  FOOD: {
    macarrao: ['Macarrão', 150, 5],
    tapioca: ['Tapioca', 240, 0],
    leite: ['Leite', 61, 3.2],
  },
};
const codigo = ['tabela/dados.js', 'tabela/extras.js', 'fala/interpretar.js', 'fora/dados.js']
  .map(ler)
  .join('\n');
new Function('window', codigo)(window);
const { interpretar, APELIDOS, alimento } = window.Fala;
const ver = f => interpretar(f).itens.map(x => [x.alimento[0], x.gramas]);

test('todo apelido e todo ingrediente de comer fora existem na tabela', () => {
  for (const [a, nome] of APELIDOS) assert.ok(!nome || alimento(nome), a);
  const { TACO, LUGARES } = window.FORA_DADOS;
  for (const n of Object.values(TACO))
    assert.ok(
      window.TABELA.some(a => a[0] == n),
      n,
    );
  for (const l of LUGARES)
    for (const [nome, ing] of l.pratos) for (const k of Object.keys(ing)) assert.ok(TACO[k], nome);
});
test('frase simples vira itens com gramas', () => {
  assert.deepEqual(ver('Comi dois ovos, arroz, feijão e um bife no almoço'), [
    ['Ovo, de galinha, inteiro, cozido/10minutos', 100],
    ['Arroz, tipo 1, cozido', 100],
    ['Feijão, carioca, cozido', 100],
    ['Carne, bovina, contra-filé, sem gordura, grelhado', 100],
  ]);
});
test('medidas, metades e números', () => {
  assert.deepEqual(ver('3 colheres de arroz'), [['Arroz, tipo 1, cozido', 75]]);
  assert.deepEqual(ver('um copo e meio de leite'), [['Leite', 300]]);
  assert.deepEqual(ver('150 gramas de frango'), [['Frango, peito, sem pele, grelhado', 150]]);
  assert.deepEqual(ver('1,5 concha de feijão'), [['Feijão, carioca, cozido', 150]]);
  assert.deepEqual(ver('meia banana'), [['Banana, prata, crua', 38]]);
});
test('plural, nome composto e o que não entende', () => {
  assert.deepEqual(
    ver('dois pães com manteiga').map(x => x[1]),
    [100, 10],
  );
  assert.equal(ver('arroz integral')[0][0], 'Arroz, integral, cozido');
  assert.deepEqual(interpretar('arroz e jabuticaba').naoAchei, ['jabuticaba']);
  assert.deepEqual(interpretar('um prato de 9000 gramas de arroz').itens, []);
});
test('negação, "sem", suco de laranja e pão de queijo', () => {
  assert.deepEqual(ver('não comi carne'), []);
  assert.deepEqual(
    ver('café sem leite').map(x => x[0]),
    ['Café, infusão 10%'],
  );
  assert.equal(ver('um copo de suco de laranja')[0][0], 'Laranja, pêra, suco');
  assert.equal(ver('salada de tomate')[0][0], 'Tomate, com semente, cru');
  assert.deepEqual(interpretar('pão de queijo').itens, []);
  assert.equal(ver('peixe frito')[0][0], 'Merluza, filé, frito');
});
