// QA da marmita e do coração. Uso: node tests/navegador/marmita.cjs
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
const prato = card => card.locator('p').first().textContent();
rodar({
  'o coração marca e não troca o prato': () =>
    com(async (p, card) => {
      const antes = await prato(card);
      await card.locator('[data-fav]').click();
      A.equal(await prato(card), antes);
      A.equal(await card.locator('[data-fav]').getAttribute('aria-pressed'), 'true');
    }),
  'marmita fica depois de recarregar e pode ser cancelada': () =>
    com(async (p, card) => {
      const antes = await prato(card);
      await p.mais();
      await card.locator('button[data-marmita]').click();
      await card.locator('[data-dias="5"]').click();
      A.ok(await card.locator('.marmita').isVisible());
      A.match(await card.locator('.marmita').textContent(), /Congele/);
      await p.reload();
      await card.locator('.marmita summary').click();
      A.equal(await prato(card), antes);
      await card.locator('[data-desfaz]').click();
      A.equal(await card.locator('.marmita').count(), 0);
    }),
});
