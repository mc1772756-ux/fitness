// Funções aos poucos nos cartões. Uso: node tests/navegador/aospoucos.cjs
const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');

const app = () => abrir({ aba: 'exercicio', novasTelas: true, agora: '2027-01-04T10:00' });
const ir = async (p, dia) => {
  await p.clock.setSystemTime(new Date(`${dia}T10:00:00-03:00`));
  await p.evaluate(() => render());
};
const grade = '.cartoes[data-aba="exercicio"]';
const emCima = p =>
  p.$$eval(`${grade} > [data-abre]`, l =>
    l.filter(b => !b.hidden && b.dataset.abre != 'pausa').map(b => b.dataset.abre),
  );
const usarMusica = async p => {
  await p.click(`${grade} [data-abre="musica"]`);
  await p.click('#voltarCartao');
};

rodar({
  'o usado sobe, o resto vai para Mais e continua abrindo': async () => {
    const p = await app();
    const antes = await emCima(p);
    await usarMusica(p);
    assert.deepEqual(await emCima(p), antes);
    await ir(p, '2027-01-18');
    assert.deepEqual(await emCima(p), ['musica']);
    assert.equal(await p.textContent(`${grade} summary`), `Mais (${antes.length - 1})`);
    await p.click(`${grade} summary`);
    await p.click(`${grade} [data-abre="planos"]`);
    assert.equal(await p.locator('#voltarCartao').count(), 1);
    await p.click('#voltarCartao');
    assert.equal(await p.locator(`${grade} [data-abre="planos"]:visible`).count(), 1);
    assert.deepEqual(p.erros, []);
  },
  'a opção em Ajustes devolve tudo ao lugar': async () => {
    const p = await app();
    const antes = await emCima(p);
    await usarMusica(p);
    await ir(p, '2027-01-18');
    await p.ir('ajustes');
    await p.click('[data-abre="aparencia"]');
    await p.check('#fixoOn');
    await p.click('#voltarCartao');
    await p.ir('exercicio');
    assert.deepEqual(await emCima(p), antes);
    assert.equal(await p.locator(`${grade} .mais-cartoes:visible`).count(), 0);
    assert.deepEqual(p.erros, []);
  },
});
