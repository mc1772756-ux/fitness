// Alimentos do IBGE (tabela/ibge.js): na busca, com medida caseira e alergia marcada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const window = {};
const antes = {};
new Function('window', ['tabela/dados.js', 'tabela/extras.js'].map(ler).join('\n'))(antes);
const codigo = [
  'tabela/dados.js',
  'tabela/extras.js',
  'tabela/ibge.js',
  'tabela/alergia-taco.js',
  'cardapio/alergia.js',
]
  .map(ler)
  .join('\n');
new Function('window', 'esc', codigo)(window, String);
const { TABELA, ALERGIA_TABELA, Alergia } = window;

const perfil = (...alergias) => ({ temAlergia: 'sim', alergias });
const de = (nome, ...alergias) => Alergia.texto(perfil(...alergias), nome);

test('a base mais que dobrou e nenhum nome se repete', () => {
  assert.ok(TABELA.length > 1600, `${TABELA.length} alimentos`);
  const nomes = TABELA.map(a => a[0].toLowerCase());
  assert.equal(new Set(nomes).size, nomes.length);
});

test('todo alimento do IBGE tem calorias, proteína e medida caseira', () => {
  const linhas = [...ler('tabela/ibge.js').matchAll(/ALERGIA_TABELA\[nome\]/g)];
  assert.equal(linhas.length, 1);
  const novos = TABELA.slice(antes.TABELA.length);
  for (const [nome, kcal, p, medidas] of novos) {
    assert.ok(kcal >= 0 && kcal <= 902 && p >= 0 && p <= 90, nome);
    assert.ok(medidas.length, nome);
    for (const [medida, gramas] of medidas) assert.ok(medida && gramas > 0 && gramas <= 1000, nome);
  }
});

test('todo nome marcado está na tabela', () => {
  const nomes = new Set(TABELA.map(a => a[0]));
  assert.deepEqual(
    Object.keys(ALERGIA_TABELA).filter(n => !nomes.has(n)),
    [],
  );
});

test('a alergia vale mesmo quando o nome não diz o ingrediente', () => {
  assert.deepEqual(de('Coxinha', 'leite'), ['Leite']);
  assert.deepEqual(de('Coxinha (2 × unidade)', 'ovo'), ['Ovo']);
  assert.deepEqual(de('Cheeseburger', 'gluten'), ['Trigo e glúten']);
  assert.deepEqual(de('Pão de sal', 'gergelim'), ['Gergelim']);
  assert.deepEqual(de('Vatapá', 'frutos', 'amendoim'), ['Camarão e frutos do mar', 'Amendoim']);
  assert.deepEqual(de('Açúcar', 'leite', 'gluten'), []);
  assert.deepEqual(de('Abóbora', 'peixe'), []);
});

test('comidas com peixe, leite, ovo ou trigo no nome sempre marcadas', () => {
  const regras = [
    [/bacalhau|sardinha|atum|salmão|peixe/i, 'peixe'],
    [/queijo|iogurte|manteiga|requeijão/i, 'leite'],
    [/^ovo |omelete/i, 'ovo'],
    [/^pão|^bolo|biscoito|macarrão|pizza/i, 'gluten'],
  ];
  const faltam = TABELA.slice(antes.TABELA.length).flatMap(([nome]) =>
    regras
      .filter(([re, id]) => re.test(nome) && !de(nome, id).length)
      .map(([, id]) => `${nome}: ${id}`),
  );
  assert.deepEqual(faltam, []);
});

test('alimento da TACO com ingrediente escondido também avisa', () => {
  assert.deepEqual(de('Farinha, de rosca', 'gluten'), ['Trigo e glúten']);
  assert.deepEqual(de('Manjuba, frita (100 g)', 'peixe'), ['Peixe']);
});

test('"soybean oil" na referência do IBGE também marca soja', () => {
  assert.deepEqual(de('Couve flor (empanada)', 'soja'), ['Soja']);
});
