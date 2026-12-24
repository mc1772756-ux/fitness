// Acessibilidade: pular para o conteúdo, avisos ao leitor de tela e botão do treino ao alcance.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const passar = async (p, ms) => {
  await p.clock.runFor(ms);
  await p.waitForTimeout(60);
};
const ditos = (p) => p.$$eval('.so-leitor', (l) => l.map((e) => e.textContent).join('|'));
rodar({
  'o primeiro item da página pula para o conteúdo': () =>
    com({}, async (p) => {
      A.equal(await p.evaluate(() => document.body.firstElementChild.className), 'pular');
      await p.focus('.pular');
      await p.keyboard.press('Enter');
      A.equal(await p.evaluate(() => document.activeElement.id), 'exercicio');
    }),
  'trocar de aba é anunciado': () =>
    com({}, async (p) => {
      await p.click('nav a[href="#dieta"]');
      await passar(p, 300);
      A.match(await ditos(p), /Aba Dieta/);
    }),
  'o treino diz o passo e mostra o progresso': () =>
    com({}, async (p) => {
      await p.click('#go');
      await passar(p, 300);
      A.match(await ditos(p), /Marcha no lugar/);
      A.equal(await p.getAttribute('#play .bar', 'role'), 'progressbar');
    }),
  'botão principal do treino fica visível em tela pequena': () =>
    com({ largura: 320 }, async (p) => {
      await p.setViewportSize({ width: 320, height: 568 });
      await p.click('#go');
      await p.click('#nx');
      await passar(p, 400);
      const b = await p.locator('#nx').boundingBox();
      A.ok(b.y + b.height <= 569 && b.y > 250 && b.width > 250, JSON.stringify(b));
    }),
});
