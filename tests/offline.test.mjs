// Para abrir sem internet, tudo o que a página carrega precisa estar na lista do service worker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL(`../gerado/${f}`, import.meta.url), 'utf8');
const guardados = [
  ...ler('sw.js')
    .match(/const FILES = \[([\s\S]*?)\];/)[1]
    .matchAll(/'([^']+)'/g),
].map(m => m[1]);

test('todo script e estilo da página é guardado para uso sem internet', () => {
  const usados = [...ler('index.html').matchAll(/(?:src|href)="([^"#:]+\.(?:js|css))"/g)];
  assert.ok(usados.length > 20);
  assert.deepEqual(
    usados.map(m => m[1]).filter(f => !guardados.includes(f)),
    [],
  );
});

test('a lista não cita arquivo que não existe (senão a instalação falha inteira)', () => {
  const faltam = guardados.filter(
    f => f !== './' && !existsSync(new URL(`../gerado/${f}`, import.meta.url)),
  );
  assert.deepEqual(faltam, []);
});
