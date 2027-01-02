// Meta por refeição, porção por refeição e lista de troca.
process.env.TZ = 'America/Sao_Paulo';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
  ponte:
    'Object.assign(globalThis.__app, { M: window.Metas, T: window.TrocarPrato, ' +
    'travar: () => (window.Remedios = { travado: () => true, faz: () => true, ' +
    'puladas: () => [], analise: () => ({ sem: [], notas: {} }) }) && 0 });',
});
const abrir = (perfil = {}) => {
  app.relogio(Date.parse('2026-01-05T11:00:00'));
  const base = { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' };
  app.estado({ ...base, meta: 'eu', mkcal: '1700', mprot: '105', ...perfil }, {});
  return app.ver(1);
};
const lista = v => JSON.parse(JSON.stringify(v));
const redondo = m => lista(m).map(x => x && [Math.round(x.kcal), Math.round(x.p)]);

test('o dia se divide pelas 4 refeições', () => {
  abrir();
  assert.deepEqual(redondo(app.M.dia()), [
    [425, 21],
    [595, 37],
    [255, 16],
    [425, 32],
  ]);
  assert.equal(app.M.rotulo(1), 'Cerca de 600 kcal e 35 g de proteína');
});

test('de 2.500 kcal para cima, 10% viram um segundo lanche', () => {
  abrir({ mkcal: '2800' });
  const soma = app.M.dia().reduce((s, m) => s + m.kcal, 0);
  assert.equal(Math.round(soma), 2520);
  assert.ok(app.porcao().extras.length > 0);
});

test('quem não vê números não tem rótulo, mas tem porção', () => {
  abrir({ nums: 'nao' });
  assert.equal(app.M.rotulo(1), '');
  assert.ok(app.M.dia()[1].kcal > 400);
});

test('a lista de troca fica perto da meta, sem o prato atual', () => {
  abrir();
  const atual = app.escolha(1).x[0];
  const meta = app.M.dia()[1];
  const l = app.T.opcoes(1);
  assert.ok(l.length >= 4);
  for (const o of l) {
    assert.notEqual(o.o.x[0], atual);
    assert.ok(Math.abs(o.kcal - meta.kcal) <= meta.kcal * 0.15, o.o.x[0]);
    assert.ok(o.p >= meta.p * 0.85, o.o.x[0]);
    assert.ok(o.f >= 0.75 && o.f <= 1.5);
  }
});

test('a lista de troca respeita alergia e dieta', () => {
  abrir({ temAlergia: 'sim', alergias: ['leite', 'ovo'], dieta: ['v'] });
  for (const o of app.T.opcoes(1)) {
    assert.ok(o.o.x[3].includes('v'), o.o.x[0]);
    assert.ok(!o.o.f.some(k => ['leite', 'queijo', 'ovo', 'ovof'].includes(k)), o.o.x[0]);
  }
});

test('o prato escolhido vale hoje e some amanhã', () => {
  abrir();
  const nome = app.T.opcoes(1)[0].o.x[0];
  app.T.gravar({ 1: nome });
  assert.equal(app.escolha(1).x[0], nome);
  app.relogio(Date.parse('2026-01-06T11:00:00'));
  assert.deepEqual(lista(app.T.ler()), {});
});

test('outra comida: quantas medidas cabem', () => {
  abrir();
  const x = app.T.cabem(['Pizza', 280, 12, [['fatia', 100]]], 600);
  assert.deepEqual(lista([x.medida, x.n]), ['fatia', 2]);
  assert.equal(app.T.plural('colher de sopa', 3), 'colheres de sopa');
  assert.equal(app.T.plural('porção', 2), 'porções');
});

/* quem não pode ver a meta da refeição: sem rótulo, porção 1 e outra comida sem quanto comer */
const semNumero = () => {
  assert.equal(app.M.mostra(), false);
  assert.equal(app.M.rotulo(1), '');
};

test('gestação e amamentação não veem calorias nem proteína', () => {
  abrir({ doe: ['gest'] });
  semNumero();
  abrir({ doe: ['gest'], meta: '' });
  semNumero();
});

test('semaglutida com enjoo: sem meta na tela e porção parada', () => {
  abrir({ rem: ['glp1'], gi: ['enjoo'] });
  semNumero();
  for (const o of app.T.opcoes(1)) assert.equal(o.f, 1, o.o.x[0]);
});

test('refeição pulada com risco de hipoglicemia: sem meta e porção parada', () => {
  abrir({ rem: ['insulina'] });
  assert.equal(app.M.mostra(), true);
  app.travar();
  semNumero();
  for (const o of app.T.opcoes(1)) assert.equal(o.f, 1, o.o.x[0]);
});

test('na gestação o app inteiro fica sem números', () => {
  abrir({ doe: ['gest'] });
  assert.equal(app.pf().nums, 'nao');
});
