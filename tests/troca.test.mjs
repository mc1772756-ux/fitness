// "Faltou algo" e frutas e verduras da época.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const T0 = Date.parse('2026-01-05T12:00:00');
const abrir = (perfil = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' };
  app.dia = n => app.relogio(T0 + n * 864e5);
  app.perfil = p => app.estado({ ...base, ...perfil, ...p }, {});
  app.dia(0);
  app.perfil();
  return app;
};
const trocaveis = (app, i) =>
  app
    .escolha(i)
    .x[4].split(' ')
    .filter(k => app.Troca.opcoes(i, app.escolha(i).x, k).length);

test('o que acabou sai de todas as refeições de hoje e a porção é recalculada', () => {
  const app = abrir();
  app.virarSemana();
  const antes = app.escolha(1).x;
  const [k] = trocaveis(app, 1);
  assert.ok(app.Troca.marcar(1, k));
  const o = app.escolha(1);
  assert.equal(o.x[0], antes[0]);
  assert.ok(!o.x[4].split(' ').includes(k));
  const [de, para] = o.troca[0];
  assert.equal(de, k);
  assert.equal(o.x[5][para], app.Troca.peso(de, para, app.Troca.gramas(antes)[de]));
  for (let i = 0; i < 4; i++) assert.ok(!app.escolha(i).x?.[4].split(' ').includes(k), `${i}`);
});

test('desfazer volta o prato, e a troca não passa para o dia seguinte', () => {
  const app = abrir();
  app.virarSemana();
  const antes = app.escolha(1).x;
  const [k] = trocaveis(app, 1);
  app.Troca.marcar(1, k);
  app.Troca.desfazer(1);
  assert.equal(app.escolha(1).x[4], antes[4]);
  app.Troca.marcar(1, k);
  app.dia(1);
  assert.ok(!app.escolha(1).troca);
});

test('com a compra fixa, o que acabou fica zerado até a pessoa comprar de novo', () => {
  const app = abrir();
  app.virarSemana();
  app.Compra.fixar();
  const [k] = trocaveis(app, 1);
  app.Troca.marcar(1, k);
  app.virarSemana();
  assert.equal(app.Compra.estoque()[app.Troca.chave(k)], 0);
  app.Compra.voltou(app.Troca.chave(k));
  assert.ok(app.Compra.estoque()[app.Troca.chave(k)] > 0);
});

test('a troca só oferece o que a pessoa pode comer', () => {
  const app = abrir({ dieta: ['v', 'e'], evitar: 'soja' });
  const animal = 'frango coxa carne moida porco peixe atum sardinha linguica ovo leite iogurte';
  const pode = app.Troca.permitidos(1);
  for (const k of [...animal.split(' '), 'queijo', 'tofu']) assert.ok(!pode.has(k), k);
});

test('safra por mês', () => {
  const app = abrir();
  assert.ok(app.Safra.tem('tomate', '2026-01-05'));
  assert.ok(!app.Safra.tem('tomate', '2026-06-05'));
  assert.equal(app.Safra.pontos(['tomate', 'salada', 'cebola'], '2026-01-05'), 1);
});

test('a marmita leva a troca feita antes do preparo', () => {
  const app = abrir();
  app.virarSemana();
  const [k] = trocaveis(app, 1);
  app.Troca.marcar(1, k);
  const x = app.escolha(1).x;
  app.Marmita.criar(1, x[0], 3, 1);
  assert.equal(app.escolha(1).x[4], x[4]);
  app.dia(1);
  assert.equal(app.escolha(1).x[4], x[4]);
});

test('outra opção não devolve o que acabou em outra refeição', () => {
  const app = abrir();
  app.virarSemana();
  const [k, outro] = trocaveis(app, 1);
  app.Troca.marcar(1, outro);
  app.Troca.marcar(1, k);
  for (let n = 0; n < 8; n++) {
    app.Troca.outra(1);
    const tem = app.escolha(1).x[4].split(' ');
    assert.ok(!tem.includes(outro) && !tem.includes(k), tem.join(' '));
  }
});

test('com a compra fixa, o gasto de hoje conta o substituto', () => {
  const app = abrir();
  app.virarSemana();
  app.Compra.fixar();
  const [k] = trocaveis(app, 1);
  app.Troca.marcar(1, k);
  app.virarSemana();
  const [, para] = app.escolha(1).troca[0];
  assert.ok(app.Compra.ler().gasto['2026-01-05'][para] > 0);
});
