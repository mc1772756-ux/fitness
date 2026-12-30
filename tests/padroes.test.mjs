// Meus padrões: contas, mínimos, travas de saúde e palavras proibidas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

await import('../gerado/sono/sono-analise.js');
globalThis.Sono = { ruim: r => !!r && (r.como === 'mal' || r.h < 6) };
await import('../gerado/padroes/contas.js');
await import('../gerado/padroes/ideias.js');
await import('../gerado/padroes/series.js');
const { PadroesContas: C, PadroesIdeias: I, PadroesSeries: S, SonoAnalise: A } = globalThis;

const HOJE = '2027-01-10';
const dia = n => A.somaDia(HOJE, -n);
const noite = (d, como, o) => ({ ['sono-' + d]: { type: 'sono', date: d, como, ...o } });
const treino = (d, fb) => ({ ['treino-' + d]: { type: 'treino', date: d, fb } });
const ref = (d, i, p, at) => ({
  [`ref-${d}-${i}`]: { type: 'meal', date: d, items: [{ n: 'x', kcal: 1, p }], at },
});
const pedido = (o = {}) => ({
  hoje: HOJE,
  meta: 100,
  deitar: '23:00',
  travas: { semIdeias: false, semProteina: false, hipo: false },
  memoria: {},
  ...o,
});
// 6 noites ruins com treino pesado e 6 boas com treino leve
const claro = (pesado = 'dificil') => {
  const docs = {};
  for (let n = 1; n <= 12; n++)
    Object.assign(
      docs,
      noite(dia(n), n <= 6 ? 'mal' : 'bem'),
      treino(dia(n), n <= 6 ? pesado : 'bom'),
    );
  return docs;
};

test('Fisher com valores conhecidos', () => {
  assert.ok(Math.abs(C.fisher(3, 4, 1, 4) - 0.4857142857) < 1e-6);
  assert.ok(Math.abs(C.fisher(6, 6, 0, 6) - 2 / 924) < 1e-9);
  assert.equal(C.fisher(0, 5, 0, 5), 1);
});

test('mínimos: 5 de cada lado, 30 pontos e acaso até 5%', () => {
  assert.equal(C.vale({ a: 4, n: 4, b: 0, m: 9 }), false);
  assert.equal(C.vale({ a: 2, n: 10, b: 0, m: 10 }), false);
  assert.equal(C.vale({ a: 3, n: 5, b: 1, m: 5 }), false);
  assert.equal(C.vale({ a: 6, n: 6, b: 0, m: 6 }), true);
});

test('semana sem dado fica vazia e não vira zero; a última inclui hoje', () => {
  const s = S.semanas(noite(HOJE, 'bem', { h: 8 }), HOJE);
  assert.deepEqual(s.sono, [...Array(7).fill(null), 8]);
  assert.equal(s.inicio, dia(55));
  for (const k of ['peso', 'exercicio', 'dieta', 'agua', 'recuperacao'])
    assert.deepEqual(s[k], Array(8).fill(null), k);
  assert.equal(S.semanas(noite(dia(56), 'bem', { h: 8 }), HOJE).sono[0], null);
});

test('cada série: peso, treino, recuperação, dieta e água', () => {
  const docs = {
    a: { type: 'med', k: 'peso', date: dia(0), a: 80 },
    b: { type: 'med', k: 'peso', date: dia(1), a: 81 },
    c: { type: 'med', k: 'cintura', date: dia(1), a: 90 },
    ...treino(dia(0), 'dificil'),
    ...treino(dia(1), 'bom'),
    ...treino(dia(8), undefined),
    r1: { type: 'meal', date: dia(0), card: 1, items: [{ n: 'x', agua: 1 }] },
    r2: { type: 'meal', date: dia(0), items: [{ n: 'y' }] },
    ['agua-' + dia(0)]: { type: 'agua', n: 3 },
    ['agua-' + dia(1)]: { type: 'agua', n: 6 },
  };
  const s = S.semanas(docs, HOJE);
  assert.equal(s.peso[7], 80.5);
  assert.deepEqual(s.exercicio.slice(6), [1, 2]);
  assert.deepEqual(s.recuperacao.slice(6), [null, 1]);
  assert.equal(s.dieta[7], 1);
  assert.equal(s.agua[7], 5);
});

test('virada de ano e janela de 12 semanas', () => {
  const docs = { ...noite('2026-12-31', 'mal'), ...treino('2027-01-01', 'bom') };
  assert.equal(C.juntados(docs, HOJE).noites, 1);
  assert.equal(C.juntados(noite(dia(84), 'mal'), HOJE).noites, 0);
  const p = C.pares(docs, { de: '2027-01-01', ate: '2027-01-01', meta: 0, deitar: '23:00' });
  assert.deepEqual([p[0].n + p[0].m, p[2].n + p[2].m], [0, 0]);
});

test('cada um dos cinco padrões conta o que diz', () => {
  const docs = {};
  const d = dia(3),
    vespera = dia(4),
    [a, m, n] = vespera.split('-').map(Number);
  Object.assign(
    docs,
    noite(d, 'mal'),
    treino(d, 'dificil'),
    { ['humor-' + d]: { type: 'humor', date: d, v: 'cansado' } },
    ref(vespera, 1, 10, new Date(a, m - 1, n, 22, 0).getTime()),
    ref(vespera, 2, 10, new Date(a, m - 1, n, 12, 0).getTime()),
  );
  const p = C.pares(docs, { de: d, ate: d, meta: 100, deitar: '23:00' });
  for (const x of p) assert.deepEqual([x.a, x.n, x.b, x.m], [1, 1, 0, 0], 'padrão ' + x.id);
});

