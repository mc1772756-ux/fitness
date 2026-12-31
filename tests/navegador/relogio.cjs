/* Relógio do app no lugar do relógio do celular. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const aberto = p => p.evaluate(() => document.getElementById('relogio').open);

async function com(largura, fn) {
  const p = await abrir({ prof: { hora: '18:30' }, docs: {}, aba: 'dormir', largura });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
}

/* letra grande do celular: aumenta a letra da janela inteira */
const letraGrande = p =>
  p.addStyleTag({ content: '#relogio, #relogio * { font-size: 30px !important }' });

async function cabe(p) {
  const fora = await p.evaluate(() => {
    const d = document.getElementById('relogio');
    const c = d.getBoundingClientRect();
    return [...d.querySelectorAll('button')]
      .filter(b => b.offsetParent)
      .filter(b => {
        const r = b.getBoundingClientRect();
        return r.left < c.left - 0.5 || r.right > c.right + 0.5;
      })
      .map(b => b.textContent)
      .concat(d.scrollWidth > d.clientWidth ? ['rolagem de lado'] : []);
  });
  A.deepEqual(fora, []);
}

rodar({
  'escolhe hora e minutos e o app guarda': () =>
    com(390, async p => {
      await p.click('#snDeitou');
      A.equal(await aberto(p), true);
      await p.click('#relogio [data-h="21"]');
      await p.click('#relogio [data-m="45"]');
      await p.click('#relogio [data-soma="1"]');
      await p.click('#relogio [data-fim="ok"]');
      A.equal(await aberto(p), false);
      A.equal(await p.inputValue('#snDeitou'), '21:46');
      A.equal(await p.getAttribute('#snDeitou', 'readonly'), null);
      const docs = await p.evaluate(() => JSON.parse(localStorage['passo-prato-v1']).docs);
      A.equal(Object.values(docs).find(d => d.type === 'sono').deitou, '21:46');
    }),
  'cancelar não muda e limpar esvazia': () =>
    com(390, async p => {
      await p.fill('#snDeitou', '23:10');
      await p.click('#snDeitou');
      await p.click('#relogio [data-h="02"]');
      await p.click('#relogio [data-fim="sair"]');
      A.equal(await p.inputValue('#snDeitou'), '23:10');
      await p.click('#snDeitou');
      await p.click('#relogio [data-fim="limpar"]');
      A.equal(await p.inputValue('#snDeitou'), '');
    }),
  'campo obrigatório não tem limpar': () =>
    com(390, async p => {
      await p.evaluate(() => {
        const c = document.createElement('input');
        Object.assign(c, { type: 'time', id: 'obrig', required: true });
        document.body.prepend(c);
        c.click();
      });
      A.equal(await aberto(p), true);
      A.equal(await p.isVisible('#relogio [data-fim="limpar"]'), false);
    }),
  'mostra uma grade de cada vez e a margem não fecha': () =>
    com(390, async p => {
      await p.click('#snDeitou');
      A.equal(await p.isVisible('#relogio [data-m="45"]'), false);
      await p.click('#relogio', { position: { x: 5, y: 5 } });
      A.equal(await aberto(p), true);
      await p.mouse.click(5, 5);
      A.equal(await aberto(p), false);
    }),
  'arrastar para fora não prende o campo': () =>
    com(390, async p => {
      await p.locator('#snDeitou').scrollIntoViewIfNeeded();
      const c = await p.locator('#snDeitou').boundingBox();
      await p.mouse.move(c.x + 10, c.y + 10);
      await p.mouse.down();
      await p.mouse.move(c.x + 10, c.y - 120);
      await p.mouse.up();
      await p.clock.runFor(100);
      A.equal(await p.getAttribute('#snDeitou', 'readonly'), null);
    }),
  'cabe em tela estreita com letra grande': () =>
    com(320, async p => {
      await letraGrande(p);
      await p.click('#snDeitou');
      await cabe(p);
      await p.click('#relogio [data-h="08"]');
      await cabe(p);
    }),
});
