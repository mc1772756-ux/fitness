// Treino guiado: um boneco só, e o quadro vai até o botão sem esconder o relógio.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const medir = p =>
  p.evaluate(() => {
    const de = s => document.querySelector(s)?.getBoundingClientRect();
    return {
      titulo: document.querySelector('#play h2').textContent,
      telas: document.querySelectorAll('#play canvas.boneco3d').length,
      quadro: de('#pf').height,
      relogio: de('#clk')?.bottom ?? 0,
      botao: de('#play .acao').top,
    };
  });

async function passos(altura) {
  const p = await abrir({ boneco3d: true, largura: 360 });
  await p.setViewportSize({ width: 360, height: altura });
  await p.click('#go', { timeout: 30000 });
  const vistos = [];
  for (let i = 0; i < 4; i++) {
    await p.waitForFunction(() => document.querySelector('canvas.boneco3d'), null, {
      timeout: 30000,
    });
    await p.clock.runFor(1200);
    await p.waitForTimeout(300);
    vistos.push(await medir(p));
    await p.click('#nx');
  }
  A.deepEqual(p.erros, []);
  await p.context().close();
  return vistos;
}

rodar({
  'um boneco por passo, também no descanso': async () => {
    const v = await passos(701);
    A.ok(v.some(x => x.titulo == 'Descanse'));
    for (const x of v) A.equal(x.telas, 1, x.titulo);
  },
  'quadro grande e relógio inteiro acima do botão': async () => {
    for (const altura of [640, 701, 844])
      for (const x of await passos(altura)) {
        /* no descanso o boneco sai: fica o círculo que respira e o relógio */
        if (x.titulo != 'Descanse')
          A.ok(x.quadro >= Math.floor(altura * 0.22), `${x.titulo} ${altura}: ${x.quadro}`);
        A.ok(x.quadro <= x.botao + 1, `${x.titulo} ${altura}: quadro atrás do botão`);
        A.ok(x.relogio <= x.botao + 1, `${x.titulo} ${altura}: relógio atrás do botão`);
      }
  },
});
