// O descanso muda com o exercício, sem encurtar para quem tem cuidado de saúde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { doIndex } from './fonte.mjs';

const EX = { terra: { w: 1 }, rosca: { w: 1 }, agachamento: {}, prancha: {}, alongar: {} };
const HL = { terra: 'gct', rosca: 'b', agachamento: 'tg', prancha: 'a', alongar: '' };
const perfil = { nivel: 'ini', idade: 30, care: { d: {}, m: {} } };
const contexto = vm.createContext({
  window: {},
  EX,
  HL,
  L: { ini: 0, int: 1, adv: 2 },
  pf: () => perfil,
  podeEncurtar: p => !p.care.d.has && !(p.idade >= 65),
  descansoEscolhido: n => n,
});
vm.runInContext(doIndex('app/plano/descanso'), contexto);
const de = (id, mais = {}) => {
  Object.assign(perfil, { nivel: 'ini', idade: 30, care: { d: {}, m: {} } }, mais);
  return contexto.descansoDe(id);
};

test('força com peso descansa mais, abdômen e alongamento menos', () => {
  assert.equal(de('terra'), 90);
  assert.equal(de('agachamento'), 60);
  assert.equal(de('rosca'), 45);
  assert.equal(de('prancha'), 45);
  assert.equal(de('alongar'), 30);
});

test('qualquer doença ou remédio marcado mantém o piso antigo', () => {
  for (const d of ['renal', 'outra', 'ta', 'dm1', 'predm'])
    assert.equal(de('alongar', { care: { d: { [d]: 1 }, m: {} } }), 60, d);
  for (const m of ['glp1', 'insulina', 'sulf', 'outro'])
    assert.equal(de('prancha', { care: { d: {}, m: { [m]: 1 } } }), 60, m);
  assert.equal(de('rosca', { nivel: 'adv', care: { d: { renal: 1 }, m: {} } }), 75);
});

test('com pressão, diabetes ou 65+, nunca menos do que antes', () => {
  assert.equal(de('alongar', { care: { d: { has: 1 }, m: {} } }), 90);
  assert.equal(de('rosca', { care: { d: { dm2: 1 }, m: {} } }), 60);
  assert.equal(de('prancha', { idade: 70 }), 60);
  assert.equal(de('terra', { idade: 70 }), 90);
});
