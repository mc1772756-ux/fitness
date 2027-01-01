// Funções aos poucos: o que sobe, o que vai para "Mais" e quando a tela muda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const codigo = readFileSync(new URL('../gerado/design/uso-regras.js', import.meta.url), 'utf8');
const ctx = vm.createContext({ window: {} });
vm.runInContext(codigo, ctx);
const R = ctx.window.UsoRegras;

const ABAS = {
  exercicio: ['planos', 'quanto', 'gostos', 'musica'],
  dieta: ['fora', 'remedios', 'cardapio', 'semana'],
};
const TODOS = Object.values(ABAS).flat();
const copia = x => JSON.parse(JSON.stringify(x));
const ver = (e, dia, vis = TODOS) => R.atualizar(e, ABAS, vis, dia);
const usar = (e, id, ...dias) => dias.reduce((s, d) => R.abrir(s, id, d), e);
/* começa numa segunda e usa música em 3 dias e planos em 1 */
const inicio = () => {
  const e = usar(ver(null, '2027-01-04'), 'musica', '2027-01-05', '2027-01-06', '2027-01-07');
  return usar(e, 'planos', '2027-01-05');
};

test('antes de duas semanas nada é recolhido', () => {
  const e = ver(inicio(), '2027-01-11');
  assert.deepEqual(copia(e.mais.exercicio), []);
});

test('depois, o usado sobe e o nunca aberto vai para Mais', () => {
  const e = ver(inicio(), '2027-01-18');
  assert.deepEqual(copia(e.ordem.exercicio), ['musica', 'planos', 'quanto', 'gostos']);
  assert.deepEqual(copia(e.mais.exercicio), ['quanto', 'gostos']);
});

test('aba sem nenhum uso fica inteira, e remédios nunca recolhem', () => {
  assert.deepEqual(copia(ver(inicio(), '2027-01-18').mais.dieta), []);
  const e = ver(usar(inicio(), 'semana', '2027-01-08'), '2027-01-18');
  assert.deepEqual(copia(e.mais.dieta), ['fora', 'cardapio']);
});

test('no meio da semana a tela não muda', () => {
  let e = ver(inicio(), '2027-01-18');
  e = usar(e, 'gostos', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22', '2027-01-23');
  assert.deepEqual(copia(ver(e, '2027-01-24').mais.exercicio), ['quanto', 'gostos']);
  assert.deepEqual(copia(ver(e, '2027-01-25').ordem.exercicio), [
    'gostos',
    'musica',
    'planos',
    'quanto',
  ]);
});

test('um dia a mais não troca a ordem', () => {
  let e = ver(inicio(), '2027-01-18');
  e = usar(e, 'planos', '2027-01-19', '2027-01-20', '2027-01-21');
  assert.deepEqual(copia(ver(e, '2027-01-25').ordem.exercicio).slice(0, 2), ['musica', 'planos']);
});

test('cartão que o perfil não mostrava não é recolhido ao aparecer', () => {
  const sem = TODOS.filter(i => i != 'gostos');
  const e = usar(ver(null, '2027-01-04', sem), 'musica', '2027-01-05');
  assert.ok(!copia(ver(e, '2027-01-18').mais.exercicio).includes('gostos'));
});

test('uso antigo, de mais de 4 semanas, deixa de contar', () => {
  const e = ver(usar(inicio(), 'quanto', '2027-03-01'), '2027-03-08');
  assert.ok(copia(e.mais.exercicio).includes('musica'));
});
