// Marmita e pratos favoritos.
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
  app.perfil = p => app.estado({ ...base, ...perfil, ...p }, {});
  app.dia(0);
  app.perfil();
  return app;
};
const nome = (app, i) => app.escolha(i).x[0];
const criar = (app, i, dias) => {
  const n = nome(app, i);
  app.Marmita.criar(i, n, dias, app.planoHoje().f[i]);
  return n;
};

test('o prato se repete pelos dias pedidos, com a mesma porção, e depois sai', () => {
  const app = abrir();
  app.virarSemana();
  const n = criar(app, 1, 4);
  const f = app.escolha(1).marmita;
  const s = app.virarSemana();
  for (let d = 0; d < 4; d++) {
    assert.equal(s.dias[d][1].x[0], n, `dia ${d}`);
    assert.equal(s.dias[d][1].marmita, f);
  }
  assert.ok(!s.dias[4][1].marmita);
  for (let d = 1; d < 4; d++) {
    app.dia(d);
    app.virarSemana();
    assert.equal(nome(app, 1), n, `dia ${d}`);
  }
  app.dia(4);
  assert.ok(!app.escolha(1).marmita);
});

test('a compra leva os ingredientes de todos os potes', () => {
  const app = abrir();
  app.virarSemana();
  app.Compra.fixar();
  criar(app, 1, 5);
  const o = app.escolha(1);
  const itens = app.virarSemana().r.itens;
  for (const [k, g] of Object.entries(app.Compra.usa(o.x)))
    assert.ok(itens[k] >= g * o.marmita * 5 - 0.1, k);
});

test('criar e cancelar não trocam as outras refeições de hoje', () => {
  const app = abrir();
  app.virarSemana();
  app.Compra.fixar();
  const antes = [0, 2, 3].map(i => nome(app, i));
  criar(app, 1, 3);
  app.virarSemana();
  assert.deepEqual(
    [0, 2, 3].map(i => nome(app, i)),
    antes,
  );
  app.Marmita.mudar(1, null);
  app.virarSemana();
  assert.deepEqual(
    [0, 2, 3].map(i => nome(app, i)),
    antes,
  );
  assert.ok(!app.escolha(1).marmita);
});

test('saúde acima da marmita: o que a pessoa não pode comer sai', () => {
  const app = abrir();
  criar(app, 1, 5);
  const o = app.escolha(1);
  app.perfil({ food: Object.fromEntries(o.f.map(k => [k.replace('ovof', 'ovo'), -1])) });
  assert.ok(!app.escolha(1)?.marmita);
});

test('favorito volta mais vezes, sem tomar a semana', () => {
  const conta = favorito => {
    const app = abrir();
    const todos = app.cardapio(1);
    const alvo = todos[todos.length - 1].x[0];
    if (favorito) app.Favoritos.alternar(alvo);
    let n = 0;
    for (let d = 0; d < 30; d++) {
      app.dia(d);
      n += nome(app, 1) === alvo;
    }
    return { n, semana: app.semana().dias.filter(d => d[1]?.x[0] === alvo).length };
  };
  const sem = conta(false),
    com = conta(true);
  assert.ok(com.n > sem.n, `${com.n} não passa de ${sem.n}`);
  assert.ok(com.n <= 15);
  assert.ok(com.semana >= 1 && com.semana <= 3, `na semana: ${com.semana}`);
});
