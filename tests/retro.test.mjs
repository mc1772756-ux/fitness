// Retrospectiva do mês e frases.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
ctx.window = ctx;
ctx.globalThis = ctx;
ctx.Guardado = { lerJson: (_, p) => p, gravarJson: () => true };
vm.createContext(ctx);
for (const f of ['evolucao/dados', 'frases/rodizio', 'frases/retro', 'retro/dados']) {
  vm.runInContext(readFileSync(new URL(`../gerado/${f}.js`, import.meta.url), 'utf8'), ctx);
}
const R = ctx.RetroDados;
const nomes = id => id.toUpperCase();
const treino = date => ({ type: 'treino', date, min: 30, at: 1 });
const carga = (date, kg) => ({ type: 'carga', id: 'supino', date, kg, reps: 10, at: 1 });
const peso = (date, a) => ({ type: 'med', k: 'peso', date, a, at: 1 });
const docs = {
  a: treino('2026-11-10'),
  b: treino('2026-12-01'),
  c: treino('2026-12-03'),
  d: carga('2026-11-10', 10),
  e: carga('2026-12-01', 12),
  f: carga('2026-12-03', 14),
  g: peso('2026-12-01', 80),
  h: peso('2026-12-20', 79),
};

test('junta o mês e fica com o último recorde de cada exercício', () => {
  const r = R.mes(docs, '2026-12', nomes, false);
  assert.deepEqual([r.treinos, r.antes, r.minutos, r.peso], [2, 1, 60, -1]);
  assert.equal(r.recordes.length, 1);
  assert.equal(r.recordes[0].marca, '14 kg × 10');
});

test('sem números, o peso não aparece', () => {
  assert.equal(R.mes(docs, '2026-12', nomes, true).peso, null);
});

test('meses e mês inicial', () => {
  assert.equal(R.anterior('2027-01'), '2026-12');
  assert.deepEqual([...R.meses(docs, '2027-01-03')], ['2027-01', '2026-12', '2026-11']);
  assert.equal(R.inicial(docs, '2027-01-03'), '2026-12');
  assert.equal(R.inicial(docs, '2027-01-20'), '2027-01');
});

test('o mês em andamento nunca é chamado de fraco', () => {
  const r = { treinos: 1, antes: 8, recordes: [] };
  assert.equal(R.humor(r, false)[0], 'normal');
  assert.equal(R.humor(r, true)[0], 'menos');
  for (const k of ['nenhum', 'recorde', 'mais', 'umAMais', 'menos', 'muitos', 'normal']) {
    assert.ok(ctx.Frases.lista['retro.' + k]);
  }
});
