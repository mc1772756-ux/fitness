// A IA opcional da lupa, no navegador: baixar nos Ajustes, sugerir sem gravar nada e apagar.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const sugestao = p =>
  p
    .waitForSelector('#pergR h3:has-text("Você quer isto?"), #pergR h3:has-text("Ou você quer")', {
      timeout: 60000,
    })
    .then(() => p.textContent('#pergR'));
const baixar = async p => {
  await p.click('#entendeB');
  await p.waitForSelector('#entendeB:has-text("Apagar")', { timeout: 60000 });
};

rodar({
  'sem baixar, a lupa fica como antes e nada da IA é pedido': async () => {
    const p = await abrir({ aba: 'exercicio' });
    const pedidos = [];
    p.on('request', r => /entende\/(modelo|vendor)/.test(r.url()) && pedidos.push(r.url()));
    await p.click('#lupa');
    await p.fill('#buscaQ', 'preciso ver o que comprar no mercado');
    await p.waitForTimeout(1500);
    assert.deepStrictEqual(pedidos, []);
    assert.deepStrictEqual(p.erros, []);
  },
  'baixa, sugere sem gravar, o botão leva ao lugar e apaga': async () => {
    const p = await abrir({ aba: 'ajustes' });
    await baixar(p);
    const antes = await p.evaluate(() => localStorage.getItem('passo-prato-v1'));
    await p.click('#lupa');
    await p.fill('#buscaQ', 'preciso ver o que comprar no mercado');
    assert.match(await sugestao(p), /lista de compras/);
    assert.strictEqual(await p.evaluate(() => localStorage.getItem('passo-prato-v1')), antes);
    await p.click('#pergR button:has-text("Abrir a lista de compras")');
    await p.waitForFunction(() => location.hash == '#dieta');
    await p.click('#lupa');
    await p.fill('#buscaQ', 'quem ganhou o jogo ontem');
    await p.waitForTimeout(3000);
    assert.ok(!/Você quer/.test(await p.textContent('#pergR')));
    await p.click('#buscaX');
    await p.evaluate(() => (location.hash = 'ajustes'));
    await p.click('#entendeB');
    await p.waitForSelector('#entendeB:has-text("Baixar")');
    assert.strictEqual(await p.evaluate(() => caches.has('passo-prato-entende')), false);
    assert.deepStrictEqual(p.erros, []);
  },
});
