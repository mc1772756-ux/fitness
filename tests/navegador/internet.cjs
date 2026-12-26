// Pouco uso de internet: o que não precisa ser pedido de novo não é pedido.
// Uso: node tests/navegador/internet.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const PRODUTO = {
  status: 1,
  product: { product_name: 'Iogurte', nutriments: { 'energy-kcal_100g': 60, proteins_100g: 4 } },
};

rodar({
  'produto já lido não é pedido de novo à internet': async () => {
    const p = await abrir({ aba: 'dieta' });
    let pedidos = 0;
    await p.context().route('https://world.openfoodfacts.org/**', r => {
      pedidos++;
      return r.fulfill({
        json: PRODUTO,
        headers: { 'access-control-allow-origin': '*' },
      });
    });
    const buscar = async () => {
      await p.evaluate(() => Leitor.buscar('7891000100103'));
      A.equal(await p.inputValue('#leNome'), 'Iogurte');
    };
    await p.evaluate(() => Leitor.abrir());
    await buscar();
    await buscar();
    A.equal(pedidos, 1);
    A.deepEqual(p.erros, []);
    await p.context().close();
  },
});
