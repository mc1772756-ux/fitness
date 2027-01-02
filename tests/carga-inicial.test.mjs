// Sem histórico, a carga começa leve, cabe nos pesos da pessoa e se acerta pela primeira série.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { doIndex } from './fonte.mjs';

const EX = { supino: { w: 1 }, desenvolvimento: { w: 1 }, legpress: { prop: 'press' } };
const HL = { supino: 'pbs', desenvolvimento: 'sb', legpress: 'tg' };
let perfil, historico, dor;
const ctx = vm.createContext({
  window: {},
  EX,
  HL,
  L: { ini: 0, int: 1, adv: 2 },
  pf: () => perfil,
  evo: () => dor,
  cargas: id => historico[id] || [],
  virgula: x => String(x).replace('.', ','),
  lugar: null,
});
vm.runInContext(doIndex('app/carga-inicial'), ctx);
const CI = ctx.window.CargaInicial;
const com = (mais = {}) => {
  perfil = {
    ...{ sexo: 'm', idade: 30, peso: 75, altura: 175, nivel: 'ini', local: 'academia' },
    ...{ eqcasa: [], pesos: '', lim: [], lesao: '', hist: '', care: { d: {} } },
    ...mais,
  };
  historico = {};
  dor = {};
};

test('começa leve e pesa menos para quem pede cuidado', () => {
  com();
  assert.equal(CI.inicial('supino'), 8);
  assert.equal(CI.inicial('legpress'), 45);
  for (const mais of [
    { idade: 70 },
    { care: { d: { has: 1 } } },
    { care: { d: { gest: 1 } } },
    { lim: ['ombro'] },
    { sexo: 'f' },
  ]) {
    com(mais);
    assert.ok(CI.inicial('supino') < 8, JSON.stringify(mais));
  }
  com();
  dor = { supino: { dor: true } };
  assert.ok(CI.inicial('supino') < 8);
});

test('sem peso ou idade no perfil, não chuta', () => {
  com({ peso: '' });
  assert.equal(CI.inicial('supino'), null);
  com({ idade: '' });
  assert.equal(CI.inicial('supino'), null);
});

test('só sugere os pesos que a pessoa tem em casa', () => {
  com({ local: 'casa', eqcasa: ['halteres'], pesos: '2 5 10' });
  assert.equal(CI.inicial('supino'), 5);
  assert.deepEqual([...CI.lerPesos('2,4,6')], [2, 4, 6]);
  assert.deepEqual([...CI.lerPesos('2,5; 5, 7,5')], [2.5, 5, 7.5]);
});

test('aprende com o que a pessoa já levanta', () => {
  com();
  historico = { supino: [{ kg: 12 }] };
  assert.ok(CI.inicial('desenvolvimento') > 4);
});

test('a primeira série acerta a seguinte', () => {
  com();
  assert.equal(CI.ajustar('supino', 8, 12, 3, 12).kg, 9);
  assert.equal(CI.ajustar('supino', 8, 12, 2, 12).kg, 8);
  assert.equal(CI.ajustar('supino', 8, 12, 0, 12).kg, 7);
  assert.equal(CI.ajustar('supino', 8, 7, 1, 12).kg, 7);
  com({ care: { d: { gest: 1 } } });
  assert.equal(CI.ajustar('supino', 4, 12, 3, 12).kg, 4);
});

test('cadeira extensora e flexora contam como aparelho', () => {
  com();
  EX.extensora = { maquina: 1 };
  HL.extensora = 't';
  assert.equal(CI.inicial('extensora'), 20);
  assert.equal(CI.texto('extensora', 20), '20 kg');
});
