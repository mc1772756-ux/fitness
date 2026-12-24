// QA da tabela de alimentos. Uso: node tests/navegador/tabela.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await p.click('#abreTabela');
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const busca = async (p, t) => {
  await p.fill('#tabBusca', t);
  return p.locator('#tabResultados button').allTextContents();
};
const refeicoes = async p => Object.values((await p.dados()).docs).filter(v => v.type == 'meal');
rodar({
  'busca sem acento acha o cozido antes do cru': () =>
    com({}, async p => {
      const r = await busca(p, 'feijao carioca');
      A.equal(r[0], 'Feijão, carioca, cozido');
      A.ok(r.length >= 2);
    }),
  'medida caseira: 2 conchas de arroz salvam 256 kcal': () =>
    com({}, async p => {
      await busca(p, 'arroz tipo 1 cozido');
      await p.click('#tabResultados button >> nth=0');
      await p.selectOption('#tabMedida', 'concha');
      await p.fill('#tabQtd', '2');
      await p.click('#tabMais');
      await p.click('#tabSalvar');
      const [m] = await refeicoes(p);
      A.equal(m.items[0].kcal * m.items[0].q, 256);
      A.equal(m.items[0].n, 'Arroz, tipo 1, cozido (2 × concha)');
      A.equal(await p.locator('#meals h3').count(), 1);
    }),
  'em gramas e com vírgula': () =>
    com({}, async p => {
      await busca(p, 'banana prata');
      await p.click('#tabResultados button >> nth=0');
      await p.selectOption('#tabMedida', 'gramas');
      await p.fill('#tabQtd', '50,5');
      await p.click('#tabMais');
      await p.click('#tabSalvar');
      const [m] = await refeicoes(p);
      A.ok(Math.abs(m.items[0].kcal * m.items[0].q - 49.49) < 0.01);
    }),
  'quantidade inválida não entra; item pode ser tirado': () =>
    com({}, async p => {
      await busca(p, 'ovo cozido');
      await p.click('#tabResultados button >> nth=0');
      await p.fill('#tabQtd', '-1');
      await p.click('#tabMais');
      A.equal(await p.locator('#tabPrato .item').count(), 0);
      await p.fill('#tabQtd', '1');
      await p.click('#tabMais');
      await p.click('#tabPrato [data-tira]');
      A.equal(await p.locator('#tabSalva').isVisible(), false);
    }),
  'nums:nao não mostra kcal': () =>
    com({ prof: { nums: 'nao' } }, async p => {
      await busca(p, 'ovo');
      await p.click('#tabResultados button >> nth=0');
      await p.click('#tabMais');
      A.ok(!/kcal/.test(await p.textContent('#tabelaBox')));
    }),
  'largura 320 sem rolagem horizontal': () =>
    com({ largura: 320 }, async p => {
      await busca(p, 'carne bovina');
      const sobra = () =>
        p.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      A.ok((await sobra()) <= 0);
      await p.click('#tabResultados button >> nth=0');
      A.ok((await sobra()) <= 0);
    }),
});
