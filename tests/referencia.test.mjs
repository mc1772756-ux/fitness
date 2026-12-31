// Quem não vê meta de calorias (gravidez, menores de 18…) também recebe comida suficiente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './simulador/app.mjs';

const app = carregar();
function dia(extra) {
  let kcal = 0;
  for (let d = 0; d < 7; d++) {
    app.relogio(Date.parse('2027-01-04T12:00:00') + d * 864e5);
    app.estado({ ...app.DEF, sexo: 'f', idade: '30', peso: '65', altura: '165', ...extra }, {});
    app.ver(1);
    kcal += app.sugestoes(1).total.k;
  }
  return { kcal: kcal / 7, metas: app.metas() };
}

test('gestante, menores de 18 e outra doença passam de 1.600 kcal, sem meta na tela', () => {
  for (const extra of [
    { doe: ['gest'] },
    { idade: '15', peso: '55', altura: '162' },
    { sexo: 'm', idade: '16', altura: '175' },
    { doe: ['outra'] },
    { doe: ['ta'] },
  ]) {
    const r = dia(extra);
    assert.ok(r.kcal > 1600, `${JSON.stringify(extra)}: ${Math.round(r.kcal)}`);
    assert.equal(r.metas.kcal, undefined);
  }
});

test('com doença renal a porção não cresce', () => {
  assert.ok(dia({ doe: ['renal'] }).kcal < 1400);
});
