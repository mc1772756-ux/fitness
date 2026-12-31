// Boneco 3D no app: aparece na tela inicial, no treino e no mapa; desligado, volta o desenho.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async fn => {
  const p = await abrir({
    boneco3d: true,
    // forçado: em máquina carregada o modo automático volta para o desenho por lentidão
    claude: "localStorage.setItem('passo-prato-3d', 'sim')",
  });
  try {
    await p.clock.runFor(200);
    await p.waitForFunction(() => window.Boneco3D.estado() == 'pronto', null, { timeout: 20000 });
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};

rodar({
  '3D na tela inicial e no treino': () =>
    com(async p => {
      A.equal(await p.locator('#heroFig + canvas.boneco3d').count(), 1, 'hero');
      await p.click('#go');
      await p.clock.runFor(500);
      A.equal(await p.locator('#pf + canvas.boneco3d').count(), 1, 'pf');
    }),
  'mapa do corpo em 3D': () =>
    com(async p => {
      /* fora da tela, o mapa é pintado depois, com o app parado */
      await p.clock.runFor(5000);
      A.equal(await p.locator('#mapa svg image').count(), 2);
    }),
  'desligar volta ao desenho': () =>
    com(async p => {
      await p.evaluate(() => Boneco3D.usar(false));
      A.equal(await p.locator('canvas.boneco3d').count(), 0);
      A.ok((await p.locator('#heroFig path').count()) > 20);
    }),
});
