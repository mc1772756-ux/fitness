// Alimentos que a TACO não tem, medida caseira, quanto falta hoje e meia porção.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPrompt } from '../src/instrucoes.ts';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const window = {
  FOOD: {
    arroz: ['Arroz branco', 128, 2.5, '4 colheres de sopa', 100],
    ovo: ['Ovo cozido', 146, 13.3, '1 unidade', 50],
    iogurte: ['Iogurte natural', 51, 4.1, '1 pote', 170],
    frango: ['Frango grelhado', 159, 32, '1 filé', 100],
    leite: ['Leite', 61, 3.2, '1 copo', 200],
    amendoim: ['Pasta de amendoim', 590, 25, '1 colher de sopa', 15],
    tofu: ['Tofu', 64, 6.6, '1 fatia', 100],
  },
};
const document = { addEventListener() {}, querySelectorAll: () => [] };
const codigo = [
  'tabela/dados.js',
  'tabela/extras.js',
  'tabela/almoco.js',
  'foto/casar.js',
  'fala/interpretar.js',
  'cardapio/caseira.js',
  'cardapio/falta.js',
]
  .map(ler)
  .join('\n');
new Function('window', 'document', codigo)(window, document);
const { Casar, Caseira, Falta, Fala, FOOD, TABELA } = window;
const achar = n => Casar.achar(n)?.[0];

test('cheddar não vira queijo prato', () => {
  assert.equal(achar('Queijo cheddar'), 'Queijo, cheddar');
  assert.equal(achar('Cheddar cremoso'), 'Queijo, cheddar cremoso');
  assert.equal(achar('Queijo prato'), 'Queijo, prato');
  assert.match(buildPrompt({ temFoto: true }), /"Cheddar cremoso", não queijo prato/);
});

test('tortas, empadão, whey e complementos estão na tabela e nos botões', () => {
  assert.equal(achar('Torta de carne'), 'Torta de carne');
  assert.equal(achar('Empadão de frango'), 'Empadão de frango');
  assert.equal(achar('Empadão de carne'), 'Empadão de carne');
  assert.equal(achar('Whey protein'), 'Whey protein');
  for (const nome of ['Empadão de frango', 'Torta de carne']) {
    const [, kcal, p] = TABELA.find(a => a[0] == nome);
    assert.ok(kcal > 200 && kcal < 350 && p > 8 && p < 20, `${nome}: ${kcal} kcal, ${p} g`);
  }
  assert.equal(FOOD.cheddar[0], 'Queijo cheddar');
  assert.ok(FOOD.empadaoc && FOOD.albumina);
  assert.deepEqual(TABELA.find(a => a[0] == 'Creatina')[3], []);
});

test('falar o que comi entende os novos', () => {
  const nomes = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  assert.deepEqual(nomes('uma fatia de empadão de frango'), ['Empadão de frango']);
  assert.deepEqual(nomes('um pedaço de torta de carne'), ['Torta de carne']);
  assert.deepEqual(nomes('duas fatias de queijo cheddar'), ['Queijo, cheddar']);
});

test('sururu: foto, fala e pedido à IA', () => {
  assert.equal(achar('Sururu'), 'Sururu, cozido');
  assert.equal(achar('Sururu com leite de coco'), 'Sururu com leite de coco');
  assert.equal(achar('Sururu com molho cremoso'), 'Sururu com leite de coco');
  const nomes = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  assert.deepEqual(nomes('sururu'), ['Sururu, cozido']);
  assert.deepEqual(nomes('sururu com leite de coco'), ['Sururu com leite de coco']);
  assert.match(buildPrompt({ temFoto: true }), /"Sururu", não frango/);
});

test('peixe à delícia: tabela, foto, fala e pedido à IA', () => {
  const [, kcal, p] = TABELA.find(a => a[0] == 'Peixe à delícia');
  assert.ok(kcal > 150 && kcal < 220 && p > 11 && p < 18, `${kcal} kcal, ${p} g`);
  assert.equal(achar('Peixe à delícia'), 'Peixe à delícia');
  const nomes = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  assert.deepEqual(nomes('comi peixe à delícia'), ['Peixe à delícia']);
  assert.match(buildPrompt({ temFoto: true }), /banana frita é "Peixe à delícia"/);
});

test('suco de acerola: tabela e fala', () => {
  assert.equal(achar('Suco de acerola'), 'Acerola, suco');
  const nomes = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  assert.deepEqual(nomes('um copo de suco de acerola'), ['Acerola, suco']);
});

test('medida caseira', () => {
  assert.equal(Caseira.de('Arroz branco', 100), '4 colheres de sopa');
  assert.equal(Caseira.de('Arroz branco', 150), '6 colheres de sopa');
  assert.equal(Caseira.de('Arroz branco', 25), '1 colher de sopa');
  assert.equal(Caseira.de('Ovo cozido', 25), 'meia unidade');
  assert.equal(Caseira.de('Queijo, cheddar', 40), '2 fatias');
  assert.equal(Caseira.de('Nada disso', 40), null);
});

test('quanto falta hoje', () => {
  const sim = () => true;
  const meta = { kcal: 2000, p: 100 };
  assert.equal(Falta.texto(meta, { kcal: 0, p: 0 }, sim), '');
  assert.equal(
    Falta.texto(meta, { kcal: 1990, p: 75 }, sim),
    'Faltam 25 g de proteína: um filé de frango resolve a proteína.',
  );
  const semFrango = k => k != 'frango';
  assert.match(
    Falta.texto(meta, { kcal: 1990, p: 80 }, semFrango),
    /: 2 ovos e um iogurte resolvem/,
  );
  assert.equal(Falta.texto(meta, { kcal: 2100, p: 120 }, sim), 'A meta de hoje está completa.');
  assert.match(Falta.texto(meta, { kcal: 1000, p: 99 }, sim), /^Faltam 1\.000 kcal\.$/);
});

