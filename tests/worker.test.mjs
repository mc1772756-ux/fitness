import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { buildPrompt, parseAnswer } from '../src/worker.ts';

const ok =
  '{"comida":true,"itens":[{"nome":"Feijão","gramas":100,"kcal":76,"proteina":5}],"dica":"Boa!"}';
const ambiente = (extra = {}) => {
  const kv = new Map();
  return {
    kv,
    MODELO: 'm',
    AI: { run: async () => ({ choices: [{ message: { content: ok } }] }) },
    FOTOS: {
      get: async k => kv.get(k) ?? null,
      put: async (k, v) => void kv.set(k, v),
      delete: async k => void kv.delete(k),
    },
    ASSETS: { fetch: async () => new Response('site') },
    ...extra,
  };
};
const post = (rota, corpo, origem = 'http://app.test') =>
  new Request(`http://app.test${rota}`, {
    method: 'POST',
    headers: origem ? { origin: origem } : {},
    body: JSON.stringify(corpo),
  });

test('a resposta da IA é lida mesmo dentro de bloco de código', () => {
  const r = parseAnswer({ choices: [{ message: { content: '```json\n' + ok + '\n```' } }] });
  assert.equal(r.itens[0].nome, 'Feijão');
});

test('o pedido à IA leva o texto da pessoa', () => {
  assert.match(
    JSON.stringify(buildPrompt({ temFoto: false, texto: 'dois ovos', objetivo: 'saude' })),
    /dois ovos/,
  );
});

test('analisa um prato descrito em texto', async () => {
  const r = await worker.fetch(post('/api/prato', { texto: 'feijão' }), ambiente());
  assert.equal(r.status, 200);
  assert.equal((await r.json()).itens.length, 1);
});

test('foto do copo devolve só a bebida da lista e o volume', async () => {
  const resposta = '{"bebida":"Vitamina estranha","ml":300,"extra":"x"}';
  const env = ambiente({ AI: { run: async () => ({ response: resposta }) } });
  const imagem = 'data:image/jpeg;base64,/9j/AAAA';
  const r = await worker.fetch(post('/api/prato', { modo: 'copo', imagem }), env);
  assert.deepEqual(await r.json(), { bebida: '', ml: 300 });
  const semFoto = await worker.fetch(post('/api/prato', { modo: 'copo', texto: 'suco' }), env);
  assert.equal(semFoto.status, 400);
});

test('recusa outro site, corpo vazio e foto sem permissão', async () => {
  assert.equal(
    (await worker.fetch(post('/api/prato', { texto: 'x' }, 'http://outro.test'), ambiente()))
      .status,
    403,
  );
  assert.equal((await worker.fetch(post('/api/prato', {}), ambiente())).status, 400);
  const env = ambiente();
  assert.equal((await worker.fetch(post('/api/foto', { id: 'x' }), env)).status, 403);
  assert.equal(env.kv.size, 0);
});

test('limite de uso responde 429', async () => {
  const r = await worker.fetch(
    post('/api/prato', { texto: 'x' }),
    ambiente({ LIMITE: { limit: async () => ({ success: false }) } }),
  );
  assert.equal(r.status, 429);
});

test('o resto vai para os arquivos do site', async () => {
  assert.equal(
    await (await worker.fetch(new Request('http://app.test/'), ambiente())).text(),
    'site',
  );
});

test('a versão publicada é informada sem guardar em cache', async () => {
  const env = ambiente({ VERSAO: { id: 'abc' } });
  const res = await worker.fetch(new Request('http://app.test/api/versao'), env);
  assert.deepEqual(await res.json(), { v: 'abc' });
  assert.equal(res.headers.get('cache-control'), 'no-store');
});
