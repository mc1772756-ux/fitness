// Testar o futuro ("e se...").
process.env.TZ = 'America/Sao_Paulo';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-03-02'; // segunda
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = d => new Date(d + 'T12:00Z').getUTCDay();
const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
  ponte: 'Object.assign(globalThis.__app, { F: window.Futuro, R: window.FuturoRespostas });',
});
const historico = (dias, semanas = 8) => {
  const docs = {};
  for (let i = 1; i <= semanas * 7; i++) {
    const d = soma(HOJE, -i);
    if (dias.includes(dow(d)))
      docs['treino-' + d] = { type: 'treino', kind: 'forca', date: d, ids: ['remada'], fb: 'facil' };
  }
  return docs;
};
const pedido = (docs, o = {}) => ({
  docs,
  hoje: HOJE,
  dias: [1, 3, 5],
  semanas: 4,
  lento: false,
  zera: {},
  ...o,
});

test('quem treina sempre fica com o total, e a mesma data repete o resultado', () => {
  const p = pedido(historico([1, 3, 5]));
  const x = app.F.simular(p);
  assert.deepEqual([...x.feitos], [12, 12]);
  assert.equal(JSON.stringify(app.F.simular(p)), JSON.stringify(x));
});

test('quem nunca vai na sexta não ganha com sexta', () => {
  const c = app.F.chances(historico([1, 3]), HOJE, [1, 3, 5]);
  assert.ok(c[5] < c[1]);
  assert.deepEqual([...app.F.escolher([1, 3, 5], c, 2)], [1, 3]);
});

test('histórico curto diz o que falta', () => {
  assert.match(app.F.simular(pedido(historico([1], 3))).falta, /faltam 5 treinos/);
  assert.match(app.F.simular(pedido(historico([1, 2, 3, 4], 2))).falta, /dias de histórico/);
});

test('escolha de dias sem 3 seguidos, e roda rápido', () => {
  const c = [0.5, 0.9, 0.9, 0.9, 0.9, 0.2, 0.2];
  const l = app.F.escolher([1, 2], c, 4);
  assert.equal(l.length, 4);
  assert.ok(![0, 1, 2, 3, 4, 5, 6].some(i => [0, 1, 2].every(j => l.includes((i + j) % 7))));
  const ini = Date.now();
  app.F.simular(pedido(historico([1, 3, 5], 12), { semanas: 12, vezes: 4 }));
  assert.ok(Date.now() - ini < 1500);
});

test('perguntas que não se simulam, e o que não é pergunta de futuro', () => {
  app.estado({ ...app.DEF, dias: [1, 3, 5], idade: '30', peso: '70', altura: '170' }, {});
  assert.equal(app.R.responder('se eu pular o jantar').t, 'Isso eu não simulo');
  assert.equal(app.R.responder('e se eu parar 2 semanas').t, 'Ainda não dá para estimar');
  assert.equal(app.R.responder('e amanha'), null);
});
