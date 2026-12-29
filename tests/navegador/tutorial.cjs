const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');

const novo = (extra = {}) => abrir({ tutorial: true, ...extra });
const aberto = p => p.evaluate(() => !!document.querySelector('#tut[open]'));

rodar({
  'passa por todas as abas e não volta': async () => {
    const p = await novo();
    const total = await p.locator('nav a, #eu').count();
    assert.equal(await p.textContent('#tutN'), `1 de ${total}`);
    for (let i = 0; i < total; i++) await p.click('#tutOk');
    assert.equal(await aberto(p), false);
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(await aberto(p), false);
    assert.deepEqual(p.erros, []);
  },
  'um redesenho logo depois de fechar não reabre': async () => {
    for (const botao of ['#tutPula', '#tutOk']) {
      const p = await novo();
      const reabriu = await p.evaluate(botao => {
        const total = document.querySelectorAll('nav a, #eu').length;
        const vezes = botao === '#tutOk' ? total : 1;
        for (let i = 0; i < vezes; i++) document.querySelector(botao).click();
        window.Tutorial.talvez({ loaded: true });
        return !!document.querySelector('#tut[open]');
      }, botao);
      assert.equal(reabriu, false, botao);
    }
  },
  'pular volta para a aba de antes': async () => {
    const p = await novo({ aba: 'dieta' });
    await p.click('#tutOk');
    await p.click('#tutPula');
    assert.equal(await p.evaluate(() => location.hash), '#dieta');
  },
  'só abre depois das boas-vindas': async () => {
    const p = await novo({ prof: null, boasVindas: true });
    assert.equal(await aberto(p), false);
    await p.click('#bvDepois');
    await p.waitForSelector('#tut[open]');
  },
  'modo simples passa pelas mesmas abas': async () => {
    const p = await novo();
    await p.click('#tutPula');
    await p.evaluate(() => document.documentElement.setAttribute('data-simples', ''));
    await p.evaluate(() => window.Tutorial.abrir());
    const visiveis = await p.locator('nav a:visible, #eu:visible').count();
    assert.equal(await p.textContent('#tutN'), `1 de ${visiveis}`);
  },
  'voltar do navegador leva o cartão junto': async () => {
    const p = await novo();
    await p.click('#tutOk');
    await p.click('#tutOk');
    await p.goBack();
    await p.waitForTimeout(200);
    assert.equal((await p.textContent('#tutT')).trim(), 'Exercício');
  },
  'cabe deitado e com letras grandes': async () => {
    const p = await novo();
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
  'dá para rever pelo Perfil': async () => {
    const p = await abrir({ aba: 'ajustes' });
    await p.click('#tutRever');
    assert.equal(await aberto(p), true);
  },
});
