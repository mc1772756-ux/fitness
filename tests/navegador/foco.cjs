const assert = require('node:assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const semErros = p => assert.deepEqual(p.erros, []);
const semSobra = async p =>
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const abrirAjuste = p =>
  p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
const kcal = p => p.evaluate(() => goals().kcal);
const lista = p =>
  p.evaluate(() => [...document.querySelectorAll('#exList details[data-ex]')].map(x => x.dataset.ex));
const ativo = id => ({ objetivo: { type: 'objetivo', ativo: id, planos: { [id]: { passo: 0 } } } });
const salvar = p => p.click('#f button:not([type=button])');

rodar({
  'ajustar o objetivo salva, mostra a sugestão e não perde nada': async () => {
    const p = await abrir({ aba: 'perfil', largura: 320, prof: { obj: 'emagrecer' } });
    await abrirAjuste(p);
    await p.click('label:has(#obj2-folego)');
    await p.selectOption('#foco', 'g');
    await p.click('label:has(#ritmo-puxado)');
    await p.click('label:has(#prazo-12)');
    assert.match(await p.textContent('#focoDica'), /Sugestão.*5 km.*glúteos/s);
    await semSobra(p);
    await salvar(p);
    const d = (await p.dados()).prof;
    assert.deepEqual(
      [d.obj, d.obj2, d.foco, d.ritmo, d.prazo, d.prazoIni],
      ['emagrecer', 'folego', 'g', 'puxado', '12', '2026-12-23'],
    );
    await p.ir('agenda');
    assert.match(await p.textContent('#focoAg'), /17\/03/);
    semErros(p);
  },
  'quem não mexe em nada continua com a mesma meta': async () => {
    const a = await abrir({ prof: { obj: 'emagrecer' } });
    const b = await abrir({ prof: { obj: 'emagrecer', ritmo: 'normal' } });
    assert.equal(await kcal(a), await kcal(b));
    const c = await abrir({ prof: { obj: 'emagrecer', ritmo: 'puxado' } });
    assert.ok((await kcal(c)) < (await kcal(a)));
    const d = await abrir({ prof: { obj: 'emagrecer', ritmo: 'puxado', idade: '65' } });
    const e = await abrir({ prof: { obj: 'emagrecer', idade: '65' } });
    assert.equal(await kcal(d), await kcal(e));
    semErros(d);
  },
  'foco no corpo coloca o exercício da área no treino do dia': async () => {
    const p = await abrir({ prof: { foco: 'a' }, agora: '2026-12-23T10:00' });
    const ids = await lista(p);
    const tem = await p.evaluate(l => l.some(id => HL[id].includes('a')), ids);
    assert.ok(tem, ids.join());
    semErros(p);
  },
  'programa de barriga muda a dieta e aparece na agenda': async () => {
    const sem = await abrir();
    const com = await abrir({ docs: ativo('barriga') });
    assert.ok((await kcal(com)) < (await kcal(sem)));
    await com.ir('agenda');
    assert.match(await com.textContent('#focoAg'), /Reduzir a barriga.*Próximas/s);
    await semSobra(com);
    semErros(com);
  },
  'restrição de saúde vale acima do programa e do foco': async () => {
    const p = await abrir({ prof: { foco: 'a', lim: ['ombro', 'coluna'], ok: ['1'] } });
    const ids = await lista(p);
    for (const x of ['prancha', 'flexao', 'goblet', 'terra']) assert.ok(!ids.includes(x), x);
    semErros(p);
  },
});
