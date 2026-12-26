import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';
import { consumir, rede, LIVRE, OCUPADO } from '../src/limite.ts';
import { POR_APARELHO, POR_REDE, DOACOES_NO_TOTAL } from '../src/limite.ts';

// KV de mentira. "umaPorSegundo" imita a recusa do KV a gravações seguidas na mesma chave.
function espaco(umaPorSegundo = false) {
  const dados = new Map();
  const gravadas = new Set();
  return {
    dados,
    gravadas,
    get: async k => dados.get(k) ?? null,
    put: async (k, v) => {
      if (umaPorSegundo && gravadas.has(k)) throw new Error('KV PUT failed: 429 Too Many Requests');
      gravadas.add(k);
      dados.set(k, v);
    },
    delete: async k => void dados.delete(k),
  };
}

const conta = (chave, maximo) => ({ chave, maximo });
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const prato = '{"comida":true,"itens":[{"nome":"Feijão","gramas":100}],"dica":"Boa!","x":"extra"}';

function ambiente(extra = {}) {
  const FOTOS = espaco();
  const pedidos = [];
  return {
    pedidos,
    fotos: () => [...FOTOS.dados.keys()].filter(k => k.startsWith('foto:')),
    MODELO: 'm',
    AI: {
      run: async (_, entrada) => {
        pedidos.push(entrada);
        return { response: prato };
      },
    },
    FOTOS,
    ...extra,
  };
}

const post = (rota, corpo, ip = '203.0.113.7') =>
  new Request(`http://app.test${rota}`, {
    method: 'POST',
    headers: { origin: 'http://app.test', 'cf-connecting-ip': ip },
    body: JSON.stringify(corpo),
  });
const pedir = (env, aparelho, ip) =>
  worker.fetch(post('/api/prato', { texto: 'feijão', aparelho }, ip), env);
const erroDe = async r => (await r.json()).erro;

test('o arquivo principal só exporta funções (a Cloudflare recusa o resto)', async () => {
  const modulo = await import('../src/worker.ts');
  for (const [nome, v] of Object.entries(modulo))
    assert.ok(typeof v === 'function' || nome === 'default', nome);
});

test('cada aparelho tem o seu limite diário, e a casa não fica bloqueada', async () => {
  const env = ambiente();
  for (let i = 0; i < POR_APARELHO; i++) assert.equal((await pedir(env, id(1))).status, 200);
  const r = await pedir(env, id(1));
  assert.equal(r.status, 429);
  assert.equal(await erroDe(r), 'limite_dia');
  assert.equal((await pedir(env, id(2))).status, 200);
  assert.equal(env.pedidos.length, POR_APARELHO + 1);
});

test('trocar o código do aparelho não passa do limite da rede', async () => {
  const env = ambiente();
  for (let i = 0; i < POR_REDE; i++) assert.equal((await pedir(env, id(i))).status, 200);
  assert.equal(await erroDe(await pedir(env, id(999))), 'limite_rede');
  assert.equal((await pedir(env, id(999), '198.51.100.1')).status, 200);
});

test('sem código, a rede inteira divide um limite', async () => {
  const env = ambiente();
  for (let i = 0; i < POR_APARELHO; i++) await pedir(env);
  assert.equal(await erroDe(await pedir(env, 'inventado')), 'limite_dia');
});

test('rajada no mesmo instante não passa sem contar', async () => {
  const kv = espaco(true);
  const r = await Promise.all(Array.from({ length: 30 }, () => consumir(kv, 'g', [conta('a', 5)])));
  assert.equal(r.filter(x => x === LIVRE).length, 1);
  assert.equal(r.filter(x => x === OCUPADO).length, 29);
});

test('conta cheia não gasta a outra', async () => {
  const kv = espaco();
  const usar = (a, r) => consumir(kv, 'g', [conta(a, 1), conta(r, 2)]);
  await usar('a', 'r');
  assert.equal(await usar('a', 'r'), 0);
  assert.equal(await usar('b', 'r'), LIVRE);
  assert.equal(await usar('c', 'r'), 1);
});

test('no dia seguinte começa do zero', async () => {
  const kv = espaco();
  const usar = quando => consumir(kv, 'g', [conta('a', 1)], new Date(quando));
  assert.equal(await usar('2026-12-26T23:59:00Z'), LIVRE);
  assert.equal(await usar('2026-12-26T23:59:30Z'), 0);
  assert.equal(await usar('2026-12-27T00:01:00Z'), LIVRE);
});

test('o armazenamento não guarda IP nem código em claro', async () => {
  const env = ambiente();
  await pedir(env, id(1));
  const tudo = JSON.stringify([...env.FOTOS.dados]);
  assert.doesNotMatch(tudo, /203\.0\.113|000000000001|prato/);
});

test('se o armazenamento falhar, a análise continua', async () => {
  const FOTOS = { get: async () => Promise.reject(new Error('fora')), put: async () => {} };
  assert.equal((await pedir(ambiente({ FOTOS }), id(1))).status, 200);
});

test('no IPv6 conta o bloco da casa', () => {
  assert.equal(rede('2001:db8:1:2:aaaa::1'), rede('2001:0db8:0001:0002:ffff:1:2:3'));
  assert.notEqual(rede('2001:db8:1:2::1'), rede('2001:db8:1:3::1'));
  assert.equal(rede('::ffff:203.0.113.7'), '203.0.113.7');
});

test('o pedido à IA tem tamanho limitado e a resposta só traz o prato', async () => {
  const env = ambiente();
  const corpo = { texto: 'feijão', dieta: Array(5000).fill('v'), objetivo: 'constructor' };
  const r = await worker.fetch(post('/api/prato', corpo), env);
  assert.ok(JSON.stringify(env.pedidos[0]).length < 2000);
  assert.deepEqual(Object.keys(await r.json()), ['comida', 'itens', 'dica']);
});

test('doações têm limite no total e o que não é JPEG é recusado', async () => {
  const env = ambiente();
  const doar = (n, ip, imagem = 'data:image/jpeg;base64,/9j/AAAA') =>
    worker.fetch(
      post(
        '/api/foto',
        { id: id(n), permissao: true, imagem, itens: [{ nome: 'a', gramas: 1 }] },
        ip,
      ),
      env,
    );
  assert.equal((await doar(0, '10.0.0.1', 'data:image/jpeg;base64,AAAA')).status, 400);
  for (let i = 0; i < DOACOES_NO_TOTAL; i++)
    assert.equal((await doar(i, `10.0.${i}.1`)).status, 201);
  assert.equal((await doar(500, '10.1.0.1')).status, 429);
  assert.equal(env.fotos().length, DOACOES_NO_TOTAL);
});
