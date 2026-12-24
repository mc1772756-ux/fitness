const assert = require('assert'),
  { abrir, rodar } = require('./lib.cjs');
const T = d => ({ type: 'treino', date: d, kind: 'forca', min: 30, ids: [], at: 1 });
const ligado = { jogo: { type: 'jogo', on: true } };
rodar({
  'vem desligado': async () => {
    const p = await abrir();
    assert(await p.locator('#jogo').isHidden());
    await p.goto(p.url().replace('#exercicio', '#perfil'));
    assert(!(await p.locator('#jogoOn').isChecked()));
    assert.deepEqual(p.erros, []);
  },
  'liga no perfil, aparece no exercício e desliga': async () => {
    const p = await abrir({ aba: 'perfil' });
    await p.locator('#jogoOn').check();
    assert.equal((await p.dados()).docs.jogo.on, true);
    await p.click('nav a[href="#exercicio"]');
    await p.locator('#jogo').waitFor();
    await p.click('nav a[href="#perfil"]');
    await p.locator('#jogoOn').uncheck();
    assert(!(await p.dados()).docs.jogo);
    assert.deepEqual(p.erros, []);
  },
  'mostra nível, missões e capítulo': async () => {
    const p = await abrir({
      docs: {
        ...ligado,
        'treino-2026-12-21': T('2026-12-21'),
        'treino-2026-12-22': T('2026-12-22'),
      },
    });
    const t = await p.locator('#jogo').innerText();
    assert(t.includes('Capítulo 2 de 24'), t);
    assert(t.includes('Nível 1'), t);
    assert(t.includes('25 pontos'), t);
  },
  'marcar o treino do dia avança a história': async () => {
    const p = await abrir({ docs: ligado });
    assert((await p.locator('#jogo').innerText()).includes('começa no primeiro treino'));
    await p.click('#mark');
    await p.click('[data-fb="bom"]');
    assert((await p.locator('#jogo').textContent()).includes('Capítulo 1'));
  },
  'cabe na tela do celular': async () => {
    const p = await abrir({
      docs: { ...ligado, 'treino-2026-12-21': T('2026-12-21') },
      largura: 320,
    });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.locator('#jogo').screenshot({ path: '/tmp/jogo.png' });
  },
});
