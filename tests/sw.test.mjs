import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const inicio = sw.indexOf('const FILES');
const bloco = sw.slice(inicio, sw.indexOf('];', inicio));
const lista = [...bloco.matchAll(/'([^']+)'/g)].map(m => m[1]);

/* um arquivo repetido ou que não existe faz o app inteiro deixar de abrir sem internet */
test('a lista do service worker não repete arquivos', () => {
  const repetidos = lista.filter((f, i) => lista.indexOf(f) !== i);
  assert.deepEqual(repetidos, []);
});

test('todos os arquivos da lista existem', () => {
  const faltam = lista.filter(f => !existsSync(new URL(`../public/${f}`, import.meta.url)));
  assert.deepEqual(faltam, []);
});

// esquecer o `npm run versao` deixaria o celular com o arquivo antigo
test('as somas em somas.js são as dos arquivos atuais', async () => {
  const { createHash } = await import('node:crypto');
  const somas = readFileSync(new URL('../public/somas.js', import.meta.url), 'utf8');
  const erradas = [...somas.matchAll(/'([^']+)': '([0-9a-f]+)'/g)].filter(([, f, soma]) => {
    const dado = readFileSync(
      new URL(`../public/${f === './' ? 'index.html' : f}`, import.meta.url),
    );
    return !createHash('sha256').update(dado).digest('hex').startsWith(soma);
  });
  assert.deepEqual(
    erradas.map(m => m[1]),
    [],
  );
});
