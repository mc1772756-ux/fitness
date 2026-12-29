// O servidor só busca no archive.org os capítulos dos livros da lista, e o acervo é coerente.
import { test } from 'node:test';
import A from 'node:assert';
import { readFileSync } from 'node:fs';
import { livro } from '../src/livro.ts';
import { LIVROS } from '../src/livros-ids.ts';

const texto = readFileSync(new URL('../public/livros/acervo.js', import.meta.url), 'utf8');
const { categorias, livros } = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf(';')));

test('todo livro da tela é aceito pelo servidor, com nome de capítulo válido', () => {
  A.equal(livros.length, LIVROS.size);
  for (const [id, , , categoria, , capitulos] of livros) {
    A.ok(LIVROS.has(id), id);
    A.ok(categorias[categoria], id);
    A.ok(capitulos.length, id);
    for (const [arquivo] of capitulos) A.match(`${arquivo}_64kb.mp3`, /^[\w-]+_64kb\.mp3$/);
  }
});

test('busca só item da lista e repassa só o pedaço pedido', async t => {
  const pedidos = [];
  t.mock.method(globalThis, 'fetch', async (url, opcoes) => {
    pedidos.push([url, opcoes.headers]);
    return new Response('som', { status: 206, headers: { 'content-range': 'bytes 0-2/3' } });
  });
  const id = livros[0][0];
  const arquivo = `${livros[0][5][0][0]}_64kb.mp3`;
  const pedir = (caminho, opcoes) => livro(new Request(`https://app.test${caminho}`, opcoes));
  const res = await pedir(`/livro/${id}/${arquivo}`, {
    headers: { range: 'bytes=0-2', cookie: 'x=1' },
  });
  A.equal(res.status, 206);
  A.equal(res.headers.get('content-type'), 'audio/mpeg');
  A.equal(res.headers.get('content-range'), 'bytes 0-2/3');
  A.deepEqual(pedidos, [[`https://archive.org/download/${id}/${arquivo}`, { range: 'bytes=0-2' }]]);

  for (const caminho of [
    `/livro/outro_item/${arquivo}`,
    `/livro/${id}/segredo.pdf`,
    `/livro/${id}/..%2F..%2Fa_64kb.mp3`,
    `/livro/${id}`,
  ])
    A.equal((await pedir(caminho)).status, 404, caminho);
  A.equal((await pedir(`/livro/${id}/${arquivo}`, { method: 'POST' })).status, 405);
  A.equal(pedidos.length, 1);
});
