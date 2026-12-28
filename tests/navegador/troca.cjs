// QA de "Faltou algo". Uso: node tests/navegador/troca.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async fn => {
  const p = await abrir({ aba: 'dieta' });
  try {
    await fn(p, p.locator('#menu article').nth(1));
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
rodar({
  'um toque no que acabou troca, fica ao recarregar e desfaz': () =>
    com(async (p, card) => {
      const antes = await card.textContent();
      await p.mais();
      await card.locator('[data-faltou]').click();
      await card.locator('[data-acabou]').first().click();
      A.match(await card.textContent(), /Troca: .* no lugar de /);
      await p.reload();
      A.match(await card.textContent(), /Troca: /);
      await card.locator('[data-volta-troca]').click();
      A.equal(await card.textContent(), antes);
    }),
});