test('padrão claro traz a ideia; no sentido contrário, só os números', () => {
  const r = I.escolher(claro(), pedido());
  assert.equal(r.padrao.id, 1);
  assert.equal(r.ideia, 'deitar');
  const contra = {};
  for (let n = 1; n <= 12; n++)
    Object.assign(
      contra,
      noite(dia(n), n <= 6 ? 'mal' : 'bem'),
      treino(dia(n), n <= 6 ? 'bom' : 'dificil'),
    );
  const c = I.escolher(contra, pedido());
  assert.equal(c.padrao.id, 1);
  assert.equal(c.ideia, null);
});

test('cada trava de saúde', () => {
  const travas = o =>
    pedido({ travas: { semIdeias: false, semProteina: false, hipo: false, ...o } });
  assert.equal(I.escolher(claro(), travas({ semIdeias: true })).padrao, null);
  const comida = {};
  for (let n = 1; n <= 12; n++) {
    const p = n <= 6 ? 10 : 80;
    Object.assign(comida, ref(dia(n + 1), 1, p), ref(dia(n + 1), 2, p));
    Object.assign(comida, treino(dia(n), n <= 6 ? 'dificil' : 'bom'));
  }
  assert.equal(I.escolher(comida, travas({})).padrao.id, 5);
  assert.equal(I.escolher(comida, travas({ semProteina: true })).padrao, null);
  const janta = {};
  for (let n = 1; n <= 12; n++) {
    const [a, m, x] = dia(n + 1)
      .split('-')
      .map(Number);
    const at = new Date(a, m - 1, x, n <= 6 ? 22 : 18, 0).getTime();
    Object.assign(janta, noite(dia(n), n <= 6 ? 'mal' : 'bem'), ref(dia(n + 1), 1, 10, at));
    Object.assign(janta, ref(dia(n + 1), 2, 10, new Date(a, m - 1, x, 12, 0).getTime()));
    Object.assign(janta, treino(dia(n + 1), 'bom'));
  }
  assert.equal(I.escolher(janta, travas({})).ideia, 'jantar');
  const h = I.escolher(janta, travas({ hipo: true }));
  assert.equal(h.padrao.id, 4);
  assert.equal(h.ideia, null);
  assert.equal(I.escolher(janta, travas({ semNum: true })).ideia, null);
});

test('dor nunca vira ideia de teste, e o aviso aparece', () => {
  const r = I.escolher(claro('dor'), pedido());
  assert.equal(r.padrao.id, 1);
  assert.equal(r.ideia, null);
  assert.equal(r.dor, true);
});

test('agora não volta em 14 dias; não sugerir nunca volta', () => {
  const com = memoria => I.escolher(claro(), pedido({ memoria })).ideia;
  assert.equal(com({ depois: { deitar: A.somaDia(HOJE, 1) } }), null);
  assert.equal(com({ depois: { deitar: HOJE } }), 'deitar');
  assert.equal(com({ nunca: ['deitar'] }), null);
});

test('teste de 7 dias: marcar ontem, terminar e comparar as semanas', () => {
  const teste = { id: 'deitar', padrao: 1, ini: dia(7), feitos: [] };
  const t = I.teste(claro(), pedido({ memoria: { teste } }));
  assert.equal(t.fim, true);
  assert.equal(t.podeMarcar, true);
  assert.equal(t.agora.n + t.agora.m, 6);
  assert.equal(t.antes.n + t.antes.m, 6);
  const novo = I.teste(claro(), pedido({ memoria: { teste: { ...teste, ini: HOJE } } }));
  assert.deepEqual([novo.dia, novo.fim, novo.podeMarcar], [1, false, false]);
  const parado = pedido({
    memoria: { teste },
    travas: { semIdeias: true, semProteina: false, hipo: false },
  });
  assert.equal(I.teste(claro(), parado), null);
});

test('textos não afirmam causa nem dão ordem', () => {
  for (const f of ['ideias', 'tela']) {
    const texto = readFileSync(new URL(`../gerado/padroes/${f}.js`, import.meta.url), 'utf8')
      .replace(/Isso não prova que um causa o outro[^']*/, '')
      .replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(texto, /\bcausa\b|por causa de|atrapalh|melhor[ae]|você deveria|insônia/i);
  }
});

test('aviso de dor sem padrão; teste incompleto ou esquecido é ignorado', () => {
  assert.equal(I.escolher(treino(dia(1), 'dor'), pedido()).dor, true);
  const de = teste => I.teste(claro(), pedido({ memoria: { teste } }));
  assert.equal(de({ id: 'deitar', padrao: 1, ini: dia(2) }), null);
  assert.equal(de({ id: 'deitar', padrao: 9, ini: dia(2), feitos: [] }), null);
  assert.equal(de({ id: 'deitar', padrao: 1, ini: dia(30), feitos: [] }), null);
});
