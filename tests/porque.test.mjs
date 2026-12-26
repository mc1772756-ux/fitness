import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../gerado/plano/porque.js');
const Porque = globalThis.window.Porque;

test('todo item tem título, texto e fonte com DOI', () => {
  for (const i of [...Porque.TREINO, ...Porque.DIETA, Porque.FALA, Porque.PRESSAO]) {
    assert.ok(i.t && i.x && i.f.length);
    for (const [, doi] of i.f) assert.match(doi, /^10\.\d{4,}\//);
  }
});

test('a fala só aparece para quem toma betabloqueador', () => {
  const sem = Porque.montar({ care: { m: {} } });
  const com = Porque.montar({ care: { m: { betab: 1 } } });
  assert.doesNotMatch(sem, /guiar pela fala/);
  assert.match(com, /guiar pela fala/);
});

test('os textos não levam links: as fontes ficam no Perfil', () => {
  const html = Porque.montar({ care: { m: { betab: 1 }, d: { has: 1 } } });
  assert.doesNotMatch(html, /href=|doi\.org/);
  assert.match(html, /90 segundos com pressão alta/);
});

test('a seção inteira vem fechada, com o título como botão', () => {
  const html = Porque.montar({ care: { m: {} } });
  assert.match(html, /^<details class="tudo"><summary><h2>Por que esse treino\?<\/h2><\/summary>/);
  assert.doesNotMatch(html, /<details[^>]* open/);
});

test('comida, saúde e escolhas do app abrem e fecham separadas', () => {
  const html = Porque.montar({ care: { m: {} } });
  for (const t of ['De onde vêm as metas de comida', 'O que é escolha']) {
    assert.match(html, new RegExp(`<details class="grupo"><summary><h3>${t}`));
  }
});
