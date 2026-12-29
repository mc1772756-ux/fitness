// Semana temática na tela. Uso: node tests/navegador/tematicas.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await p.click('#tema > summary');
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const ligar = (p, id) => p.click(`#temaItens [data-tema="${id}"]`);
rodar({
  'ligar, ver o nome e a data, recarregar e desligar': () =>
    com({}, async p => {
      await ligar(p, 'festas');
      A.match(await p.textContent('#temaAtual'), /De festas, até \d+\/\d+/);
      await p.reload();
      A.match(await p.textContent('#temaAtual'), /De festas/);
      await p.click('#tema > summary');
      await ligar(p, 'festas');
      A.equal(await p.textContent('#temaAtual'), '');
    }),
  'largura 320 sem rolagem horizontal': () =>
    com({ largura: 320 }, async p => {
      await ligar(p, 'semfogo');
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      );
    }),
});
