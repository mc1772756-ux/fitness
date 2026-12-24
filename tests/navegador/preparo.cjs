// QA do preparo ilustrado: "Como fazer" no cardápio da aba DIETA.
// Uso: node tests/navegador/preparo.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
// arquivos do preparo pedidos ao servidor: cada um vira uma tag script na página, na ordem
const baixados = p =>
  p.evaluate(() =>
    [...document.querySelectorAll('script[src]')]
      .map(s => s.getAttribute('src'))
      .filter(s => /^pratos\/(utensilios|cenas|passos)\.js$/.test(s))
      .map(s => s.slice('pratos/'.length)),
  );
const receitas = p => p.locator('#menu details.preparo').count();
const abrirReceita = async (p, i) => {
  await p.locator('#menu details.preparo > summary').nth(i).click();
  await p.waitForFunction(
    i => document.querySelectorAll('#menu details.preparo')[i].querySelector('ol.passos'),
    i,
  );
};
// o que está na receita de número i: frases do preparo e o que foi desenhado
const conferir = (p, i) =>
  p.evaluate(i => {
    const d = document.querySelectorAll('#menu details.preparo')[i];
    const ol = d.querySelector(':scope > ol.passos');
    const frases = d.dataset.prep
      .split(/\.\s*/)
      .map(s => s.trim())
      .filter(Boolean);
    const itens = ol ? [...ol.children] : [];
    return {
      nome: d.dataset.nome,
      frases,
      itens: itens.map(li => li.textContent),
      desenhos: itens.map(li => {
        const svg = li.querySelector(':scope > svg.passo');
        return svg ? svg.getBoundingClientRect().width : 0;
      }),
      textoOculto: d.querySelector('.texto-preparo').hidden,
      ruim: ol ? /undefined|NaN/.test(ol.innerHTML) : false,
    };
  }, i);

rodar({
  'os desenhos só são baixados ao abrir "Como fazer"': () =>
    com({}, async p => {
      A.ok((await receitas(p)) > 0, 'nenhuma receita com preparo no cardápio');
      A.deepEqual(await baixados(p), [], 'baixou antes de abrir');
      await abrirReceita(p, 0);
      A.deepEqual(await baixados(p), ['utensilios.js', 'cenas.js', 'passos.js']);
    }),
  'um desenho por passo, um passo por frase, texto escondido': () =>
    com({}, async p => {
      const n = await receitas(p);
      for (let i = 0; i < n; i++) {
        await abrirReceita(p, i);
        const r = await conferir(p, i);
        A.equal(r.itens.length, r.frases.length, `${r.nome}: passos`);
        r.itens.forEach((t, j) =>
          A.equal(t, r.frases[j][0].toUpperCase() + r.frases[j].slice(1), `${r.nome}, ${j + 1}`),
        );
        A.ok(
          r.desenhos.every(w => w > 0),
          `${r.nome}: desenho sem tamanho`,
        );
        A.equal(r.textoOculto, true, `${r.nome}: texto corrido ainda aparece`);
        A.equal(r.ruim, false, `${r.nome}: undefined ou NaN no desenho`);
      }
    }),
  'fechar e abrir de novo não repete os passos': () =>
    com({}, async p => {
      await abrirReceita(p, 0);
      await p.locator('#menu details.preparo > summary').nth(0).click();
      await p.locator('#menu details.preparo > summary').nth(0).click();
      await p.waitForTimeout(100);
      const n = await p.locator('#menu details.preparo').nth(0).locator('> ol.passos').count();
      A.equal(n, 1);
    }),
});
