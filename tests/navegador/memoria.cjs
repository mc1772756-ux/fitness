// Recado do dia, perguntas na lupa e "O que o app aprendeu": tocar, desfazer, desligar, 320 px.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const docs = {
  'sono-2026-12-23': { type: 'sono', date: '2026-12-23', como: 'mal', h: 5 },
};
for (let n = 1; n <= 8; n++) {
  const d = new Date(Date.parse('2026-12-23T12:00Z') - n * 2 * 864e5).toISOString().slice(0, 10);
  docs['treino-' + d] = {
    type: 'treino',
    kind: 'forca',
    date: d,
    ids: ['remada'],
    fb: 'bom',
    at: Date.parse(d + 'T21:00:00-03:00'),
  };
}
/* o "Meu dia" do Início chega fechado */
const ir = async o => {
  const p = await abrir({ aba: 'inicio', docs, prof: { hora: '07:00' }, ...o });
  await p.evaluate(() => (document.getElementById('diaR').open = true));
  return p;
};
const sem = p => assert.deepStrictEqual(p.erros, []);
const cabe = async p =>
  assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
const perguntar = async (p, texto) => {
  await p.click('#lupa');
  await p.fill('#buscaQ', texto);
};

rodar({
  'recado abre o porquê, muda o treino e desfaz': async () => {
    const p = await ir();
    assert.match(await p.textContent('#recado summary'), /5 horas/);
    await p.click('#recado summary');
    await p.click('#recado button:has-text("Quero o normal")');
    assert.strictEqual((await p.dados()).docs['sono-2026-12-23'].normal, 1);
    await p.click('#toast button');
    assert.ok(!(await p.dados()).docs['sono-2026-12-23'].normal);
    sem(p);
  },
  'perguntar, anotar cansaço e trava': async () => {
    const p = await ir();
    await perguntar(p, '');
    assert.strictEqual(await p.locator('#pergF button').count(), 5);
    await p.fill('#buscaQ', 'to cansado');
    await p.click('#pergR button:has-text("Anotar cansaço")');
    assert.strictEqual((await p.dados()).docs['humor-2026-12-23'].v, 'cansado');
    await p.fill('#buscaQ', 'to com dor no peito');
    assert.match(await p.textContent('#pergR'), /192/);
    assert.ok(await p.locator('#buscaR').isHidden());
    await p.fill('#buscaQ', 'xyzw qq');
    assert.match(await p.textContent('#pergF'), /ainda não sei/);
    await p.fill('#buscaQ', 'remada');
    assert.ok(await p.locator('#buscaR button').count());
    sem(p);
  },
  'aprendeu: usar no plano e desligar': async () => {
    const p = await ir();
    await p.click('#padroes > summary');
    assert.match(await p.textContent('#aprendeu'), /Horário de treino/);
    await p.click('#aprendeu summary');
    await p.click('[data-ap="usar"]');
    assert.notStrictEqual((await p.dados()).prof.hora, '07:00');
    await p.evaluate(() => (location.hash = 'ajustes'));
    await p.uncheck('#memoriaOn');
    await p.ir('inicio');
    assert.ok(await p.locator('#recado').isHidden());
    assert.ok(await p.locator('#aprendeu').isHidden());
    sem(p);
  },
  'cabe em 320 px com letra grande': async () => {
    const p = await ir({ largura: 320 });
    await p.evaluate(() => (document.documentElement.style.fontSize = '22px'));
    await p.click('#recado summary');
    await p.click('#padroes > summary');
    await cabe(p);
    await p.evaluate(() => scrollTo(0, 0));
    await perguntar(p, 'o que eu como agora');
    await cabe(p);
    sem(p);
  },
});
