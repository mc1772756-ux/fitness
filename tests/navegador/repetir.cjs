// QA de "repetir refeição". Uso: node tests/navegador/repetir.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const meal = (at, n, q = 1, name = 'Almoço') => ({
  type: 'meal',
  date: '2026-12-20',
  at,
  name,
  items: [{ n, kcal: 100, p: 10, q }],
});
const docs = {
  a: meal(1, 'Arroz'),
  b: meal(2, 'Ovo'),
  c: meal(3, 'Ovo', 1, 'Jantar'),
  d: meal(4, 'Pão', 2),
  e: meal(5, 'Leite'),
  f: meal(6, 'Banana'),
  g: meal(7, '<img src=x onerror=alert(1)>'),
};
const nomes = p => p.locator('#repLista .dim').allTextContents();
rodar({
  'sem refeições: bloco escondido': () =>
    com({}, async p => A.equal(await p.isVisible('#repetir'), false)),
  'mostra até 4, a mais repetida primeiro': () =>
    com({ docs }, async p => {
      const n = await nomes(p);
      A.equal(n.length, 4);
      A.ok(n[0].startsWith('Ovo'), n[0]);
    }),
  'um toque grava a refeição de hoje com as mesmas porções': () =>
    com({ docs: { d: meal(4, 'Pão', 2) } }, async p => {
      await p.click('#repD > summary');
      await p.click('[data-rep="0"]');
      const novo = Object.values((await p.dados()).docs).filter(v => v.date == '2026-12-23');
      A.equal(novo.length, 1);
      A.deepEqual(novo[0].items, docs.d.items);
      A.equal(await p.locator('#meals h3').count(), 1);
      A.ok((await nomes(p))[0].includes('200 kcal'));
    }),
  'igual a ontem: um toque na Dieta, com desfazer, e some depois de anotar': () =>
    com({ docs: { d: { ...meal(4, 'Pão', 2), date: '2026-12-22' } } }, async p => {
      await p.click('#ontem [data-ontem="Almoço"]');
      A.equal(await p.locator('#meals h3').count(), 1);
      A.equal(await p.isVisible('#ontem'), false);
      await p.click('#toast button');
      A.equal(await p.locator('#meals h3').count(), 0);
      A.equal(await p.isVisible('#ontem'), true);
    }),
  'igual a ontem não oferece alimento da alergia': () =>
    com(
      {
        docs: { d: { ...meal(4, 'Ovo cozido'), date: '2026-12-22' } },
        prof: { temAlergia: 'sim', alergias: ['ovo'] },
      },
      async p => A.equal(await p.isVisible('#ontem'), false),
    ),
  'nome com HTML aparece como texto': () =>
    com({ docs: { g: docs.g } }, async p => A.equal(await p.locator('#repLista img').count(), 0)),
  'toque duplo grava uma vez só': () =>
    com({ docs: { d: meal(4, 'Pão', 2) } }, async p => {
      await p.click('#repD > summary');
      await p.click('[data-rep="0"]');
      await p.click('[data-rep="0"]');
      A.equal(await p.locator('#meals h3').count(), 1);
    }),
  'nums:nao não mostra kcal': () =>
    com({ docs, prof: { nums: 'nao' } }, async p =>
      A.ok(!(await nomes(p)).join().includes('kcal')),
    ),
});
