// Futuro simulado: as contas do peso e da força.
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis.window || {};
await import('../gerado/futuro/conta.js');
const { efeito, peso, forca } = globalThis.window.FuturoConta;

test('o efeito chega devagar: metade em perto de 1 ano', () => {
  const fim = 100 / 22;
  assert.ok(Math.abs(efeito(100, 1e5) - fim) < 0.01);
  assert.ok(Math.abs(efeito(100, 287) - fim / 2) < 0.02);
});

test('137 kcal a menos por dia: de 0 a 1,5 kg em 3 meses', () => {
  const f = peso(137, 91, 68, null);
  assert.ok(f.de <= -1.6 && f.de >= -1.8, String(f.de));
  assert.ok(f.ate >= -0.2 && f.ate <= 0.1, String(f.ate));
});

test('o ritmo das pesagens entra na faixa', () => {
  const parado = peso(100, 91, 70, 0),
    caindo = peso(100, 91, 70, -0.5);
  assert.ok(caindo.meio < parado.meio - 2);
});

const cargas = kgs =>
  kgs.map((kg, i) => ({
    date: new Date(Date.UTC(2026, 0, 1 + i * 7)).toISOString().slice(0, 10),
    kg,
  }));

test('força só com 6 registros em 4 semanas', () => {
  assert.equal(forca(cargas([10, 11, 12, 13, 14]), '2026-02-05', 91), null);
  const f = forca(cargas([12, 12, 13, 14, 15, 16]), '2026-02-05', 91);
  assert.ok(f.hoje == 16 && f.de > 16 && f.ate > f.de);
  assert.ok(f.ate <= 16 * 1.1 ** (91 / 28) + 0.01);
});

test('carga caindo não promete ganho; mais dias ajudam pouco', () => {
  const desce = forca(cargas([20, 19, 18, 18, 17, 16]), '2026-02-05', 91);
  assert.equal(desce.ate, 16);
  const l = cargas([12, 12, 13, 14, 15, 16]);
  const a = forca(l, '2026-02-05', 91, 1),
    b = forca(l, '2026-02-05', 91, 4 / 3);
  assert.ok(b.de > a.de && b.de - a.de < 1);
});

test('suco sem açúcar não conta como adoçado', () => {
  const doce = n => globalThis.window.FuturoConta.SUCO_DOCE.test(n);
  assert.ok(!doce('Suco de laranja, 250 ml'));
  assert.ok(doce('Suco de laranja com açúcar, 250 ml'));
  assert.ok(doce('Néctar de manga, 250 ml'));
});
