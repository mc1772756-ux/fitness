// Todo exercício precisa da sua fala na voz do app, usada no aviso e no anúncio do treino.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { carregar } from './simulador/app.mjs';

const tabela = JSON.parse(
  readFileSync(new URL('../public/vozes/voz-treino.json', import.meta.url), 'utf8'),
);

test('cada exercício tem fala gravada', () => {
  const app = carregar();
  const ids = Object.keys(app.EX);
  assert.ok(ids.length >= 150);
  assert.deepEqual(
    ids.filter(id => !tabela[id]),
    [],
  );
});

test('os começos do aviso têm fala gravada', () => {
  for (const id of ['_primeiro', '_proximo', '_ultima', '_concluido']) assert.ok(tabela[id], id);
});
