// A barra "quanto eu te conheço": 0 vazio, 100 completo, também nos casos de saúde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
const { Conhece } = app.M;
const HOJE = '2026-06-01';
const soma = n => new Date(Date.parse(HOJE + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
function cheio(atras = 0) {
  const d = {};
  for (let i = 0; i < 28; i++) {
    const date = soma(-atras - i);
    d['m' + i] = { type: 'meal', date, items: [{ n: 'Pão com ovo' }] };
    d['s' + i] = { type: 'sono', date, h: 7 };
    d['treino-' + date] = { type: 'treino', date, fb: 'bom', at: Date.parse(date + 'T18:00:00') };
  }
  return d;
}
const pedido = (o = {}) => ({
  hoje: HOJE,
  docs: cheio(),
  salvo: true,
  base: 5,
  nDias: 3,
  dias: [1, 3, 5],
  hora: '17:30',
  sugestoes: ['Pão com ovo'],
  exercicios: 4,
  pratos: 8,
  respostas: 4,
  fora: [],
  ...o,
});
const vazio = { docs: {}, base: 0, exercicios: 0, pratos: 0, respostas: 0 };
const CASOS = [[], ['treino', 'hora', 'exercicios'], ['pratos']];

test('vazio é 0, completo é 100, em cada caso de saúde', () => {
  for (const fora of CASOS) {
    assert.equal(Conhece.conta(pedido({ ...vazio, fora })).total, 0);
    assert.equal(Conhece.conta(pedido({ fora })).total, 100);
  }
  assert.equal(Conhece.conta(pedido({ salvo: false })).total, 0);
  assert.equal(Conhece.conta(pedido({ exercicios: 40, pratos: 80 })).total, 100);
});

test('data futura e registro incompleto não somam', () => {
  const docs = { a: { type: 'sono', date: soma(1), h: 7 }, b: { type: 'meal' } };
  const r = Conhece.conta(pedido({ ...vazio, docs }));
  assert.equal(r.total, 0);
});

test('dado velho perde valor aos poucos, sem queda brusca', () => {
  let antes = 100;
  for (let atras = 0; atras <= 140; atras += 7) {
    const n = Conhece.conta(pedido({ docs: cheio(atras) })).total;
    assert.ok(n <= antes && antes - n <= 12, `${atras}: ${antes} -> ${n}`);
    antes = n;
  }
  assert.equal(antes, 35);
  assert.ok(Conhece.conta(pedido({ docs: cheio(60) })).velho.length);
});

test('nenhum texto cita doença', () => {
  const r = Conhece.conta(pedido(vazio));
  const t = JSON.stringify([r.partes, [0, 25, 60, 90].map(Conhece.frase)]);
  assert.doesNotMatch(t, /doença|remédio|alergia|diabet|pressão|peso/i);
});

test('só o que a pessoa anota para em 70; os outros 30 são de acerto', () => {
  const errou = Conhece.conta(pedido({ hora: '07:00', sugestoes: [], dias: [] }));
  assert.equal(errou.acerto, 7.5);
  assert.equal(errou.total, 77);
  const nada = cheio();
  for (const v of Object.values(nada)) if (v.type == 'treino') v.fb = 'dificil';
  const r = Conhece.conta(pedido({ docs: nada, hora: '07:00', sugestoes: [], dias: [] }));
  assert.equal(r.total, 70);
});
