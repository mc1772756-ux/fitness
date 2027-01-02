// Pratos comuns de almoço: valores, foto, fala e alergia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const window = { FOOD: {} };
const codigo = [
  'tabela/dados.js',
  'tabela/extras.js',
  'tabela/almoco.js',
  'foto/casar.js',
  'fala/interpretar.js',
]
  .map(ler)
  .join('\n');
new Function('window', codigo)(window);
const { Casar, Fala, TABELA, ALMOCO, ALERGIA_TABELA } = window;
const ver = f => Fala.interpretar(f).itens.map(i => i.alimento[0]);

test('cada prato tem valores plausíveis e uma porção', () => {
  assert.ok(ALMOCO.length >= 20);
  for (const [nome] of ALMOCO) {
    const [, kcal, p, medidas] = TABELA.find(a => a[0] === nome);
    assert.ok(kcal > 30 && kcal < 320 && p > 0 && p < 35, `${nome}: ${kcal} kcal, ${p} g`);
    assert.equal(medidas.length, 1, nome);
  }
});

test('a foto e a fala entendem o nome e os apelidos', () => {
  for (const [nome, apelidos] of ALMOCO) {
    assert.equal(Casar.achar(nome)?.[0], nome);
    assert.deepEqual(ver(nome), [nome], nome);
    for (const a of apelidos.split('|')) {
      assert.equal(Casar.achar(a)?.[0], nome, a);
      assert.deepEqual(ver(a), [nome], a);
    }
  }
  assert.deepEqual(ver('arroz e bife à parmegiana'), [
    'Arroz, tipo 1, cozido',
    'Bife à parmegiana',
  ]);
});

test('o que o nome não diz entra nas alergias', () => {
  assert.match(ALERGIA_TABELA['Bife à parmegiana'], /gluten.*ovo/);
  assert.match(ALERGIA_TABELA['Purê de batata'], /leite/);
});
