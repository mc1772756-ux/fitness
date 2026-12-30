// Falhas achadas na revisão completa do código (24/12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { doIndex } from './fonte.mjs';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');

test('"não como" entende lácteos, carne suína e aves', () => {
  const dieta = doIndex('app/dieta');
  const sin = dieta.slice(dieta.indexOf('const SIN = ['), dieta.indexOf('function vetados'));
  const SIN = new Function(sin + 'return SIN;')();
  const tira = w => SIN.filter(([re]) => re.test(w)).flatMap(([, ks]) => ks.split(' '));
  for (const w of ['lacteo', 'laticinio', 'leite']) assert.ok(tira(w).includes('queijo'), w);
  for (const w of ['carne suina', 'carne de porco', 'suino', 'porco']) {
    assert.ok(tira(w).includes('porco'), w);
  }
  assert.ok(tira('galinha').includes('coxa'));
});

test('plano com impacto exige o Perfil respondido', async () => {
  for (const f of ['corrida', 'forca', 'posparto', 'lesao', 'regras']) {
    await import(`../gerado/objetivos/${f}.js`);
  }
  const R = globalThis.ObjRegras;
  const semResposta = { pend: true, idade: '', lim: [], care: { d: {}, m: {} } };
  for (const id of ['corrida', 'futebol', 'barra']) {
    assert.ok(R.impede(R.achar(id), semResposta), id);
  }
});
