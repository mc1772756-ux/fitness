// QA dos alimentos novos, do botão da bebida, de "quanto falta", da medida caseira e de segurar
// uma refeição. Uso: node tests/navegador/dieta-facil.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const ontem = {
  'ref-1-a': {
    type: 'meal',
    date: '2026-12-22',
    at: 1,
    name: 'Almoço',
    items: [{ n: 'Lasanha de ontem', kcal: 500, p: 25, q: 1 }],
  },
};
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const segurar = async (p, alvo) => {
  const el = p.locator(alvo).first();
  await el.scrollIntoViewIfNeeded();
  await el.dispatchEvent('contextmenu');
};

rodar({
  'o botão da bebida fica ao lado do botão da foto': () =>
    com({ novasTelas: true }, async p => {
      const [a, b] = await Promise.all(
        ['#dieta .modos .btn', '#dieta .modos .lado'].map(s => p.locator(s).boundingBox()),
      );
      A.ok(Math.abs(a.y - b.y) < 5 && b.x > a.x, 'lado a lado');
    }),
  'segurar o cardápio copia a refeição de ontem, e metade vale para a anotada': () =>
    com({ docs: ontem }, async p => {
      await segurar(p, '#menu article:nth-child(2)');
      await p.click('.segurado button:has-text("Copiar a de ontem")');
      A.match(await p.innerText('#meals'), /Lasanha de ontem[\s\S]*500 kcal/);
      A.match(await p.innerText('#falta'), /^Faltam .* de proteína/);
      await segurar(p, '#meals .item');
      await p.click('.segurado button:has-text("Comi metade")');
      A.match(await p.innerText('#meals'), /\(metade\)[\s\S]*250 kcal/);
      await segurar(p, '#meals .item');
      await p.click('.segurado button:has-text("Comi o dobro")');
      A.match(await p.innerText('#meals'), /\(dobro\)[\s\S]*1\.000 kcal/);
    }),
  'comi metade no cardápio anota meia porção': () =>
    com({}, async p => {
      await segurar(p, '#menu article:nth-child(2)');
      await p.click('.segurado button:has-text("Comi metade")');
      A.match(await p.innerText('#meals'), /\(metade\)/);
    }),
  'segurar o dedo abre as opções': () =>
    com({}, async p => {
      const h = p.locator('#menu article h3').nth(1);
      await h.scrollIntoViewIfNeeded();
      await h.hover();
      await p.mouse.down();
      await p.clock.runFor(700);
      await p.mouse.up();
      A.equal(await p.locator('.segurado').count(), 1);
    }),
  'tocar nos gramas mostra a medida caseira': () =>
    com({}, async p => {
      await p.click('#pick');
      await p.click('[data-f="arroz"]');
      const b = p.locator('#scan button.medida').first();
      A.equal(await b.innerText(), '100 g');
      await b.click();
      A.equal(await b.innerText(), '4 colheres de sopa');
    }),
  'cheddar, whey e empadão estão na lista': () =>
    com({}, async p => {
      await p.click('#pick');
      for (const [busca, nome] of [
        ['chedd', 'cheddar'],
        ['empad', 'empadaoc'],
        ['whey', 'whey'],
      ]) {
        await p.fill('#fq', busca);
        await p.click(`[data-f="${nome}"]`);
      }
      A.match(await p.innerText('#scan'), /cheddar[\s\S]*Empadão[\s\S]*Whey/i);
    }),
});
