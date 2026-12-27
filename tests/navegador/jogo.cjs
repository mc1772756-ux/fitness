const assert = require('assert'),
  { abrir, rodar } = require('./lib.cjs');
const T = (date, fb) => ({
  type: 'treino',
  date,
  kind: 'forca',
  min: 30,
  ids: [],
  at: 1,
  ...(fb ? { fb } : {}),
});
const on = { jogo: { type: 'jogo', on: true } };
const tres = {
  ...on,
  'treino-2026-12-18': T('2026-12-18', 'bom'),
  'treino-2026-12-21': T('2026-12-21'),
  'treino-2026-12-22': T('2026-12-22'),
};
// banda de mentira: conta os compassos sem precisar do mp3
const FALSA = `window.__n=0;window.addEventListener('DOMContentLoaded',()=>{window.Banda={carregar:async()=>window.__ok!==false,faixaDe:()=>({nome:'Teste'}),compasso:()=>{window.__n++;return 2}}})`;
const comBanda = async p =>
  p.evaluate(s => {
    eval(s.replace("window.addEventListener('DOMContentLoaded',()=>{", '{').replace(/\}\)$/, '}'));
  }, FALSA);
const redesenha = p =>
  p.evaluate(() => {
    const c = document.getElementById('jogoOn');
    c.checked = true;
    c.onchange();
  });
rodar({
  'vem desligado': async () => {
    const p = await abrir();
    assert(await p.locator('#jogo').isHidden());
    assert(await p.locator('#historia').isHidden());
    assert.deepEqual(p.erros, []);
  },
  'liga no perfil, aparece no exercício e desliga': async () => {
    const p = await abrir({ aba: 'ajustes' });
    await p.locator('#jogoOn').check();
    await p.ir('exercicio');
    await p.locator('#historia').waitFor();
    await p.ir('ajustes');
    await p.locator('#jogoOn').uncheck();
    assert(!(await p.dados()).docs.jogo);
    await p.ir('exercicio');
    assert(await p.locator('#historia').isHidden());
    assert.deepEqual(p.erros, []);
  },
  'mostra capítulo, cenas e desafio': async () => {
    const p = await abrir({ docs: tres });
    const t = await p.locator('#historia').innerText();
    assert(t.includes('Capítulo 2 de 8'), t);
    assert(t.includes('Farol') && t.includes('dia de folga'), t);
  },
  'marcar o treino do dia abre a primeira cena': async () => {
    const p = await abrir({ docs: on });
    await p.click('#mark');
    await p.click('[data-fb="bom"]');
    assert((await p.locator('#historia').innerText()).includes('mapa antigo'));
  },
  'aviso de cuidado depois de dor': async () => {
    const p = await abrir({ docs: { ...on, 'treino-2026-12-22': T('2026-12-22', 'dor') } });
    assert((await p.locator('#historia').innerText()).includes('houve dor'));
  },
  'sem a banda não há botão de música': async () => {
    const p = await abrir({ docs: on });
    if (await p.evaluate(() => !window.Banda)) assert.equal(await p.locator('#trilha').count(), 0);
  },
  'trilha toca, para no botão e ao trocar de aba': async () => {
    const p = await abrir({ docs: on });
    await comBanda(p);
    await p.evaluate(() => {
      document.getElementById('jogoOn').click();
      document.getElementById('jogoOn').click();
    });
    await p.click('#trilha');
    await p.waitForTimeout(200);
    assert((await p.evaluate(() => window.__n)) > 0);
    assert.equal(await p.locator('#trilha').innerText(), 'Parar a trilha');
    await p.click('#trilha');
    assert.equal(await p.locator('#trilha').innerText(), 'Ouvir a trilha');
    await p.click('#trilha');
    await p.ir('dieta');
    await p.ir('exercicio');
    assert.equal(await p.locator('#trilha').innerText(), 'Ouvir a trilha');
    assert.deepEqual(p.erros, []);
  },
  'sons desligados: a trilha não toca': async () => {
    const p = await abrir({ docs: on });
    await comBanda(p);
    await p.evaluate(() => {
      localStorage.setItem('passo-prato-som', '0');
      document.getElementById('jogoOn').click();
      document.getElementById('jogoOn').click();
    });
    await p.click('#trilha');
    assert.equal(await p.evaluate(() => window.__n), 0);
    assert((await p.locator('#historia').innerText()).includes('sons estão desligados'));
  },
  'cabe na tela do celular': async () => {
    const p = await abrir({ docs: tres, largura: 320 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.locator('#historia').screenshot({ path: '/tmp/historia.png' });
  },
});
