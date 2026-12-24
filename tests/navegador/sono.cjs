const assert = require('assert'),
  { abrir, rodar } = require('./lib.cjs');
const HOJE = '2026-12-23'; // quarta, dia de força no perfil base
const noite = o => ({ ['sono-' + HOJE]: { type: 'sono', date: HOJE, at: 1, ...o } });
const series = async p =>
  (await p.locator('#exList .dose').allTextContents()).map(t => +t.split('×')[0]);
rodar({
  'pergunta aparece no exercício e some depois de responder bem': async () => {
    const p = await abrir();
    await p.click('#sonoAviso [data-como="bem"]');
    assert(await p.locator('#sonoAviso').isHidden());
    assert.equal((await p.dados()).docs['sono-' + HOJE].como, 'bem');
    assert.deepEqual(p.erros, []);
  },
  'dormir mal tira uma série e o treino normal pode voltar': async () => {
    const p = await abrir(),
      antes = await series(p);
    await p.click('#sonoAviso [data-como="mal"]');
    assert.deepEqual(
      await series(p),
      antes.map(n => Math.max(1, n - 1)),
    );
    await p.click('#sonoAviso [data-normal="1"]');
    assert.deepEqual(await series(p), antes);
    await p.click('#sonoAviso [data-normal="0"]');
    assert.notDeepEqual(await series(p), antes);
    assert.deepEqual(p.erros, []);
  },
  'menos de 6 horas também deixa leve': async () => {
    const a = await abrir(),
      b = await abrir({ docs: noite({ como: 'bem', h: 5 }) });
    assert.deepEqual(
      await series(b),
      (await series(a)).map(n => n - 1),
    );
  },
  'noite ruim de ontem não muda o treino de hoje': async () => {
    const a = await abrir(),
      b = await abrir({
        docs: { 'sono-2026-12-22': { type: 'sono', date: '2026-12-22', como: 'mal', at: 1 } },
      });
    assert.deepEqual(await series(b), await series(a));
  },
  'aba Sono grava horas, mostra a semana e calcula a hora de deitar': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.selectOption('#snH', '8');
    assert.equal((await p.dados()).docs['sono-' + HOJE].h, 8);
    assert.match(await p.locator('#snSemana').innerText(), /Média de 8,0 horas/);
    await p.fill('#snAc', '06:00');
    await p.locator('#snAc').blur();
    assert.match(await p.locator('#snHora').innerText(), /Deite até 22:45/);
    await p.click('#snHoje [data-como="mal"]');
    assert.equal((await p.dados()).docs['sono-' + HOJE].h, 8);
    assert.deepEqual(p.erros, []);
  },
  'idade muda as horas indicadas': async () => {
    for (const [idade, t] of [
      ['15', '8 a 10'],
      ['35', '7 a 9'],
      ['70', '7 a 8'],
    ]) {
      const p = await abrir({ aba: 'dormir', prof: { idade } });
      assert.match(await p.locator('#snHora').innerText(), new RegExp(t));
    }
  },
  'resposta continua depois de recarregar': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('#snHoje [data-como="medio"]');
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(
      await p.locator('#snHoje [data-como="medio"]').getAttribute('aria-pressed'),
      'true',
    );
  },
  'aba cabe em 320 px sem rolagem horizontal': async () => {
    const p = await abrir({ aba: 'dormir', largura: 320 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 320));
    assert.deepEqual(p.erros, []);
  },
  'só as horas não respondem a pergunta por ela': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.selectOption('#snH', '5');
    let r = (await p.dados()).docs['sono-' + HOJE];
    assert.equal(r.como, undefined);
    assert.equal(await p.locator('#snHoje [aria-pressed="true"]').count(), 0);
    await p.selectOption('#snH', '');
    r = (await p.dados()).docs['sono-' + HOJE];
    assert.equal(r.h, undefined);
    await p.ir('exercicio');
    assert(await p.locator('#sonoAviso [data-como="bem"]').isVisible());
  },
  'responder de novo volta a deixar leve': async () => {
    const p = await abrir(),
      antes = await series(p);
    await p.click('#sonoAviso [data-como="mal"]');
    await p.click('#sonoAviso [data-normal="1"]');
    await p.ir('dormir');
    await p.click('#snHoje [data-como="mal"]');
    await p.ir('exercicio');
    assert.notDeepEqual(await series(p), antes);
  },
  'dado estranho não quebra a tela': async () => {
    const p = await abrir({ aba: 'dormir', docs: noite({ h: 99 }), prof: { hdorme: 'x' } });
    assert.doesNotMatch(await p.locator('#dormir').innerText(), /NaN|undefined/);
    assert.deepEqual(p.erros, []);
  },
  'campo "horas de sono" do perfil continua funcionando, sem id repetido': async () => {
    const p = await abrir({ aba: 'perfil', prof: { sono: '6' } });
    assert.equal(
      await p.evaluate(() =>
        [...document.querySelectorAll('[id]')]
          .map(e => e.id)
          .filter((x, i, a) => a.indexOf(x) != i)
          .join(),
      ),
      '',
    );
    assert.equal(await p.locator('input#sono').inputValue(), '6');
  },
});
