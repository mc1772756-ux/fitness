// QA de "Exagerei hoje" e da retrospectiva. Uso: node tests/navegador/retro.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const treino = date => ({ type: 'treino', date, min: 30, kind: 'forca', at: 1 });
const com = async (op, fn) => {
  const p = await abrir(op);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
rodar({
  '"Exagerei hoje" anota, fica depois de recarregar e desfaz': () =>
    com({ aba: 'dieta' }, async p => {
      const meta = await p.locator('#nut').textContent();
      await p.click('#deslizeSim');
      A.ok(await p.locator('#deslizeNao').isVisible());
      A.equal(await p.locator('#nut').textContent(), meta);
      await p.reload();
      await p.click('#deslizeNao');
      A.ok(await p.locator('#deslizeSim').isVisible());
    }),
  'retrospectiva conta o mês e gera a imagem': () =>
    com({ aba: 'agenda', docs: { a: treino('2026-12-01'), b: treino('2026-12-03') } }, async p => {
      A.match(await p.locator('#retroS .retro-nums').textContent(), /2treinos60minutos/);
      const tam = await p.evaluate(async () => {
        const r = RetroDados.mes(docs, '2026-12', id => id, false);
        return (await RetroImagem.desenhar('Dezembro de 2026', r, Frases.lista['retro.normal'][0])).size;
      });
      A.ok(tam > 10000);
    }),
});
