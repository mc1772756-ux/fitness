import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Avisos, autorizacao, enderecoValido, horasValidas, novasChaves } from '../src/avisos.ts';
import worker from '../src/worker.ts';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const tela = () => {
  const c = vm.createContext({ window: {}, Frases: { lista: {} } });
  vm.runInContext(ler('frases/avisos.js'), c);
  vm.runInContext(ler('avisos/plano.js'), c);
  return { plano: c.window.AvisosPlano, lista: c.Frases.lista };
};

const DIA = {
  treino: '18:30',
  treinou: false,
  refeicoes: ['07:00', '12:30', '16:00', '19:30'],
  comeu: [false, false, false, false],
  agua: [510, 810],
  copos: 0,
  deitar: '23:00',
  hora: '18:30',
  acorda: 420,
  dorme: 1380,
  ocupado: [],
};
const TUDO = { treino: true, refeicao: true, agua: true, deitar: true };
const contexto = (extra = {}, dia = {}) => ({
  agora: new Date(2027, 0, 4, 5, 0).getTime(),
  hoje: '2027-01-04',
  escolha: TUDO,
  nome: 'Ana',
  calmo: false,
  semComida: false,
  ultimoTreino: '2027-01-03',
  dia: () => ({ ...DIA, ...dia }),
  dizer: chave => chave,
  dados: () => ({}),
  ...extra,
});
const { plano, lista } = tela();
const hora = a => new Date(a.quando).getHours() * 60 + new Date(a.quando).getMinutes();
const doDia = (l, d = 4) => l.filter(a => new Date(a.quando).getDate() == d);

test('cada situação tem 7 frases ou mais, sem falar de peso, doença ou remédio', () => {
  for (const [chave, frases] of Object.entries(lista)) {
    assert.ok(frases.length >= 7, chave);
    assert.equal(new Set(frases).size, frases.length, chave);
    for (const f of frases)
      assert.doesNotMatch(f, /peso|kg|balança|calori|doen|remédio|pressão|glic|dieta/i, f);
  }
  assert.ok(lista['avisos.agua'].length >= 14);
});

test('poucos por dia, só das chaves ligadas, nunca de madrugada', () => {
  const l = plano.montar(contexto());
  assert.ok(doDia(l).length <= 7);
  assert.ok(l.every(a => hora(a) >= 300));
  assert.ok(l.length <= 120);
  assert.deepEqual([...plano.montar(contexto({ escolha: {} }))], []);
  const soAgua = plano.montar(contexto({ escolha: { agua: true } }));
  assert.deepEqual([...new Set(doDia(soAgua).map(a => a.tipo))], ['agua']);
});

test('não lembra do que já foi feito', () => {
  const l = plano.montar(
    contexto({}, { treinou: true, comeu: [true, true, true, true], copos: 8 }),
  );
  assert.deepEqual([...doDia(l).map(a => a.tipo)], ['deitar']);
});

test('hora ocupada: espera acabar ou não avisa', () => {
  const l = plano.montar(
    contexto(
      {},
      {
        ocupado: [
          [720, 780],
          [1080, 1350],
        ],
      },
    ),
  );
  const tipos = doDia(l);
  assert.equal(hora(tipos.find(a => a.tipo == 'almoco')), 781);
  assert.equal(
    tipos.find(a => a.tipo == 'jantar'),
    undefined,
  );
});

test('transtorno alimentar: nada sobre comida', () => {
  const l = plano.montar(contexto({ semComida: true }));
  assert.ok(!l.some(a => ['cafe', 'almoco', 'jantar'].includes(a.tipo)));
});

test('frase calma e sem nome para quem tem dor, doença ou remédio', () => {
  const l = plano.montar(contexto({ calmo: true }));
  assert.ok(l.every(a => a.texto.startsWith('avisos.calmo.')));
  for (const a of l) assert.ok(lista[a.texto], a.texto);
});

test('parado há dias: sem dó; app sem abrir: um por dia e depois um dia sim, outro não', () => {
  const l = plano.montar(contexto({ ultimoTreino: '2026-12-30', nome: '' }));
  assert.equal(doDia(l).find(a => a.tipo == 'treino').texto, 'avisos.treino.volta');
  assert.deepEqual([...doDia(l, 8).map(a => a.tipo)], ['volta']);
  assert.equal(doDia(l, 12).length, 0);
  assert.equal(doDia(l, 17).length, 1);
});

