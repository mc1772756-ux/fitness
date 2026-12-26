import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../gerado/plano/corpo.js');
const Corpo = globalThis.window.Corpo;

const base = { idade: '30', peso: '70', altura: '170', sexo: 'f', doe: [] };
const com = extra => ({ ...base, ...extra });

test('usa a bioimpedância antes das estimativas', () => {
  const r = Corpo.ver(com({ magra: '75', cintura: '90' }));
  assert.equal(r.origem, 'bio');
  assert.equal(r.magra, 75);
});

test('com cintura usa RFM', () => {
  // 64 - 20 x 170/80 + 12 = 33,5% de gordura
  const r = Corpo.ver(com({ cintura: '80' }));
  assert.equal(r.origem, 'cintura');
  assert.equal(r.magra, 67);
});

test('sem cintura ou com menos de 20 anos usa IMC', () => {
  assert.equal(Corpo.ver(com({})).origem, 'imc');
  assert.equal(Corpo.ver(com({ idade: '19', cintura: '80' })).origem, 'imc');
});

test('não calcula para menores nem gestantes', () => {
  for (const extra of [{ idade: '16' }, { doe: ['gest'] }]) {
    const p = com({ cintura: '100', ...extra });
    assert.equal(Corpo.ver(p), null);
    assert.equal(Corpo.risco(p), false);
    assert.equal(Corpo.texto(p), '');
  }
});

test('avisa risco a partir da cintura na metade da altura', () => {
  assert.equal(Corpo.risco(com({ cintura: '84' })), false);
  assert.equal(Corpo.risco(com({ cintura: '85' })), true);
  assert.match(Corpo.texto(com({ cintura: '85' })), /metade da altura/);
});
