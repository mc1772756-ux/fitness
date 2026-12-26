/* "Não como" em Comer fora e na proteína, e medida apagada que volta ao Perfil. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

async function com(prof, aba, fn) {
  const p = await abrir({ prof, aba });
  try {
    await fn(p);
    A.deepEqual(p.erros || [], []);
  } finally {
    await p.context().close();
  }
}
const fora = (p, lugar) =>
  p.evaluate(l => {
    document.querySelector(`[data-lugar="${l}"]`).click();
    return document.getElementById('foraLista').textContent;
  }, lugar);
const peso = p => p.evaluate(() => pf().peso);

rodar({
  'quem não come porco não vê calabresa, presunto nem linguiça': () =>
    com({ evitar: 'porco' }, 'dieta', async p => {
      const pizza = await fora(p, 'pizza');
      A.match(pizza, /mussarela/);
      A.doesNotMatch(pizza, /calabresa|portuguesa/);
      A.doesNotMatch(await fora(p, 'churrasco'), /Linguiça/);
    }),

  'quem não come atum não vê sashimi de atum': () =>
    com({ evitar: 'atum' }, 'dieta', async p => {
      const t = await fora(p, 'japones');
      A.match(t, /Sashimi de salmão/);
      A.doesNotMatch(t, /atum/i);
    }),

  'o que foi marcado como não come sai da proteína e de comer fora': () =>
    com({ food: { ovo: -1, frango: -1 } }, 'dieta', async p => {
      A.doesNotMatch(await fora(p, 'quilo'), /Frango/);
      A.doesNotMatch(await p.textContent('#protPrato'), /ovo|frango/i);
    }),

  'peso digitado errado e apagado devolve o peso de antes': () =>
    com({ peso: '80' }, 'perfil', async p => {
      const anota = async v => {
        await p.evaluate(x => {
          document.getElementById('ma').value = x;
          document.getElementById('mAdd').click();
        }, v);
        await p.waitForTimeout(30);
      };
      const apaga = () => p.evaluate(() => document.querySelector('[data-md]').click());
      await anota('79');
      await anota('179');
      A.equal(await peso(p), '179');
      await apaga();
      A.equal(await peso(p), '79');
      await p.evaluate(() => document.querySelector('#toast button').click());
      A.equal(await peso(p), '179');
      await apaga();
      await apaga();
      A.equal(await peso(p), '80');
    }),
});
