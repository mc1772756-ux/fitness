// Variedade do cardápio: pratos, bases e proteínas alternam entre os dias.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
const { Variar } = app;
const PERFIS = [{}, { gasto: 'eco' }, { doe: ['dm2'] }, { regiao: 'ne' }, { dieta: ['e'] }];
const BASE = { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' };
const dias = (perfil, n) =>
  Array.from({ length: n }, (_, d) => {
    app.relogio(Date.parse('2026-01-25T12:00:00') + d * 864e5);
    app.estado({ ...BASE, ...perfil }, {});
    return [0, 1, 2, 3].map(i => app.escolha(i));
  });
const maisVezes = lista => Math.max(...lista.map(a => lista.filter(b => b === a).length).concat(0));

for (const perfil of PERFIS)
  test(`duas semanas variadas: ${JSON.stringify(perfil)}`, () => {
    const D = dias(perfil, 14);
    for (const i of [0, 1, 2, 3]) {
      const nomes = D.map(d => d[i].x[0]);
      assert.ok(new Set(nomes).size >= 6, `refeição ${i}: ${new Set(nomes).size} pratos`);
    }
    assert.ok(maisVezes(D.map(d => Variar.nome(d[0].f[0]))) <= 7, 'mesma base no café');
    const comOvo = D.filter(d => d.filter(o => o.f.some(k => Variar.nome(k) === 'ovo')).length > 2);
    assert.equal(comOvo.length, 0, 'ovo em três refeições no mesmo dia');
  });

test('a semana não põe a mesma proteína em mais da metade dos almoços e jantares', () => {
  for (const perfil of PERFIS) {
    app.relogio(Date.parse('2026-01-25T12:00:00'));
    app.estado({ ...BASE, ...perfil }, {});
    const pratos = app.semana().dias.flatMap(d => [d[1], d[3]]);
    const proteinas = Array.from(pratos, o => Variar.proteina(o.f)).filter(Boolean);
    assert.ok(maisVezes(proteinas) <= 6, JSON.stringify(perfil));
  }
});

test('o reforço cobre a falta e não é sempre o mesmo', () => {
  const o = (nome, kcal, prot, f) => ({ x: [nome, kcal, prot], f, sc: 0 });
  const lista = [
    o('Frango', 200, 26, ['frango']),
    o('Atum', 180, 20, ['atum']),
    o('Ovo', 150, 13, ['ovo']),
    o('Banana', 90, 1, ['banana']),
  ];
  const escolhas = new Set();
  for (let n = 0; n < 30; n++) {
    const e = Variar.reforco(lista, 12, 100, [null, null, o('Prato ' + n, 0, 0, ['leite'])], []);
    assert.ok(e.x[2] >= 12, e.x[0]);
    escolhas.add(e.x[0]);
  }
  assert.equal(escolhas.size, 3);
});
