// Alergia alimentar: bloqueio total, diferente do "não como".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
const perfil = extra => ({
  ...app.DEF,
  sexo: 'f',
  idade: '40',
  peso: '70',
  altura: '165',
  obj: 'musculo',
  ...extra,
});
const alergico = (alergias, extra = {}) => perfil({ temAlergia: 'sim', alergias, ...extra });
const pratos = p => {
  app.estado(p, {});
  return [0, 1, 2, 3].flatMap(i => app.cardapio(i));
};
const PROIBIDO = {
  leite: /\bleite\b(?! de coco)|queijo|iogurte|ricota|mussarela|whey/i,
  ovo: /\bovos?\b|omelete|crepioca/i,
  gluten: /\bpão\b|macarrão|aveia|trigo/i,
  peixe: /peixe|atum|sardinha|pintado/i,
  amendoim: /amendoim/i,
  castanha: /castanha|caju/i,
  soja: /soja|tofu/i,
};

test('nenhum prato, ingrediente ou preparo traz o alérgeno', () => {
  for (const [a, re] of Object.entries(PROIBIDO)) {
    const L = pratos(alergico([a]));
    assert.ok(L.length, `${a}: sem nenhum prato`);
    for (const o of L) {
      const nomes = o.f.map(k => app.FOOD[k][0]);
      assert.doesNotMatch([o.x[0], o.x[6] || '', ...nomes].join(' . '), re, `${a}: ${o.x[0]}`);
    }
  }
});

test('industrializado que pode conter o alérgeno também sai', () => {
  const usa = (a, k) => pratos(alergico([a])).some(o => o.f.includes(k));
  assert.ok(!usa('leite', 'pao') && !usa('leite', 'paof'));
  assert.ok(!usa('soja', 'atum') && !usa('soja', 'linguica'));
  assert.ok(!usa('amendoim', 'castanha'));
});

test('alergia escrita em "Outra" também bloqueia', () => {
  const L = pratos(alergico([], { alergiaOutra: 'Tomates, kiwi' }));
  assert.ok(L.length && !L.some(o => o.f.includes('tomate')));
  assert.ok(!L.some(o => /tomate/i.test(o.x[0] + (o.x[6] || ''))));
});

test('quem responde Não vê o cardápio inteiro, mesmo com alergia antiga marcada', () => {
  const todos = pratos(perfil({})).length;
  const nao = perfil({ temAlergia: 'nao', alergias: ['leite'] });
  assert.equal(pratos(nao).length, todos);
});

test('semana, reforços e lista de compras respeitam a alergia', () => {
  app.estado(alergico(['leite', 'ovo']), {});
  const { dias, planos } = app.semana();
  const todos = [...dias.flat(), ...planos.flatMap(p => p.extras)].filter(Boolean);
  assert.ok(todos.length);
  for (const o of todos)
    assert.ok(!o.f.some(k => ['leite', 'queijo', 'iogurte', 'ovo', 'ovof', 'pao'].includes(k)));
});

test('bebida, proteína e refeição fixa', () => {
  const p = alergico(['leite', 'soja']);
  const bebidas = app.BebidaMenu.podem({
    dieta: [],
    evitar: '',
    gosto: {},
    dm: false,
    vetados: [],
    perfil: p,
  });
  assert.deepEqual([...bebidas], ['Água', 'Suco de laranja']);
  const pode = app.Proteina.permitidos({ ...p, care: { d: {} } });
  assert.ok(!pode('leite') && !pode('queijo') && !pode('tofu') && pode('frango'));
  const fixa = { tipo: 'fixa', i: 0, dias: [0, 1, 2, 3, 4, 5, 6], o: 'Pão com queijo' };
  const rotina = { ...p, refrotina: [fixa] };
  assert.equal(app.fixaDe(rotina, 0, 1), null);
});

test('"Outra" vale como a caixa, aceita plural e não casa pedaço de palavra', () => {
  const outra = t => alergico([], { alergiaOutra: t });
  assert.ok(!pratos(outra('trigo')).some(o => o.f.includes('paof')));
  assert.ok(!pratos(outra('soja')).some(o => o.f.includes('tofu')));
  const t = (dito, nome) => app.Alergia.texto(outra(dito), nome).length > 0;
  assert.ok(t('limões', 'Suco de limão') && t('camarões', 'Camarão grelhado'));
  assert.ok(t('morango', 'Vitamina de morangos'));
  assert.ok(!t('mel', 'Melancia'));
  assert.equal(app.Alergia.tem(outra('x, -')), false);
});

