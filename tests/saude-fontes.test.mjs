// Regras de saúde conferidas com diretrizes (docs/REGRAS-SAUDE.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './simulador/app.mjs';
import { readFileSync } from 'node:fs';

const app = carregar();
const cuidado = extra => {
  app.estado({ ...app.DEF, idade: '30', peso: '70', altura: '170', ...extra }, {});
  return app.ver(1).p.care;
};

test('diastólica de 110 já é pressão muito alta', () => {
  cuidado({ doe: ['has'] });
  assert.match(app.checagem(150, 110, 0), /Pressão muito alta/);
  assert.match(app.checagem(150, 109, 0), /acima de 160 por 100/);
});

test('antes dos 18 anos aparece a meta de movimento da OMS', () => {
  assert.match(cuidado({ idade: '15' }).T.join(' '), /60 minutos de movimento/);
  assert.doesNotMatch(cuidado({ idade: '18' }).T.join(' '), /60 minutos de movimento/);
});

test('fibra é o mínimo, não o total', () => {
  assert.match(cuidado({ doe: ['dislip'] }).F.join(' '), /pelo menos 25 g de fibras/);
});

test('carbamazepina avisa que o comprimido costuma ser com a refeição', () => {
  const lista = readFileSync(new URL('../gerado/remedios/lista.js', import.meta.url), 'utf8');
  assert.match(lista, /comprimidos costumam ser com a refeição/);
});
