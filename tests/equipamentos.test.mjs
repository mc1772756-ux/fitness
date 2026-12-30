// "Minha cozinha": sem o aparelho, o prato que precisa dele não aparece.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const abrir = (...aparelhos) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  app.estado({ ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' }, {});
  if (aparelhos.length) app.guardar(app.Equipamentos.CHAVE, JSON.stringify(aparelhos));
  return app;
};
const todos = app => app.MENU.flatMap(([, lista]) => lista);
const sugeridos = app => [0, 1, 2, 3].flatMap(i => app.cardapio(i));

test('sem marcar nada, o cardápio não muda', () => {
  const app = abrir();
  assert.deepEqual(Array.from(app.Equipamentos.falta(todos(app)[0])), []);
  assert.ok(sugeridos(app).some(o => /air fryer/.test(o.x[6] || '')));
  assert.ok(sugeridos(app).some(o => /frigideira/i.test(o.x[6] || '')));
});

test('só fogão: nada de air fryer, forno, micro-ondas ou liquidificador', () => {
  const app = abrir('fogao');
  const lista = sugeridos(app);
  assert.ok(lista.length > 40);
  for (const o of lista)
    assert.doesNotMatch(
      `${o.x[0]} ${o.x[6] || ''}`,
      /air fryer|micro-ondas|liquidificador|\bforno\b|\basse\b|assad[oa]\b.*salada de folhas/i,
    );
});

test('só air fryer: nada vai ao fogo, e toda refeição tem sugestão', () => {
  const app = abrir('airfryer');
  for (let i = 0; i < 4; i++) {
    const lista = app.cardapio(i);
    assert.ok(lista.length >= 2, `refeição ${i}`);
    for (const o of lista) {
      assert.deepEqual(Array.from(app.Equipamentos.falta(o.x)), [], o.x[0]);
      assert.doesNotMatch(o.x[6] || '', /frigideira|panela|cozinhe|refogue|grelhe/i, o.x[0]);
      assert.ok(!/arroz|feij|macarr/i.test(o.x[0]), o.x[0]);
    }
  }
});

test('receitas na air fryer têm temperatura e tempo em toda frase que assa', () => {
  const app = abrir();
  const air = todos(app).filter(x => /na air fryer/.test(x[0]));
  assert.ok(air.length >= 15);
  for (const x of air)
    for (const frase of x[6].split('.').filter(f => /\basse\b/i.test(f)))
      assert.match(frase, /na air fryer a \d+ °C por \d+ minutos/, x[0]);
});

test('a semana e a compra também respeitam os aparelhos', () => {
  const app = abrir('micro', 'airfryer');
  for (const o of app.virarSemana().dias.flat().filter(Boolean))
    assert.deepEqual(Array.from(app.Equipamentos.falta(o.x)), [], o.x[0]);
});
