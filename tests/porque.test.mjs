import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../public/porque.js');
const Porque = globalThis.window.Porque;

test('todo item tem título, texto e fonte com DOI', () => {
  for (const i of [...Porque.TREINO, ...Porque.DIETA, Porque.FALA]) {
    assert.ok(i.t && i.x && i.f.length);
    for (const [, doi] of i.f) assert.match(doi, /^10\.\d{4,}\//);
  }
});

test('a fala só aparece para quem toma betabloqueador', () => {
  const sem = Porque.montar({ care: { m: {} } }, []);
  const com = Porque.montar({ care: { m: { betab: 1 } } }, []);
  assert.doesNotMatch(sem, /guiar pela fala/);
  assert.match(com, /guiar pela fala/);
});

test('lista as fontes dos cuidados da pessoa', () => {
  const html = Porque.montar({ care: { m: {} } }, [['Diabetes', 'https://doi.org/10.1/x']]);
  assert.match(html, /Cuidados da sua saúde/);
  assert.match(html, /10\.1\/x/);
});
