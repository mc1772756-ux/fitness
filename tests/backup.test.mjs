import test from 'node:test';
import assert from 'node:assert/strict';
await import('../gerado/aparelho/backup.js');
const { ler, montar, juntarCodigos } = globalThis.Backup;
const ctx = {
  def: { peso: '', dias: [], food: {}, plano: null },
  ex: ['ponte', 'marcha'],
  mk: ['peso'],
};
const base = x =>
  JSON.stringify({
    app: 'passo-e-prato',
    versao: 1,
    criado: '2026-12-23',
    prof: null,
    docs: {},
    ...x,
  });
const med = { type: 'med', date: '2026-12-01', k: 'peso', a: 80, at: 1 };

test('ida e volta mantém perfil, registros, preferências, fotos e tipos novos', () => {
  const docs = { 'med-1': med, 'sono-1': { type: 'sono', date: '2026-12-02', horas: 7 } };
  const foto = {
    id: 'foto-1',
    data: '2026-12-01',
    pose: 'lado',
    img: 'data:image/jpeg;base64,AAAA',
  };
  const r = ler(
    montar(
      { prof: { peso: '80', dias: [1, 3] }, docs },
      { 'passo-prato-som': '0' },
      [foto],
      '2026-12-23',
    ),
    ctx,
  );
  assert.deepEqual(r.docs, docs);
  assert.deepEqual(r.prof, { peso: '80', dias: [1, 3] });
  assert.deepEqual(r.local, { 'passo-prato-som': '0' });
  assert.deepEqual(r.fotos, [foto]);
});

test('recusa arquivo inválido, de outro app, vazio ou de versão mais nova', () => {
  for (const t of [
    '',
    'abc',
    '{"app":',
    '[]',
    'null',
    '{"app":"x"}',
    base({ versao: 2 }),
    base({ versao: '1' }),
    base({ docs: [] }),
    base({}),
  ])
    assert.ok(ler(t, ctx).erro, t);
  assert.match(ler(base({ versao: 2 }), ctx).erro, /mais nova/);
});

test('ignora registros quebrados e não deixa passar HTML nem chaves perigosas', () => {
  const r = ler(
    '{"app":"passo-e-prato","versao":1,"docs":{"__proto__":{"type":"x"},"perfil":{"type":"' +
      'x"},"a":{"type":"med","date":"2026-12-01","k":"zzz","a":1},"b":{"type":"meal","date":' +
      '"2026-12-01","items":null},"c":{"type":"treino","date":"ontem","kind":"forca"},"d":5,' +
      '"e":{"type":"meal","date":"2026-12-01","name":"<img src=x onerror=a()>","items":[]}},' +
      '"local":{"outro":"1","passo-prato-v1":"x"},"fotos":[{"id":"f","data":"2026-12-01","po' +
      'se":"lado","img":"javascript:1"}]}',
    ctx,
  );
  assert.deepEqual(Object.keys(r.docs), ['e']);
  assert.equal(r.docs.e.name, 'img src=x onerror=a()');
  assert.deepEqual(r.local, {});
  assert.equal(r.fotos.length, 0);
  assert.equal(r.ignorados, 7);
  assert.equal({}.type, undefined);
});

test('perfil com campo de formato errado perde só o campo', () => {
  assert.deepEqual(
    ler(base({ prof: { peso: 80, dias: 'x', food: [], plano: null, novo: 1 } }), ctx).prof,
    { plano: null, novo: 1 },
  );
});

test('preferência com valor que quebraria o app fica de fora', () => {
  const local = {
    'passo-prato-cor': 'x y',
    'passo-prato-som': '7',
    'passo-prato-musica': '{',
    'passo-prato-voz': 'a`b',
    'passo-prato-rock': '1',
  };
  assert.deepEqual(ler(base({ prof: {}, local }), ctx).local, { 'passo-prato-rock': '1' });
});

test('treino com fb ou dor no formato errado é ignorado', () => {
  const t = { type: 'treino', date: '2026-12-01', kind: 'forca' };
  const docs = { a: { ...t, dor: 5 }, b: { ...t, fb: 1 }, c: { ...t, fb: 'dor', dor: ['ponte'] } };
  assert.deepEqual(Object.keys(ler(base({ docs }), ctx).docs), ['c']);
});

test('códigos de fotos doadas se somam', () => {
  assert.equal(juntarCodigos('["a"]', '["a","b"]'), '["a","b"]');
  assert.equal(juntarCodigos(null, 'ruim'), '[]');
});

test('lembrete mensal: só com registros, 30 dias depois do último backup', () => {
  const docs = { a: { type: 'agua', date: '2026-11-01', n: 1 } };
  const v = globalThis.Backup.vencido;
  assert.equal(v({}, '', '2026-12-24'), false);
  assert.equal(v(docs, '', '2026-11-30'), false);
  assert.equal(v(docs, '', '2026-12-01'), true);
  assert.equal(v(docs, '2026-12-01', '2026-12-24'), false);
  assert.equal(v(docs, '2026-11-20', '2026-12-24'), true);
});
