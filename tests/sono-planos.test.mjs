import test from 'node:test';
import assert from 'node:assert/strict';

await import('../gerado/sono/sono-analise.js');
await import('../gerado/sono/sono-planos.js');
const P = globalThis.SonoPlanos;
const ruim = r => r.como === 'mal' || r.h < 6;
const noite = (date, o) => ({ ['sono-' + date]: { type: 'sono', date, ...o } });
const dia = n => new Date(Date.UTC(2026, 11, n, 12)).toISOString().slice(0, 10);
const base = { acordar: '07:00', min: 7, max: 9, cedo: 30, horasFalta: 0, treino: false };

test('hora de deitar: idade, treino, falta e o próprio melhor', () => {
  assert.equal(P.deitar(base).hora, '23:45');
  assert.equal(P.deitar({ ...base, treino: true }).hora, '23:15');
  assert.equal(P.deitar({ ...base, treino: true, horasFalta: 3 }).hora, '22:45');
  assert.equal(P.deitar({ ...base, ideal: 8 }).hora, '22:45');
  // nunca abaixo do mínimo da idade nem acima do máximo
  assert.equal(P.deitar({ ...base, ideal: 5 }).hora, '23:45');
  assert.equal(P.deitar({ ...base, ideal: 9, horasFalta: 8, cedo: 60 }).sono, 540);
});

test('quem trabalha à noite: acorda às 16h e deita de manhã', () => {
  assert.equal(P.deitar({ ...base, acordar: '16:00' }).hora, '08:45');
  assert.equal(P.alvo(9 * 60, dia(10), '16:00'), dia(10));
  assert.equal(P.alvo(17 * 60, dia(10), '16:00'), dia(11));
});

test('meu sono ideal pede 14 noites e dois grupos', () => {
  const docs = {};
  for (let i = 1; i <= 13; i++) Object.assign(docs, noite(dia(i), { h: 6, como: 'mal' }));
  assert.equal(P.meuSono(docs, dia(20)).melhor, null);
  for (let i = 14; i <= 19; i++) {
    Object.assign(docs, noite(dia(i), { h: 8, como: 'bem' }));
    docs['treino-' + dia(i)] = { type: 'treino', date: dia(i), fb: 'bom' };
  }
  const g = P.meuSono(docs, dia(20)).melhor;
  assert.equal(g.h, 8);
  assert.equal(g.bons, 6);
  assert.equal(g.t, 6);
});

test('teste de 1 semana compara as 7 noites de antes com as 7 de depois', () => {
  const docs = {};
  for (let i = 4; i <= 10; i++) Object.assign(docs, noite(dia(i), { h: 5, como: 'mal' }));
  for (let i = 11; i <= 17; i++) Object.assign(docs, noite(dia(i), { h: 7, como: 'bem' }));
  const r = P.comparar(docs, dia(10), ruim);
  assert.deepEqual(r.antes, { noites: 7, media: 5, ruins: 7 });
  assert.deepEqual(r.depois, { noites: 7, media: 7, ruins: 0 });
});

test('fim de semana: quanto levantou depois do costume', () => {
  const docs = {};
  // 14 a 18 de dezembro de 2026: segunda a sexta; 19 é sábado
  for (let i = 14; i <= 18; i++) Object.assign(docs, noite(dia(i), { levantou: '07:00' }));
  Object.assign(docs, noite(dia(19), { levantou: '10:30' }));
  assert.deepEqual(P.fimDeSemana(docs, dia(19), '07:00'), { usual: '07:00', atraso: 210 });
  assert.equal(P.fimDeSemana({}, dia(19), '07:00').atraso, 0);
});
