// QA de "O que tenho em casa". Uso: node tests/navegador/despensa.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    if (await p.isVisible('#despensa')) await p.click('#despensa > summary');
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const marcar = async (p, ...ks) => {
  for (const k of ks) await p.click(`#despensaItens [data-tem="${k}"]`);
};
const nomes = p => p.locator('#despensaReceitas article p b').allTextContents();
const meals = async p => Object.values((await p.dados()).docs).filter(v => v.type == 'meal');
rodar({
  'arroz, feijão e ovo mostram receitas que só usam isso': () =>
    com({}, async p => {
      await marcar(p, 'arroz', 'feijao', 'ovo', 'paof');
      const ok = await p.evaluate(() => Despensa.prontas.map(r => Despensa.precisa(r.x)));
      A.ok(ok.length > 0);
      A.ok(
        ok.flat().every(k => ['arroz', 'feijao', 'ovo', 'paof'].includes(k)),
        ok.join(),
      );
    }),
  'restrição vale: ovo vetado não aparece': () =>
    com({ prof: { evitar: 'ovo' } }, async p => {
      await marcar(p, 'pao', 'tomate', 'arroz', 'feijao');
      A.ok((await nomes(p)).every(n => !/\bovos?\b|omelete/i.test(n)));
    }),
  'Comi isso registra e a marcação continua ao recarregar': () =>
    com({}, async p => {
      await marcar(p, 'ovo');
      await p.click('#despensaReceitas [data-fiz="0"]');
      A.equal((await meals(p)).length, 1);
      await p.reload();
      await p.click('#despensa > summary');
      A.equal(await p.getAttribute('[data-tem="ovo"]', 'aria-pressed'), 'true');
    }),
  'doença renal não mostra': () =>
    com({ prof: { doe: ['renal'], ok: ['1'] } }, async p => {
      A.equal(await p.isVisible('#despensa'), false);
    }),
  'largura 320 sem rolagem horizontal': () =>
    com({ largura: 320 }, async p => {
      await marcar(p, 'arroz', 'ovo', 'banana', 'leite', 'aveia');
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      );
    }),
});
