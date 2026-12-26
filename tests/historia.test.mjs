import test from 'node:test';
import assert from 'node:assert/strict';
await import('../gerado/jogo/historia.js');
await import('../gerado/jogo/jogo.js');
const { calc, CAPITULOS } = globalThis.Historia;
const { contadas } = globalThis.Jogo;

const data = i => new Date(Date.UTC(2026, 0, 5 + i)).toISOString().slice(0, 10);
const T = (i, extra = {}) => ({ type: 'treino', date: data(i), ...extra });
const h = (...l) => calc(l);

test('sem treinos: capítulo 1, nenhuma cena', () => {
  const g = h();
  assert.deepEqual([g.feitos.length, g.atual.cenas, g.atual.tem], [0, 0, 0]);
});
for (const n of [1, 2]) {
  test(`${n} treino(s): ${n} cena(s)`, () => {
    assert.equal(h(...[0, 2].slice(0, n).map(i => T(i))).atual.cenas, n);
  });
}
test('3 treinos sem resposta não fecham o capítulo 1', () => {
  const g = h(T(0), T(1), T(2));
  assert.deepEqual([g.feitos.length, g.atual.cenas], [0, 3]);
});
test('3 treinos com resposta fecham o capítulo 1', () => {
  assert.equal(h(T(0, { fb: 'bom' }), T(1), T(2)).feitos.length, 1);
});
test('menos de 3 treinos nunca fecha', () => {
  assert.equal(h(T(0, { fb: 'bom' }), T(2, { fb: 'bom' })).feitos.length, 0);
});
for (const fb of ['facil', 'bom', 'dificil', 'dor']) {
  test(`resposta "${fb}" vale igual: nenhuma é premiada a mais`, () => {
    const g = h(T(0, { fb }), T(1, { fb }), T(2, { fb }));
    assert.equal(g.feitos.length, 1);
    assert.equal(g.atual.cenas, 0);
  });
}
const cap1 = [T(0, { fb: 'bom' }), T(1), T(2)];
test('capítulo 2 pede folga: dias colados não valem', () => {
  assert.equal(h(...cap1, T(3), T(4), T(5)).feitos.length, 1);
});
test('capítulo 2 fecha com um dia de folga', () => {
  assert.equal(h(...cap1, T(3), T(4), T(6)).feitos.length, 2);
});
test('treino extra esperando o desafio não se perde', () => {
  const g = h(...cap1, T(3), T(4), T(5), T(6), T(8));
  assert.equal(g.feitos.length, 2);
  assert.equal(g.atual.cenas, 0);
});
test('capítulo 3 pede duas semanas', () => {
  const l = [...cap1, T(3), T(4), T(6)];
  assert.equal(h(...l, T(7), T(8), T(9)).feitos.length, 2);
  assert.equal(h(...l, T(7), T(8), T(14)).feitos.length, 3);
});
test('dá para terminar a campanha sem treinar dois dias seguidos', () => {
  const l = [];
  for (let i = 0; i < 80; i++) l.push(T(i * 2, { fb: 'bom' }));
  const g = h(...l);
  assert.equal(g.feitos.length, CAPITULOS.length);
  assert.equal(g.atual, null);
});
test('terminar leva no mínimo 24 treinos', () => {
  const l = [];
  for (let i = 0; i < 23; i++) l.push(T(i * 2, { fb: 'bom' }));
  assert.ok(h(...l).feitos.length < CAPITULOS.length);
});
test('treinar todo dia não adianta: só contam 5 por semana', () => {
  const docs = Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['treino-' + data(i), T(i)]));
  assert.equal(contadas(docs, data(30)).length, 5);
});
test('contadas vem em ordem e ignora o futuro e outros registros', () => {
  const docs = { b: T(9), a: T(1), f: T(50), m: { type: 'meal', date: data(2) } };
  assert.deepEqual(
    contadas(docs, data(20)).map(t => t.date),
    [data(1), data(9)],
  );
});
test('dado incompleto não quebra', () => {
  assert.equal(contadas({ x: null, y: { type: 'treino' } }, data(1)).length, 0);
});
test('nenhum texto ou desafio pede dor, excesso ou comer menos', () => {
  const t = CAPITULOS.flatMap(c => [c.t, ...c.cenas, c.meta[0], c.fim]).join(' ');
  assert.doesNotMatch(t, /\bdor\b|emagrec|calori|dieta|jejum|sem parar|todos os dias/i);
});
for (const c of CAPITULOS) {
  test(`capítulo "${c.t}": 3 cenas, desafio e música`, () => {
    assert.equal(c.cenas.length, 3);
    assert.ok(c.meta[2] >= 1 && c.m && c.bpm >= 80 && c.bpm <= 140);
  });
}
