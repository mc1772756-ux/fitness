// Primeira semana guiada. Uso: node tests/navegador/primeirasemana.cjs
const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');

const novo = (extra = {}) => abrir({ aba: 'inicio', tutorial: true, ...extra });
const titulo = p => p.textContent('#semana summary');
const tem = p => p.locator('#semana:visible').count();
const amanha = async (p, dia) => {
  await p.clock.setSystemTime(new Date(`${dia}T10:00:00-03:00`));
  await p.evaluate(() => render());
};

rodar({
  'um passo por dia, até o sétimo': async () => {
    const p = await novo();
    const vistos = [];
    for (let i = 0; i < 7; i++) {
      vistos.push(await titulo(p));
      await amanha(p, `2026-12-${24 + i}`);
    }
    assert.equal(vistos[0], 'Dia 1 de 7: Treino guiado');
    assert.equal(new Set(vistos).size, 7);
    assert.equal(await tem(p), 0);
    assert.equal(await p.locator('#tut[open]').count(), 0);
    assert.deepEqual(p.erros, []);
  },
  'pular esconde até o dia seguinte': async () => {
    const p = await novo();
    await p.click('#semana summary');
    await p.click('#semana [data-pula]');
    assert.equal(await tem(p), 0);
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(await tem(p), 0);
    await amanha(p, '2026-12-24');
    assert.match(await titulo(p), /Dia 2 de 7/);
  },
  'o botão leva à função e encerrar vale para sempre': async () => {
    const p = await novo();
    await p.click('#semana summary');
    await p.click('#semana [data-ver]');
    assert.equal(await p.evaluate(() => location.hash), '#exercicio');
    await p.ir('inicio');
    await amanha(p, '2026-12-24');
    await p.click('#semana summary');
    await p.click('#semana [data-fim]');
    await amanha(p, '2026-12-25');
    assert.equal(await tem(p), 0);
  },
  'quem já usa o app não vê': async () => {
    assert.equal(await tem(await abrir({ aba: 'inicio' })), 0);
    const antigo = { 'sono-2026-12-20': { type: 'sono', date: '2026-12-20', como: 'bem' } };
    assert.equal(await tem(await novo({ docs: antigo })), 0);
  },
  'só as linhas ainda não apresentadas ficam apagadas': async () => {
    const p = await novo();
    const apagadas = () => p.$$eval('#dia4 li.depois', l => l.map(x => x.dataset.linha).join(','));
    assert.equal(await apagadas(), 'dieta,agua,sono');
    await amanha(p, '2026-12-24');
    assert.equal(await apagadas(), 'agua,sono');
  },
  'sem perfil não aparece': async () => {
    assert.equal(await tem(await novo({ prof: null })), 0);
  },
  'cabe na tela estreita com letras grandes': async () => {
    const p = await novo({ largura: 320 });
    await p.evaluate(() => document.documentElement.setAttribute('data-grande', ''));
    await p.click('#semana summary');
    const sobra = await p.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert.ok(sobra <= 0, `sobra ${sobra}`);
  },
});
