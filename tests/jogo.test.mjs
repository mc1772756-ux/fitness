import test from 'node:test';
import assert from 'node:assert/strict';
await import('../public/jogo.js');
const { calc } = globalThis.Jogo;
const dias = (...l) => Object.fromEntries(l.map(d => ['treino-' + d, { type: 'treino', date: d }]));

test('sem treinos: nível 1, sem capítulo', () => {
  const g = calc({}, '2026-12-23');
  assert.deepEqual([g.xp, g.nivel, g.capitulos.length], [0, 1, 0]);
});
test('cada treino abre um capítulo e rende pontos', () => {
  const g = calc(dias('2026-12-21'), '2026-12-23');
  assert.deepEqual(
    [g.xp, g.capitulos.length, g.missoes[0].ok, g.missoes[1].ok],
    [15, 1, true, false],
  );
});
test('limite de 5 por semana: treinar mais não rende', () => {
  const cinco = calc(
    dias('2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'),
    '2026-12-23',
  );
  const sete = calc(
    dias(
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ),
    '2026-12-23',
  );
  assert.equal(sete.xp, cinco.xp);
  assert.equal(sete.capitulos.length, 5);
});
test('semanas paradas não tiram pontos', () => {
  const d = dias('2026-10-05');
  assert.equal(calc(d, '2026-10-06').xp, calc(d, '2026-12-23').xp);
});
test('data futura e outros registros não contam; dor vale como resposta', () => {
  const d = {
    ...dias('2026-12-30'),
    x: { type: 'meal', date: '2026-12-22' },
    t: { type: 'treino', date: '2026-12-22', fb: 'dor' },
  };
  const g = calc(d, '2026-12-23');
  assert.equal(g.sessoes, 1);
  assert.equal(g.missoes[2].ok, true);
});
test('domingo pertence à semana anterior', () => {
  assert.equal(calc(dias('2026-12-20'), '2026-12-21').missoes[0].ok, false);
});
test('história não passa do último capítulo', () => {
  const l = [];
  for (let i = 0; i < 60; i++)
    l.push(new Date(Date.UTC(2026, 0, 1 + i * 3)).toISOString().slice(0, 10));
  const g = calc(dias(...l), '2026-12-23');
  assert.equal(g.capitulos.length, g.total);
});
