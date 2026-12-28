// Primeira tela: perguntar se quer baixar o app.
const A = require('assert');
const { abrir, rodar } = require('./lib.cjs');
const nova = (x = {}) => abrir({ prof: null, boasVindas: true, baixarTela: true, ...x });
const aberta = (p, id) => p.evaluate(i => !!document.getElementById(i)?.open, id);
const com = async (x, f) => {
  const p = await nova(x);
  try {
    await f(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
rodar({
  'vem antes das boas-vindas e "Agora não" segue para elas, uma vez só': () =>
    com({}, async p => {
      A.equal(await aberta(p, 'baixarTela'), true);
      A.equal(await aberta(p, 'bv'), false);
      await p.click('#btNao');
      await p.waitForSelector('#bv[open]');
      await p.reload();
      await p.waitForTimeout(300);
      A.equal(await aberta(p, 'baixarTela'), false);
    }),
  '"Sim" sem convite do navegador mostra os passos': () =>
    com({}, async p => {
      await p.click('#btSim');
      A.ok((await p.locator('#btPassos li').count()) >= 2);
      await p.click('#btNao');
      await p.waitForSelector('#bv[open]');
    }),
  '"Sim" com convite chama a instalação': () =>
    com({}, async p => {
      await p.evaluate(() => {
        const e = new Event('beforeinstallprompt', { cancelable: true });
        e.prompt = () => (window.pediu = true);
        e.userChoice = Promise.resolve({ outcome: 'accepted' });
        dispatchEvent(e);
      });
      await p.click('#btSim');
      await p.waitForFunction(() => window.pediu);
      A.match(await p.textContent('#baixarTela h2'), /Pronto/);
    }),
  'quem já tem cadastro não vê': () =>
    com({ prof: {} }, async p => {
      await p.waitForTimeout(300);
      A.equal(await aberta(p, 'baixarTela'), false);
    }),
});
