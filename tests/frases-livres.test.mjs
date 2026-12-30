// Frase livre: a lista de frases com os fatos certos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';
import { medir } from './frases-livres-medir.mjs';

test('frases comuns, com erro, gíria e as que não podem virar fato', () => {
  const lista = JSON.parse(readFileSync(new URL('./frases-livres.json', import.meta.url)));
  const r = medir(lista);
  assert.ok(r.precisao >= 0.98, `anotados certos ${r.precisao} ${JSON.stringify(r.erros)}`);
  assert.ok(r.achados >= 0.85, `encontrados ${r.achados} ${JSON.stringify(r.erros)}`);
  assert.equal(r.indevidos, 0, JSON.stringify(r.erros));
});
