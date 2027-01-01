import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../gerado/plano/recuperacao.js');
const R = globalThis.window.Recuperacao;

const HL = { agacha: 'tg', supino: 'pb' };
const H = 36e5;
const agora = new Date('2027-01-10T18:00').getTime();
const treino = (horas, extra = {}) => ({
  kind: 'forca',
  date: new Date(agora - horas * H).toLocaleDateString('sv'),
  at: agora - horas * H,
  ids: ['agacha'],
  ...extra,
});

test('músculo principal descansa 48 h e o que ajudou, 24 h', () => {
  assert.deepEqual(R.faltam([treino(20)], HL, agora), { t: 28, g: 4 });
  assert.deepEqual(R.faltam([treino(30)], HL, agora), { t: 18 });
  assert.deepEqual(R.faltam([treino(48)], HL, agora), {});
});

test('treino difícil ou no limite pede 24 h a mais, só no exercício marcado', () => {
  assert.equal(R.faltam([treino(50, { fb: 'dificil' })], HL, agora).t, 22);
  assert.equal(R.faltam([treino(50, { rir: { agacha: 0 } })], HL, agora).t, 22);
  assert.deepEqual(R.faltam([treino(50, { fb: 'dificil', dif: ['supino'] })], HL, agora), {});
  assert.deepEqual(R.faltam([treino(50, { fb: 'dificil', falta: 'folego' })], HL, agora), {});
});

test('caminhada não conta; anotado depois vale o meio-dia da data', () => {
  assert.deepEqual(R.faltam([treino(2, { kind: 'caminhada' })], HL, agora), {});
  const atrasado = { kind: 'forca', date: '2027-01-09', at: agora, ids: ['supino'] };
  assert.deepEqual(R.faltam([atrasado], HL, agora), { p: 18 });
});

test('prazo em palavras', () => {
  assert.equal(R.prazo(3), 'algumas horas');
  assert.equal(R.prazo(28), 'cerca de 1 dia');
  assert.equal(R.prazo(60), 'cerca de 2 dias');
});