test('fala: fatia do peixe à delícia e leite de coco', () => {
  const ver = f => Fala.interpretar(f).itens.map(i => [i.alimento[0], i.gramas]);
  assert.deepEqual(ver('uma fatia de peixe à delícia'), [['Peixe à delícia', 200]]);
  for (const f of ['sururu cozido com leite de coco', 'sururu, com leite de coco'])
    assert.deepEqual(ver(f), [['Sururu com leite de coco', 120]], f);
  assert.equal(ver('arroz com leite de coco')[1][0], 'Leite, de coco');
});

test('rocambole de carne moída: tabela, foto, fala e pedido à IA', () => {
  const R = 'Rocambole de carne moída';
  const [, kcal, p, medidas] = TABELA.find(a => a[0] == R);
  assert.ok(kcal > 130 && kcal < 230 && p > 8 && p < 16, `${kcal} kcal, ${p} g`);
  assert.deepEqual(medidas, [['fatia', 100]]);
  for (const n of [R, 'Rocambole de carne', 'Rocambole de batata com carne moída'])
    assert.equal(achar(n), R, n);
  assert.equal(achar('Rocambole'), undefined);
  const ver = f => Fala.interpretar(f).itens.map(i => [i.alimento[0], i.gramas]);
  for (const f of [
    'rocambole de carne moída',
    'rocambole com carne',
    'uma fatia de rocambole de carne',
  ])
    assert.deepEqual(ver(f), [[R, 100]], f);
  assert.ok(!ver('rocambole').some(x => x[0] == R));
  assert.match(
    buildPrompt({ temFoto: true }),
    /Rolo recheado de carne é "Rocambole de carne moída"/,
  );
});

test('tiras e iscas de frango são reconhecidas', () => {
  for (const n of ['Tiras de frango', 'Iscas de frango', 'Frango em tiras'])
    assert.equal(achar(n), 'Frango, peito, sem pele, grelhado', n);
  assert.equal(achar('Iscas de frango empanadas'), 'Frango, filé, à milanesa');
});

test('fala: empanado, rolo de carne e outros recheios', () => {
  const ver = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  for (const f of ['iscas de frango empanadas', 'tiras de frango empanadas'])
    assert.deepEqual(ver(f), ['Frango, filé, à milanesa'], f);
  for (const f of ['rolo de carne moída', 'rocambole recheado de carne'])
    assert.deepEqual(ver(f), ['Rocambole de carne moída'], f);
  for (const f of ['rocambole de batata doce', 'rocambole de frango'])
    assert.deepEqual(ver(f), [], f);
});

test('sucos: tabela igual às bebidas, fala e foto, com e sem açúcar', () => {
  const b = {};
  new Function('window', ler('cardapio/bebidas.js'))(b);
  for (const [nome, , kcal] of b.Bebidas.LISTA) {
    if (!nome.startsWith('Suco de ') || /laranja|acerola/.test(nome)) continue;
    assert.equal(TABELA.find(a => a[0] == nome)[1], kcal, nome);
  }
  const ver = f => Fala.interpretar(f).itens.map(i => [i.alimento[0], i.gramas]);
  assert.deepEqual(ver('um copo de suco de maracujá'), [['Suco de maracujá', 240]]);
  assert.deepEqual(ver('suco de maracujá com açúcar'), [['Suco de maracujá com açúcar', 240]]);
  assert.deepEqual(ver('suco de caju sem açúcar'), [['Suco de caju', 240]]);
  assert.deepEqual(ver('suco de laranja com açúcar'), [['Suco de laranja com açúcar', 240]]);
  assert.deepEqual(ver('limonada'), [['Suco de limão', 240]]);
  assert.equal(achar('Suco de goiaba'), 'Suco de goiaba');
  assert.equal(achar('Suco de manga com açúcar'), 'Suco de manga com açúcar');
});

test('suco: adjetivo e açúcar em qualquer ordem', () => {
  const ver = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);
  for (const f of [
    'suco com açúcar de maracujá',
    'suco natural de maracujá com açúcar',
    'com açúcar suco de maracujá',
    'suco de maracujá e com açúcar',
    'suco de maracujá com muito açúcar',
    'suco de maracujá com gelo e açúcar',
  ])
    assert.deepEqual(ver(f), ['Suco de maracujá com açúcar'], f);
  assert.deepEqual(ver('suco natural de maracujá'), ['Suco de maracujá']);
  assert.deepEqual(ver('suco integral de manga com açúcar'), ['Suco de manga com açúcar']);
});

test('bife à milanesa: busca, foto, fala, alergia e pedido à IA', () => {
  const B = 'Bife à milanesa';
  const [, kcal, p, medidas] = TABELA.find(a => a[0] == B);
  assert.deepEqual([kcal, p, medidas], [352, 20.6, [['bife', 100]]]);
  for (const n of [B, 'Bife a milanesa', 'bife empanado', 'Carne à milanesa'])
    assert.equal(achar(n), B, n);
  const ver = f => Fala.interpretar(f).itens.map(i => [i.alimento[0], i.gramas]);
  for (const f of ['bife a milanesa', 'um bife à milanesa', 'bife empanado'])
    assert.deepEqual(ver(f), [[B, 100]], f);
  assert.match(buildPrompt({ temFoto: true }), /Bife empanado é "Bife à milanesa"/);
});
