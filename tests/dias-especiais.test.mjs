// Ideias J, L, K, I, M e N.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-01-05';
const abrir = (docs = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const p = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  app.estado({ ...p, nivel: 'int', dias: [1, 3, 5] }, docs);
  return app;
};
const { Comparar, Dia, Especiais } = abrir().M;
const soma = n => new Date(Date.parse(HOJE + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const prato = (p, ing) => ['x', 500, p, 1, ing, {}];
const pedido = (o = {}) => ({
  semNumeros: false,
  emCasa: () => false,
  safra: () => false,
  nome: k => k,
  favorito: false,
  ...o,
});

test('troca: a diferença bate com os pratos e respeita quem não quer números', () => {
  const t = (a, b, o) => Comparar.prato(prato(a, 'arroz'), prato(b, 'arroz feijao'), pedido(o));
  assert.match(t(30, 34), /quase a mesma/i);
  assert.match(t(30, 20), /10 g a menos/);
  assert.match(t(30, 30, { emCasa: () => true }), /feijao, que já está/);
  assert.equal(t(30, 30, { semNumeros: true }), '');
});

const carga = (n, reps, kg = 10) => ({
  ['c' + n]: { type: 'carga', id: 'remada', date: soma(n), at: n + 100, kg, reps },
});
test('comparar: só fala quando subiu', () => {
  const com = d => Comparar.evolucao(d, 'remada', HOJE);
  assert.equal(com({ ...carga(-30, 8), ...carga(0, 11) }).para, 11);
  assert.equal(com({ ...carga(-30, 11), ...carga(0, 8) }), null);
  assert.equal(com({ ...carga(-30, 8), ...carga(0, 9) }), null);
  assert.equal(com({ ...carga(-10, 8), ...carga(0, 12) }), null);
  assert.equal(com({ ...carga(-30, 8), ...carga(0, 12, 14) }), null);
});

test('3 recusas em 60 dias calam a sugestão', () => {
  const com = datas => abrir({ memoria: { naos: { dia: datas } } }).M.Nao.calado('dia');
  assert.equal(com([soma(-1), soma(-2)]), false);
  assert.equal(com([soma(-1), soma(-2), soma(-3)]), true);
  assert.equal(com([soma(-61), soma(-2), soma(-3)]), false);
});

test('plano B: 20 minutos antes até 2 horas depois', () => {
  const h = 18 * 60;
  assert.equal(Dia.naJanela(h - 21, h), false);
  assert.equal(Dia.naJanela(h - 19, h), true);
  assert.equal(Dia.naJanela(h + 121, h), false);
});

test('dia parecido: precisa de 3, e dor tira o recado', () => {
  const t = (n, fb) => ({ ['t' + n]: { type: 'treino', date: soma(-n), leve: 1, fb } });
  assert.equal(Dia.parecidos({ ...t(1, 'bom'), ...t(2, 'bom') }, HOJE, 'leve'), null);
  const tres = { ...t(1, 'bom'), ...t(2, 'facil'), ...t(3, 'dificil') };
  assert.deepEqual({ ...Dia.parecidos(tres, HOJE, 'leve') }, { n: 3, bem: 2 });
  assert.equal(Dia.parecidos({ ...tres, ...t(4, 'dor') }, HOJE, 'leve'), null);
});

test('Páscoa de 2026 a 2035, feriados móveis e 29 de fevereiro', () => {
  const datas = (
    '2026-04-05 2027-03-28 2028-04-16 2029-04-01 2030-04-21 ' +
    '2031-04-13 2032-03-28 2033-04-17 2034-04-09 2035-03-25'
  ).split(' ');
  for (const d of datas)
    assert.equal(new Date(Especiais.pascoa(+d.slice(0, 4))).toISOString().slice(0, 10), d);
  assert.equal(Especiais.feriado('2026-02-17'), '');
  assert.equal(Especiais.facultativo('2026-02-17'), 'Carnaval');
  assert.equal(Especiais.feriado('2026-04-03'), 'Sexta-feira Santa');
  assert.equal(Especiais.facultativo('2026-06-04'), 'Corpus Christi');
  assert.equal(Especiais.feriado('2026-12-25'), 'Natal');
  assert.equal(Especiais.feriado('2026-03-10'), '');
  assert.ok(Especiais.aniversario('2027-02-28', '02-29'));
  assert.ok(!Especiais.aniversario('2028-02-28', '02-29'));
});

test('feriado libera o horário do trabalho, não o da aula', () => {
  const l = [{ n: 'Trabalho' }, { n: 'Aula com personal', aula: 1 }, { n: 'Missa' }];
  assert.equal(Especiais.compromissos(l, '2026-12-25').length, 2);
  assert.equal(Especiais.compromissos(l, '2026-12-23').length, 3);
});
