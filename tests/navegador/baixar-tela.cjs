// Primeira tela: perguntar se quer baixar o app.
const A = require('assert');
const { readFileSync } = require('fs');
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
// os scripts que vêm antes; na cópia juntada, o grupo que tem a tela
const cedo = url => {
  const f = new URL(url).pathname.slice(1);
  if (!f.startsWith('junto/')) return /^(app\/aparencia|nucleo\/|chegada\/baixar)/.test(f);
  return readFileSync(`${process.env.PASTA}/${f}`, 'utf8').includes('btTitulo');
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
  'abre antes do resto do app e "Agora não" avisa que está preparando': async () => {
    const p = await nova();
    try {
      // o resto do app não chega: só a tela de baixar e o que ela precisa
      await p.route('**/*.js', r => (cedo(r.request().url()) ? r.fallback() : r.abort()));
      await p.reload();
      A.equal(await aberta(p, 'baixarTela'), true);
      await p.click('#btNao');
      await p.waitForFunction(() =>
        document.getElementById('toast').textContent.includes('Preparando'),
      );
      A.equal(await aberta(p, 'bv'), false);
    } finally {
      await p.context().close();
    }
  },
  'quem já tem cadastro não vê': () =>
    com({ prof: {} }, async p => {
      await p.waitForTimeout(300);
      A.equal(await aberta(p, 'baixarTela'), false);
    }),
});
