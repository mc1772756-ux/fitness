// A lupa não mostra receita com alérgeno nem que peça aparelho que a pessoa não tem.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const achar = async (p, termo) => {
  await p.fill('#buscaQ', termo);
  return p.$$eval('#buscaR b', l => l.map(b => b.textContent));
};
const lupa = async (prof, equipamentos) => {
  const p = await abrir({ prof });
  if (equipamentos)
    await p.evaluate(
      e => localStorage.setItem('passo-prato-equipamentos', JSON.stringify(e)),
      equipamentos,
    );
  await p.click('#lupa');
  return p;
};

rodar({
  'sem alergia e sem marcar nada, acha tudo': async () => {
    const p = await lupa();
    assert.ok((await achar(p, 'receita air fryer')).length > 0);
    assert.ok((await achar(p, 'receita atum')).length > 0);
    assert.deepStrictEqual(p.erros, []);
  },
  'com alergia a peixe, não mostra receita com atum': async () => {
    const p = await lupa({ temAlergia: 'sim', alergias: ['peixe'] });
    assert.deepStrictEqual(await achar(p, 'receita atum'), []);
    assert.deepStrictEqual(p.erros, []);
  },
  'sem air fryer marcada, não mostra receita de air fryer': async () => {
    const p = await lupa({}, ['fogao']);
    assert.deepStrictEqual(await achar(p, 'receita air fryer'), []);
    assert.deepStrictEqual(p.erros, []);
  },
});
