const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');

const novo = (extra = {}) => abrir({ tutorial: true, ...extra });
const aberto = p => p.evaluate(() => !!document.querySelector('#tut[open]'));

rodar({
  'passa por todas as abas e não volta': async () => {
    const p = await novo();
    const total = await p.locator('nav a').count();
    assert.equal(await p.textContent('#tutN'), `1 de ${total}`);
    for (let i = 0; i < total; i++) await p.click('#tutOk');
    assert.equal(await aberto(p), false);
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(await aberto(p), false);
    assert.deepEqual(p.erros, []);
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
  'modo simples pula a Agenda': async () => {
    const p = await novo();
    await p.click('#tutPula');
    await p.evaluate(() => document.documentElement.setAttribute('data-simples', ''));
    await p.evaluate(() => window.Tutorial.abrir());
    const visiveis = await p.locator('nav a:visible').count();
    assert.equal(await p.textContent('#tutN'), `1 de ${visiveis}`);
  },
  'dá para rever pelo Perfil': async () => {
    const p = await abrir({ aba: 'perfil' });
    await p.click('#tutRever');
    assert.equal(await aberto(p), true);
  },
});