test('o nome entra em parte das frases', () => {
  const l = plano.montar(contexto());
  assert.ok(l.some(a => a.texto.startsWith('Ana, ')));
  assert.ok(l.some(a => !a.texto.startsWith('Ana, ')));
});

test('o servidor só aceita endereços de aviso conhecidos e horários próximos', () => {
  assert.ok(enderecoValido('https://fcm.googleapis.com/fcm/send/abc'));
  assert.ok(enderecoValido('https://web.push.apple.com/abc'));
  for (const u of ['http://fcm.googleapis.com/a', 'https://exemplo.com/a', 'x', null])
    assert.ok(!enderecoValido(u), u);
  const agora = Date.now();
  assert.deepEqual(horasValidas([agora + 5000, 1, agora + 9e9, agora + 5000], agora), [
    agora + 5000,
  ]);
  assert.equal(horasValidas('x'), null);
  assert.equal(horasValidas(Array(200).fill(agora)), null);
});

test('assinatura do envio confere com a chave pública', async () => {
  const chaves = await novasChaves();
  const h = await autorizacao(chaves, 'https://fcm.googleapis.com/x', 'https://app.exemplo');
  const [, jwt, k] = h.match(/^vapid t=(.+), k=(.+)$/);
  assert.equal(k, chaves.publica);
  const [a, b, s] = jwt.split('.');
  const chave = await crypto.subtle.importKey(
    'raw',
    Buffer.from(k, 'base64url'),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify'],
  );
  const ok = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    chave,
    Buffer.from(s, 'base64url'),
    Buffer.from(`${a}.${b}`),
  );
  assert.ok(ok);
});

// SQLite de verdade no lugar do armazenamento do Durable Object
async function objeto() {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(':memory:');
  const estado = { alarme: null };
  const storage = {
    sql: {
      exec: (sql, ...v) => {
        const linhas = db.prepare(sql).all(...v);
        return { toArray: () => linhas };
      },
    },
    setAlarm: async t => void (estado.alarme = t),
    deleteAlarm: async () => void (estado.alarme = null),
  };
  return { o: new Avisos({ storage }), estado, db };
}
const EP = 'https://fcm.googleapis.com/fcm/send/abc';

test('na hora marcada envia, guarda o resto e esquece quem sumiu', async t => {
  const { o, estado, db } = await objeto();
  const pedidos = [];
  let status = 201;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    pedidos.push({ url, init });
    return new Response(null, { status });
  });
  const agora = Date.now();
  await o.guardar(EP, [agora - 1000, agora + 3600_000], 'https://app.exemplo');
  assert.ok(estado.alarme);
  await o.alarm();
  assert.equal(pedidos.length, 1);
  assert.equal(pedidos[0].init.body, undefined);
  assert.equal(estado.alarme, agora + 3600_000);
  db.exec(`UPDATE aparelho SET prox = 0, horas = '[${agora - 10}]'`);
  status = 410;
  await o.alarm();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM aparelho').get().n, 0);
  assert.equal(estado.alarme, null);
});

test('muito atrasado não envia; lista vazia apaga o aparelho', async t => {
  const { o, db } = await objeto();
  const envio = t.mock.method(globalThis, 'fetch', async () => new Response(null));
  await o.guardar(EP, [Date.now() - 3600_000], 'https://app.exemplo');
  await o.alarm();
  assert.equal(envio.mock.callCount(), 0);
  await o.guardar(EP, [Date.now() + 5000], 'https://app.exemplo');
  await o.guardar(EP, [], 'https://app.exemplo');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM aparelho').get().n, 0);
});

test('rota: confere origem, endereço e horários', async () => {
  const { o } = await objeto();
  const env = {
    AVISOS: {
      idFromName: n => n,
      get: () => ({ fetch: (u, i) => o.fetch(new Request(u, i)) }),
    },
  };
  const url = 'https://app.exemplo/api/avisos';
  const post = (body, origem = 'https://app.exemplo') =>
    worker.fetch(
      new Request(url, { method: 'POST', headers: { origin: origem }, body: JSON.stringify(body) }),
      env,
    );
  const horas = [Date.now() + 60_000];
  assert.equal((await post({ endpoint: EP, horas }, 'https://outro')).status, 403);
  assert.equal((await post({ endpoint: 'https://exemplo.com', horas })).status, 400);
  assert.equal((await post({ endpoint: EP, horas })).status, 200);
  const chave = await worker.fetch(new Request(url + '/chave'), env);
  assert.ok((await chave.json()).chave.length > 80);
});
