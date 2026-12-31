// Tutorial: não abre sozinho; a pessoa revê pelos Ajustes.
const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');

const aberto = p => p.evaluate(() => !!document.querySelector('#tut[open]'));
const rever = async (extra = {}) => {
  const p = await abrir({ aba: 'ajustes', ...extra });
  await p.click('#ajudaBt');
  await p.click('#tutRever');
  return p;
};

rodar({
  'não abre sozinho para quem chega': async () => {
    const p = await abrir({ tutorial: true });
    assert.equal(await aberto(p), false);
    assert.deepEqual(p.erros, []);
  },
  'passa por todas as abas': async () => {
    const p = await rever();
    const total = await p.locator('nav a:visible, #eu:visible').count();
    assert.equal(await p.textContent('#tutN'), `1 de ${total}`);
    for (let i = 0; i < total; i++) await p.click('#tutOk');
    assert.equal(await aberto(p), false);
    assert.deepEqual(p.erros, []);
  },
  'pular volta para a aba de antes': async () => {
    const p = await rever();
    await p.click('#tutOk');
    await p.click('#tutPula');
    await p.waitForTimeout(100);
    assert.equal(await p.evaluate(() => location.hash), '#ajustes');
  },
  'voltar do navegador leva o cartão junto': async () => {
    const p = await rever();
    await p.click('#tutOk');
    await p.click('#tutOk');
    await p.goBack();
    await p.waitForTimeout(200);
    assert.equal((await p.textContent('#tutT')).trim(), 'Exercício');
  },
  'cabe deitado e com letras grandes': async () => {
    const p = await rever();
    for (const [width, height, grande] of [
      [568, 320, false],
      [320, 568, true],
      [568, 320, true],
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(g => document.documentElement.toggleAttribute('data-grande', g), grande);
      const r = await p.locator('#tut').boundingBox();
      assert.ok(r.y >= 0 && r.y + r.height <= height, `${width}x${height}: ${JSON.stringify(r)}`);
    }
  },
});
