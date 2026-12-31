// A lista de pratos guardada durante um desenho (comEscolhas): igual à refeita, e vence quando
// algo muda.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

rodar({
  'dentro do desenho a lista é guardada e igual à refeita': async () => {
    const p = await abrir({ aba: 'dieta' });
    const r = await p.evaluate(() => {
      const nomes = () => MENU.map((_, i) => opts(i).map(o => o.x[0]));
      const fora = nomes();
      let dentro, mesma;
      comEscolhas(() => {
        dentro = nomes();
        mesma = opts(1) === opts(1);
      });
      return { fora, dentro, mesma };
    });
    assert.deepStrictEqual(r.dentro, r.fora);
    assert.ok(r.mesma);
    assert.deepStrictEqual(p.erros, []);
  },
  'gravar, trocar de prato ou salvar no meio do desenho refaz a lista': async () => {
    const p = await abrir({ aba: 'dieta' });
    const r = await p.evaluate(() => {
      const novas = [];
      comEscolhas(() => {
        for (const mudar of [
          () => Guardado.gravar('passo-prato-teste', '1'),
          () => (menuPick = [1, 0, 0, 0]),
          () => save('teste', { type: 'teste' }),
        ]) {
          const antes = opts(1);
          mudar();
          novas.push(opts(1) !== antes);
        }
      });
      return novas;
    });
    assert.deepStrictEqual(r, [true, true, true]);
    assert.deepStrictEqual(p.erros, []);
  },
});
