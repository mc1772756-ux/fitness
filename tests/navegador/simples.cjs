// Letras grandes e modo simples.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const visivel = (p, s) => p.locator(s).first().isVisible();
// largura real do conteúdo que passa da tela (o corpo corta o excesso, então medimos os elementos)
const fora = p =>
  p.evaluate(() =>
    [
      ...document.querySelectorAll(
        'nav a,main:not([hidden]) :is(h1,h2,button,.btn,.ghost,.week,.cal,input,select)',
      ),
    ]
      .filter(e => {
        const r = e.getBoundingClientRect();
        return (
          (r.width && (r.right > innerWidth + 1 || r.left < -1)) ||
          (e.matches('nav a,h1') && e.scrollWidth > e.clientWidth + 1)
        );
      })
      .map(e => e.tagName + '#' + e.id + ' ' + e.textContent.slice(0, 20)),
  );
const T = {
  'começa desligado, com tudo à vista': () =>
    com({ aba: 'ajustes' }, async p => {
      A.equal(await p.isChecked('#letraOn'), false);
      A.equal(await p.isChecked('#simplesOn'), false);
      A.equal(await visivel(p, '#modoJogoS'), true);
      await p.ir('inicio');
      A.equal(await visivel(p, '#agenda'), true);
    }),
  'letras grandes aumentam o texto e persistem': () =>
    com({ aba: 'ajustes' }, async p => {
      const alt = async () =>
        (await p.locator('#perfSub').boundingBox()).height /
        (await p.locator('#perfSub').evaluate(e => e.getClientRects().length));
      const antes = (await p.locator('#wipe').boundingBox()).height;
      await p.check('#letraOn');
      A.ok((await p.locator('#wipe').boundingBox()).height > antes * 1.1, 'não cresceu');
      await p.reload();
      await p.waitForTimeout(250);
      A.equal(await p.isChecked('#letraOn'), true);
      A.ok((await p.locator('#wipe').boundingBox()).height > antes * 1.1, 'não persistiu');
      await p.uncheck('#letraOn');
      A.ok(Math.abs((await p.locator('#wipe').boundingBox()).height - antes) < 1, 'não voltou');
    }),
  'modo simples esconde os extras e volta': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.check('#simplesOn');
      A.equal(await visivel(p, '#modoJogoS'), false);
      await p.ir('inicio');
      A.equal(await visivel(p, '#agenda'), false);
      await p.ir('exercicio');
      A.equal(await visivel(p, '#musS'), false);
      A.equal(await visivel(p, '#week'), true);
      await p.ir('dieta');
      A.equal(await visivel(p, '#semSec'), false);
      A.equal(await visivel(p, '#wPlus'), true);
      await p.reload();
      await p.waitForTimeout(250);
      A.equal(await visivel(p, '#agenda'), false, 'não persistiu');
      await p.ir('ajustes');
      await p.uncheck('#simplesOn');
      await p.ir('inicio');
      A.equal(await visivel(p, '#agenda'), true);
    }),
  'modo simples: o endereço #agenda leva ao Início': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.check('#simplesOn');
      await p.evaluate(() => (location.hash = 'agenda'));
      await p.waitForTimeout(100);
      A.equal(await visivel(p, '#agenda'), false);
      A.equal(await visivel(p, '#inicio'), true);
      A.equal(await p.getAttribute('nav a[href="#inicio"]', 'aria-current'), 'page');
    }),
  'modo simples mantém os avisos de saúde': () =>
    com({ prof: { doe: ['has', 'dm2'], rem: ['glp1'], ok: ['dados'], lib: 'sim' } }, async p => {
      const n = await p.locator('#careT li').count();
      A.ok(n > 0, 'sem avisos no perfil de teste');
      await p.ir('ajustes');
      await p.check('#simplesOn');
      await p.ir('exercicio');
      A.equal(await visivel(p, '#careT'), true);
    }),
};
for (const largura of [320, 390, 1100])
  T['nada sai da tela com letras grandes, ' + largura + ' px'] = () =>
    com({ largura, aba: 'ajustes' }, async p => {
      await p.check('#letraOn');
      for (const aba of ['exercicio', 'dieta', 'agenda', 'perfil']) {
        await p.ir(aba);
        A.deepEqual(await fora(p), [], aba + ' ' + JSON.stringify(await fora(p)));
      }
      await p.ir('exercicio');
      await p.screenshot({ path: `/tmp/shot/g${largura}.png` });
      await p.click('#go');
      await p.waitForTimeout(150);
      const b = await p.locator('#nx').boundingBox();
      A.ok(b.x >= 0 && b.x + b.width <= largura + 1, 'botão do treino fora');
      await p.screenshot({ path: `/tmp/shot/t${largura}.png` });
    });
rodar(T);
