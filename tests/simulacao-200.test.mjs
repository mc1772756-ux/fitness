// O que a simulação de 200 pessoas mudou: alergia guardada por pessoa e porção para gasto alto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
  ponte: `Object.assign(globalThis.__app, {
    alergiaNo: (p, texto) => window.Alergia.texto(p, texto),
    porcao: () => planoHoje(),
    descanso: v => Guardado.gravar('passo-prato-descanso', v),
    gasto: () => gastoSemana(pf()) });`,
});
const perfil = extra => ({ ...app.DEF, sexo: 'm', idade: '30', altura: '185', ...extra });

test('o texto já lido para uma pessoa não vale para outra', () => {
  const com = a => perfil({ temAlergia: 'sim', alergias: [a] });
  const texto = 'Pão com queijo';
  /* a lista vem de dentro do app: compara como texto */
  const no = p => app.alergiaNo(p, texto).join();
  assert.equal(no(com('leite')), 'Leite');
  assert.equal(no(com('gluten')), 'Trigo e glúten');
  assert.equal(no(com('peixe')), '');
  /* "queijo" escrito em Outra vale também como a caixa do leite */
  assert.equal(no({ ...com('peixe'), alergiaOutra: 'queijo' }), 'Leite,queijo');
});

test('gasto muito alto recebe porção maior que 1,5 e até cinco lanches', () => {
  app.estado(perfil({ peso: '125', obj: 'saude', nivel: 'adv', trab: 'pesado' }), {});
  assert.ok(app.metas().kcal >= 3500, String(app.metas().kcal));
  const h = app.porcao();
  assert.ok(h.f.some(f => f > 1.5) && h.f.every(f => f <= 2), String(h.f));
  assert.ok(h.extras.length <= 5);
});

test('com doença marcada a porção para em 1,5 e os reforços em três', () => {
  for (const d of ['has', 'cardio', 'ta']) {
    const doe = { doe: [d], lib: 'sim' };
    app.estado(perfil({ peso: '125', obj: 'saude', nivel: 'adv', trab: 'pesado', ...doe }), {});
    const h = app.porcao();
    assert.ok(h.f.every(f => f <= 1.5), `${d}: ${h.f}`);
    assert.ok(h.extras.length <= 3, `${d}: ${h.extras.length}`);
  }
});

test('mudar o descanso refaz o gasto guardado', () => {
  app.estado(perfil({ peso: '80', trab: 'sentado', nivel: 'int', dias: [1, 2, 3, 4, 5] }), {});
  app.descanso('curto');
  const curto = app.gasto();
  app.descanso('longo');
  assert.ok(app.gasto() > curto, `${curto} ${app.gasto()}`);
});
