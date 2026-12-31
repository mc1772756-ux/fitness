// Conversar com o app: "posso comer…?", o motivo do cansaço, treinar hoje, a semana e deitar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { carregar } from './simulador/app.mjs';

const abrir = (perfil = {}, docs = () => ({})) => {
  const comida = /^(fala\/interpretar|tabela\/(dados|ibge|alergia-taco)|foto\/casar)\.js$/;
  const index = fileURLToPath(new URL('../gerado/index.html', import.meta.url));
  /* a busca por nome mexe na tela ao carregar: entra depois do app */
  const ponte = readFileSync(new URL('../gerado/tabela/tela.js', import.meta.url), 'utf8');
  const app = carregar(index, { extras: comida, ponte: '\n;' + ponte });
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  const p = { ...base, nivel: 'int', dias: [1, 3, 5], hora: '07:00', ...perfil };
  app.estado(p, {});
  const hoje = '2026-01-05';
  app.estado(p, docs(hoje));
  return { ...app, hoje };
};
const perguntar = (app, t) => {
  const e = app.M.Perguntas.entender(t);
  return e.trava ? [app.M.Respostas.trava(e)] : app.M.Respostas.conversa(e, t);
};
const tudo = r => JSON.stringify(r);
const refeicao = kcal => hoje => ({
  r: { type: 'meal', name: 'Almoço', date: hoje, items: [{ n: 'x', kcal, p: 10 }] },
});

test('posso comer pizza: números do alimento e se cabe no dia', () => {
  for (const t of ['posso comer pizza hoje?', 'da pra comer uma fatia de pizza']) {
    const [r] = perguntar(abrir(), t);
    assert.equal(r.t, 'Cabe no seu dia', t);
    assert.match(tudo(r), /Pizza.*kcal.*Hoje faltam/i, t);
  }
});

test('passando da meta: avisa sem proibir nem compensar', () => {
  const [r] = perguntar(abrir({}, refeicao(9000)), 'posso comer pizza');
  assert.match(r.t, /^Passa/);
  assert.match(tudo(r), /Não precisa compensar/);
  assert.doesNotMatch(tudo(r), /não pode/i);
});

test('saúde marcada, alergia, sem números e menor: nunca diz que cabe', () => {
  const casos = [
    { doe: ['dm2'] },
    { doe: ['renal'] },
    { doe: ['gest'] },
    { doe: ['has'] },
    { doe: ['ta'] },
    { rem: ['insulina'] },
    { idade: '15' },
    { nums: 'nao' },
    { peso: '45' },
    { temAlergia: 'sim', alergias: ['leite'] },
  ];
  for (const c of casos) {
    const [r] = perguntar(abrir(c), 'posso comer pizza');
    assert.doesNotMatch(r.t, /Cabe|Passa/, tudo(c));
  }
  for (const c of [{ nums: 'nao' }, { doe: ['renal'] }, { doe: ['ta'] }, { idade: '15' }])
    assert.doesNotMatch(tudo(perguntar(abrir(c), 'posso comer pizza')), /kcal/, tudo(c));
});

test('álcool não "cabe"; suplemento e coisa que não é comida seguem sem opinião', () => {
  assert.doesNotMatch(perguntar(abrir(), 'posso tomar cerveja')[0].t, /Cabe|Passa/);
  for (const t of ['posso tomar whey', 'posso tomar banho', 'posso tomar creatina'])
    assert.equal(perguntar(abrir(), t)[0].t, 'Não digo se pode ou não', t);
});

test('por que estou cansado: só o que está anotado, e o aviso do médico', () => {
  const vazio = perguntar(abrir(), 'por que estou cansado?');
  assert.equal(vazio.length, 1);
  assert.match(vazio[0].t, /não vejo um motivo/);
  const app = abrir({}, hoje => ({
    s: 0,
    ['sono-' + hoje]: { type: 'sono', date: hoje, como: 'mal', h: 4 },
  }));
  const [r] = perguntar(app, 'pq to tão cansado');
  assert.match(tudo(r), /dormiu 4 h/);
  assert.match(tudo(r), /procure um médico/);
  assert.ok(r.b[0].faz().t);
});

test('posso treinar hoje: respeita a trava de saúde e a dor', () => {
  assert.match(perguntar(abrir({ doe: ['cardio'] }), 'posso treinar hoje')[0].t, /saúde/);
  assert.match(perguntar(abrir(), 'posso treinar com dor no joelho hoje')[0].t, /não respondo/);
  assert.match(perguntar(abrir(), 'posso treinar hoje')[0].t, /plano|treino/i);
});

test('semana e hora de deitar', () => {
  const app = abrir({}, hoje => ({
    ['treino-' + hoje]: { type: 'treino', kind: 'forca', date: hoje, ids: [], at: 1 },
    ['sono-' + hoje]: { type: 'sono', date: hoje, como: 'bem', h: 8 },
  }));
  const [s] = perguntar(app, 'como foi minha semana?');
  assert.match(tudo(s), /Treinos: 1\..*8 h/);
  assert.match(perguntar(app, 'que horas devo dormir')[0].t, /^Deitar às \d\d:\d\d/);
});
