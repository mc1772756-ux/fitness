import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../gerado/plano/musculos.js');
const M = globalThis.window.Musculos;

const base = { sexo: 'm', idade: '30', peso: '70', altura: '175', doe: [], rem: [], lim: [] };
const com = extra => ({ ...base, ...extra });

test('panturrilha abaixo de 34 cm em homem e 33 cm em mulher', () => {
  assert.equal(M.panturrilhaBaixa(com({ panturrilha: '33.5' })), true);
  assert.equal(M.panturrilhaBaixa(com({ panturrilha: '34' })), false);
  assert.equal(M.panturrilhaBaixa(com({ sexo: 'f', panturrilha: '33' })), false);
  // sozinha não muda o treino: só depois de a pessoa aceitar
  assert.deepEqual(M.prioridade(com({ panturrilha: '32' })), []);
  globalThis.window.CorpoGuardar = { letras: () => ['k'] };
  assert.deepEqual(M.prioridade(com({ panturrilha: '32' })), ['k']);
  assert.deepEqual(M.prioridade(com({ idade: '16' })), []);
  delete globalThis.window.CorpoGuardar;
});

test('corrige pelo IMC', () => {
  // IMC 32,7: tira 7 cm da medida
  assert.equal(M.panturrilhaBaixa(com({ peso: '100', panturrilha: '40' })), true);
  assert.equal(M.panturrilhaBaixa(com({ peso: '100', panturrilha: '41' })), false);
});

test('não julga menor de idade, gestante ou campo vazio', () => {
  for (const extra of [{ idade: '16' }, { sexo: 'f', doe: ['gest'] }, {}]) {
    const p = com({ panturrilha: extra.idade || extra.doe ? '28' : '', ...extra });
    assert.equal(M.panturrilhaBaixa(p), false);
  }
});

test('caminhada extra só para quem quer emagrecer e não tem restrição', () => {
  const p = com({ obj: 'emagrecer', nivel: 'int' });
  assert.equal(M.minutosExtra(p), 50);
  for (const extra of [
    { nivel: 'ini' },
    { idade: '60' },
    { doe: ['has'] },
    { rem: ['betab'] },
    { lim: ['joelho'] },
    { pend: true },
    { obj: 'saude' },
  ]) {
    assert.equal(M.minutosExtra({ ...p, ...extra }), 0, JSON.stringify(extra));
  }
});

test('recusa medida fora da faixa', () => {
  assert.equal(M.erro({ braco: '32', coxa: '', panturrilha: '36' }), null);
  assert.equal(M.erro({ coxa: '5' })[1], 'coxa');
});
