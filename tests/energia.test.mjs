import test from 'node:test';
import assert from 'node:assert/strict';
await import('../gerado/plano/energia.js');
const { kcal, fator, propor, ritmo, pesagens, atual } = globalThis.Energia;

const HOJE = '2026-12-25';
const antes = n => new Date(Date.parse(HOJE) - n * 864e5).toISOString().slice(0, 10);
// uma pesagem por semana, do mais antigo para hoje
const docs = (...kg) =>
  Object.fromEntries(
    kg.map((a, i) => [
      `m${i}`,
      { type: 'med', k: 'peso', a, date: antes((kg.length - 1 - i) * 7) },
    ]),
  );
const base = { hoje: HOJE, ajuste: null, obj: 'emagrecer', f: 0.85, meta: 2000, piso: 1500 };

test('gasto do treino desconta o repouso', () => {
  assert.equal(kcal(3.5, 80, 45), 150);
});

test('sem resposta sobre o trabalho, a conta é a de antes', () => {
  assert.equal(fator({ trabalho: '', antigo: 1.5, semana: 3000, bmr: 1700 }), 1.5);
  assert.ok(Math.abs(fator({ trabalho: 'sentado', semana: 700, bmr: 1000 }) - 1.5) < 1e-9);
  assert.equal(fator({ trabalho: 'pesado', semana: 9000, bmr: 1500 }), 1.9);
});

test('poucas pesagens ou pouco tempo não mudam a meta', () => {
  assert.equal(propor({ ...base, docs: docs(80, 80, 80) }), null);
  const curtas = Object.fromEntries(
    [3, 2, 1, 0].map(d => [d, { type: 'med', k: 'peso', a: 80, date: antes(d) }]),
  );
  assert.equal(ritmo(pesagens(curtas, HOJE)), null);
});

test('peso parado ou caindo demais mexe em 100 kcal', () => {
  assert.equal(propor({ ...base, docs: docs(80, 80, 80, 80, 80) }).kcal, -100);
  assert.equal(propor({ ...base, docs: docs(84, 83, 82, 81, 80) }).kcal, 100);
  assert.equal(propor({ ...base, docs: docs(81.6, 81.2, 80.8, 80.4, 80) }), null);
});

test('não desce do mínimo, não passa de 300 e espera 3 semanas', () => {
  const d = docs(80, 80, 80, 80, 80);
  assert.equal(propor({ ...base, docs: d, meta: 1550 }), null);
  const cheio = { obj: 'emagrecer', date: antes(30), kcal: -300 };
  assert.equal(propor({ ...base, docs: d, ajuste: cheio }), null);
  const recente = { obj: 'emagrecer', date: antes(10), kcal: -100 };
  assert.equal(propor({ ...base, docs: d, ajuste: recente }), null);
});

test('o corte de quem perdia peso não continua quando a meta vira manutenção', () => {
  const corte = { obj: 'emagrecer', fase: 'perder', date: antes(30), kcal: -300 };
  assert.equal(atual(corte, 'emagrecer', 0.85), -300);
  assert.equal(atual(corte, 'emagrecer', 1), 0);
  // ajustes salvos antes desta regra não têm a fase
  assert.equal(atual({ obj: 'emagrecer', kcal: -200 }, 'emagrecer', 0.8), -200);
  assert.equal(atual({ obj: 'emagrecer', kcal: -200 }, 'emagrecer', 1), 0);
  assert.equal(atual({ obj: 'saude', kcal: 100 }, 'saude', 1), 100);
});
