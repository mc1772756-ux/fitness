// Confere o olhar do robô (tests/robo) e o que ele achou: recado, tutorial e ajuda em tela estreita.
const { abrir, rodar } = require('./lib.cjs');
const { olhar } = require('../robo/olhar.cjs');
const A = require('assert');

const estreita = async (o = {}) => {
  const p = await abrir({ largura: 320, ...o });
  await p.setViewportSize({ width: 320, height: 568 });
  await p.evaluate(() => document.documentElement.setAttribute('data-grande', ''));
  return p;
};
const dentro = (p, sel) =>
  p.evaluate(s => {
    const e = document.querySelector(s),
      r = e.getBoundingClientRect();
    return r.left >= -1 && r.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 2;
  }, sel);

rodar({
  'o olhar acha o que está cortado, fora da tela e coberto': async () => {
    const p = await estreita();
    await p.evaluate(() => {
      const m = document.querySelector('main:not([hidden])');
      m.insertAdjacentHTML(
        'afterbegin',
        '<div style="width:80px;overflow:hidden;white-space:nowrap">uma frase bem comprida</div>' +
          '<div style="margin-left:300px;width:200px">passa da tela</div>' +
          '<div style="position:relative"><button>embaixo</button>' +
          '<i style="position:absolute;inset:0;background:red"></i></div>',
      );
    });
    const tipos = new Set((await p.evaluate(olhar)).map(a => a.tipo));
    for (const t of ['texto-cortado', 'fora-da-tela', 'coberto'])
      A.ok(tipos.has(t), 'não viu ' + t);
    await p.context().close();
  },
  '"Desfazer" do recado aparece inteiro': async () => {
    const p = await estreita();
    await p.evaluate(() =>
      toast('Comparações desligadas. Dá para religar em Ajustes.', 'Desfazer', () => {}),
    );
    A.ok(await dentro(p, '#toast button'));
    await p.context().close();
  },
  'tutorial cabe na tela com letras grandes': async () => {
    const p = await estreita({ tutorial: true, aba: 'inicio' });
    await p.waitForSelector('#tut[open]');
    A.ok(await dentro(p, '#tut'));
    await p.context().close();
  },
  '"Fechar" da ajuda aparece inteiro': async () => {
    const p = await estreita({ aba: 'perfil' });
    await p.click('#ajudaBt');
    await p.waitForSelector('#ajuda[open]');
    A.ok(await dentro(p, '#ajudaX'));
    await p.context().close();
  },
});
