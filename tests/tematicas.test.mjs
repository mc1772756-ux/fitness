// Semana temática: filtra o cardápio por 7 dias, sem passar por cima das restrições.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const DIA = 864e5;
const T0 = Date.parse('2026-01-05T12:00:00');
const abrir = (perfil = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' };
  app.dia = n => app.relogio(T0 + n * DIA);
  app.dia(0);
  app.estado({ ...base, ...perfil }, {});
  return app;
};
const semana = app => app.virarSemana().dias.flat().filter(Boolean);
const principais = app =>
  app
    .virarSemana()
    .dias.flatMap(d => [d[1], d[3]])
    .filter(Boolean);

test('vegetariana: a semana toda sem carne nem peixe', () => {
  const app = abrir();
  app.Tematicas.escolher('veg');
  for (const o of semana(app)) assert.ok(o.x[3].includes('v'), o.x[0]);
});

test('sem fogão: nenhum prato vai ao fogo, e o almoço varia', () => {
  const app = abrir();
  app.Tematicas.escolher('semfogo');
  for (const o of semana(app)) assert.ok(app.Tematicas.cabe(o, 'semfogo'), o.x[0]);
  assert.ok(new Set(principais(app).map(o => o.x[0])).size >= 6);
});

test('econômica: só a faixa de preço mais barata', () => {
  const app = abrir();
  app.Tematicas.escolher('eco');
  for (const o of principais(app)) assert.equal(o.pr, 1, o.x[0]);
});

test('festas: almoço e jantar de festa só enquanto o tema vale', () => {
  const app = abrir();
  const festa = () => principais(app).filter(o => o.x[7] === 'festas').length;
  assert.equal(festa(), 0);
  app.Tematicas.escolher('festas');
  assert.equal(festa(), 14);
  app.dia(7);
  assert.equal(app.Tematicas.ativa(), '');
  assert.equal(festa(), 0);
});

test('restrição vem antes do tema', () => {
  const app = abrir({ dieta: ['l'], evitar: 'ovo' });
  for (const id of ['veg', 'semfogo', 'eco', 'festas']) {
    app.Tematicas.escolher(id);
    for (const o of semana(app)) {
      assert.ok(o.x[3].includes('l'), `${id}: ${o.x[0]}`);
      assert.ok(!o.f.some(k => k === 'ovo' || k === 'ovof'), `${id}: ${o.x[0]}`);
    }
  }
});

test('escolher o tema refaz a compra já fixa', () => {
  const app = abrir();
  app.virarSemana();
  app.Compra.fixar();
  app.Tematicas.escolher('veg');
  for (const o of semana(app)) assert.ok(o.x[3].includes('v'), o.x[0]);
  assert.ok(!app.Compra.ler().itens.frango);
});

test('resumo junta treinos e refeições do tema, e fecha no fim da semana', () => {
  const app = abrir({ dias: [1, 3, 5] });
  app.Tematicas.escolher('veg');
  const refeicao = (date, n) => ({ type: 'meal', date, items: [{ n, kcal: 1, p: 1 }] });
  const prato = app.escolha(1).x[0];
  app.estado(
    { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165', dias: [1, 3, 5] },
    {
      a: { type: 'treino', date: '2026-01-05' },
      b: { type: 'treino', date: '2026-01-05' },
      c: { type: 'treino', date: '2026-01-04' },
      d: refeicao('2026-01-05', prato),
      e: refeicao('2026-01-05', 'Arroz, feijão e linguiça com couve'),
    },
  );
  assert.equal(app.Tematicas.frase(), 'Até agora: 1 dia de treino e 1 refeição do tema.');
  app.dia(7);
  assert.equal(
    app.Tematicas.frase(),
    'Semana vegetariana: 1 dia de treino (o plano tinha 3) e 1 refeição do tema.',
  );
  app.dia(14);
  assert.equal(app.Tematicas.frase(), '');
});
