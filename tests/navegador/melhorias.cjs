/* Ideias 165, 167, 168, 169 e 170 */
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const ACAD = { local: 'academia', nivel: 'int', dias: [1, 3, 5] };
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};

async function ateAnilhas(p) {
  await p.click('#go');
  for (let i = 0; i < 60; i++) {
    if (await p.locator('#anilhas').count()) return;
    await p.click('#nx');
  }
  throw new Error('não achei exercício com barra');
}

rodar({
  'anilhas: mostra o que vai de cada lado': t(
    {
      prof: {
        ...ACAD,
        manual: { 1: ['supino'], 3: ['supino'], 5: ['supino'] },
      },
    },
    async p => {
      await ateAnilhas(p);
      await p.evaluate(() => (document.getElementById('anilhas').open = true));
      await p.fill('#anTotal', '40');
      A.equal(await p.innerText('#anTxt'), 'Barra de 20 + 10 de cada lado');
      await p.selectOption('#anBarra', '10');
      A.equal(await p.innerText('#anTxt'), 'Barra de 10 + 15 de cada lado');
    },
  ),
  'pressão alta: sem botão de pular o aquecimento': t({ prof: { doe: ['has'] } }, async p => {
    await p.click('#go');
    const s = p.locator('#pc');
    if (await s.count()) await p.click('#pcN');
    A.equal(await p.locator('#nx').isVisible(), false);
    A.match(await p.innerText('#play'), /faça o tempo todo/);
    await p.clock.runFor(200000);
    A.match(await p.innerText('#play'), /série/i);
  }),
  'sem pressão alta: Já aqueci continua': t({}, async p => {
    await p.click('#go');
    A.equal(await p.innerText('#nx'), 'Já aqueci');
  }),
  'comi fora: um toque anota a refeição': t({ aba: 'dieta' }, async p => {
    await p.click('#comiFora');
    const m = Object.values((await p.dados()).docs).filter(d => d.type == 'meal');
    A.equal(m.length, 1);
    A.equal(m[0].name, 'Almoço');
    A.ok(m[0].items[0].kcal > 500);
  }),
  'fotos de progresso vêm desligadas e ligam nos Ajustes': t({ aba: 'ajustes' }, async p => {
    A.equal(await p.locator('#fotosOn').isChecked(), false);
    A.equal(await p.evaluate(() => document.getElementById('progS').hidden), true);
    await p.click('label:has(#fotosOn)');
    A.equal(await p.evaluate(() => document.getElementById('progS').hidden), false);
  }),
});