test('nomes que não dizem o alérgeno também avisam', () => {
  const casos = {
    leite: ['Cream cheese', 'Coalhada', 'Brigadeiro'],
    ovo: ['Quindim', 'Gemada', 'Bolo de cenoura', 'Frango empanado'],
    gluten: ['Pãozinho', 'Esfiha de carne', 'Espaguete', 'Kibe assado', 'Granola', 'Miojo'],
    peixe: ['Tucunaré frito', 'Truta grelhada'],
    amendoim: ['Pé-de-moleque'],
    gergelim: ['Hummus'],
  };
  for (const [a, nomes] of Object.entries(casos))
    for (const n of nomes) assert.ok(app.Alergia.texto(alergico([a]), n).length, `${a}: ${n}`);
  assert.equal(app.Alergia.texto(alergico(['castanha']), 'Noz-moscada').length, 0);
  assert.equal(app.Alergia.texto(alergico(['leite']), 'Leite de amendoim').length, 0);
});

test('semanas temáticas não trazem o alérgeno', () => {
  for (const tema of ['veg', 'semfogo', 'eco', 'festas']) {
    app.guardar('passo-prato-tema', JSON.stringify({ id: tema, ate: app.hoje() }));
    assert.equal(app.Tematicas.ativa(), tema);
    for (const [a, re] of Object.entries(PROIBIDO))
      for (const o of pratos(alergico([a]))) {
        const nomes = o.f.map(k => app.FOOD[k][0]);
        const tudo = [o.x[0], o.x[6] || '', ...nomes].join(' . ');
        assert.doesNotMatch(tudo, re, `${tema}, ${a}: ${o.x[0]}`);
      }
  }
  app.guardar('passo-prato-tema', 'null');
});

test('peixe à delícia e sururu avisam na foto e na busca', () => {
  const ve = (a, nome) => app.Alergia.texto(alergico([a]), nome).length > 0;
  for (const a of ['peixe', 'leite', 'gluten']) assert.ok(ve(a, 'Peixe à delícia'), a);
  assert.ok(ve('frutos', 'Sururu com leite de coco'));
  assert.ok(!ve('leite', 'Sururu com leite de coco'));
});

test('molho branco avisa leite e trigo mesmo sem o nome do prato', () => {
  for (const a of ['leite', 'gluten'])
    assert.ok(app.Alergia.texto(alergico([a]), 'Peixe com molho branco').length, a);
});

test('prato "sem X" escolhido hoje sai se o resto dele tem o alérgeno', () => {
  const a = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
    ponte: `Object.assign(globalThis.__app, { hoje: () => today(), menu: () => MENU });`,
  });
  const eu = extra => ({ ...perfil(extra), sexo: 'f' });
  a.estado(eu({}), {});
  let achou;
  for (const [i, [, lista]] of a.menu().entries())
    for (const x of lista) {
      const f = x[4].split(' ');
      if (achou || f.length < 3 || !f.some(k => k.startsWith('ovo'))) continue;
      for (const sem of f.filter(k => !k.startsWith('ovo'))) {
        const recusa = { type: 'recusa', date: a.hoje(), slot: i, n: x[0], sem, at: 1 };
        a.estado(eu({}), { r: recusa });
        if (a.escolha(i)?.x[0].includes('(sem ')) {
          achou = { i, recusa };
          break;
        }
      }
    }
  assert.ok(achou, 'nenhum prato de ovo com versão "sem"');
  a.estado(alergico(['ovo']), { r: achou.recusa });
  const depois = a.escolha(achou.i);
  assert.ok(!depois?.f.some(k => k.startsWith('ovo')), depois?.x[0]);
});

test('homus conta como gergelim', () => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const p = { ...app.DEF, temAlergia: 'sim', alergias: ['gergelim'] };
  assert.ok(app.Alergia.texto(p, 'Homus com palitos de cenoura').length);
});

test('rocambole de carne moída avisa leite, ovo, trigo e soja', () => {
  for (const a of ['leite', 'ovo', 'gluten', 'soja'])
    assert.ok(app.Alergia.texto(alergico([a]), 'Rocambole de carne moída').length, a);
});
