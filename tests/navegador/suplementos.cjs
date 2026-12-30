// Cartão de whey e creatina na Dieta e escolha no Perfil. Uso: node tests/navegador/suplementos.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const PROF = { local: 'academia', temAlergia: 'nao' };
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', prof: PROF, novasTelas: true, ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const salvo = p => p.evaluate(() => JSON.parse(localStorage['passo-prato-v1']).prof);
const foto = (p, nome) =>
  process.env.FOTOS && p.screenshot({ path: `${process.env.FOTOS}/${nome}.png` });

rodar({
  'pergunta abre, salva e não volta': () =>
    com({}, async p => {
      await p.click('#suplCard summary');
      await p.locator('#suplCard').scrollIntoViewIfNeeded();
      await foto(p, 'cartao');
      await p.click('#suplCard input[value="creatina"]');
      await p.click('#suplCard [data-s="ok"]');
      A.deepEqual((await salvo(p)).supl, ['creatina']);
      A.equal(await p.isVisible('#suplCard'), false);
    }),
  '"não quero" guarda a resposta': () =>
    com({}, async p => {
      await p.click('#suplCard summary');
      await p.click('#suplCard [data-s="nao"]');
      const x = await salvo(p);
      A.deepEqual(x.supl, []);
      A.equal(x.suplVisto, '2026-12-23');
      A.equal(await p.isVisible('#suplCard'), false);
    }),
  'no Perfil a escolha aparece': () =>
    com({ aba: 'perfil' }, async p => {
      const caixa = p.locator('#suplBox');
      await caixa.evaluate(el => {
        for (let d = el.closest('details'); d; d = d.parentElement.closest('details'))
          d.open = true;
      });
      A.equal(await caixa.evaluate(el => el.hidden), false);
      await caixa.evaluate(el => window.PerfilPassos?.mostrar(el));
      if (await caixa.isVisible()) {
        await caixa.scrollIntoViewIfNeeded();
        await foto(p, 'perfil');
      }
    }),
});
