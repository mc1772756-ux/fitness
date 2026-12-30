// Recomeço de ano no Início: escolher, marcar sozinho, corrigir, trocar e tela estreita.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const docs = {
  'treino-2027-01-04': { type: 'treino', date: '2027-01-04', kind: 'forca' },
};
const ir = async o => {
  const p = await abrir({ aba: 'inicio', agora: '2027-01-04T10:00', docs, ...o });
  await p.click('#recomeco > summary');
  return p;
};
const ok = async p => {
  assert.deepStrictEqual(p.erros, []);
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.strictEqual(sobra, 0);
};
const dia = (p, n) => p.locator('#rcCorpo .rc-dias button').nth(n);

rodar({
  'sugere, começa, marca sozinho e deixa corrigir': async () => {
    const p = await ir();
    assert.match(await p.textContent('#rcCorpo'), /o app viu nenhum treino\./);
    await p.click('#rcCorpo .btn');
    assert.match(await p.textContent('#rcSub'), /Dia 1 de 7: 1 de 3/);
    assert.strictEqual(await dia(p, 1).isDisabled(), true);
    await dia(p, 0).click();
    assert.match(await p.textContent('#rcSub'), /0 de 3/);
    await dia(p, 0).click();
    assert.match(await p.textContent('#rcSub'), /1 de 3/);
    await ok(p);
  },
  'troca de meta e Este ano não': async () => {
    const p = await ir({ largura: 320 });
    await p.click('#rcCorpo summary');
    await p.click('[data-rc="meta:comida"]');
    assert.match(await p.textContent('#rcCorpo'), /Anotar 1 refeição/);
    await ok(p);
    await p.click('[data-rc="trocar"]');
    await p.click('[data-rc="fora"]');
    assert.strictEqual(await p.locator('#recomeco').isVisible(), false);
  },
  'não aparece em dezembro': async () => {
    const p = await abrir({ aba: 'inicio', agora: '2026-12-30T10:00' });
    assert.strictEqual(await p.locator('#recomeco').isVisible(), false);
  },
});
