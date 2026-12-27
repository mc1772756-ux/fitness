// QA do modo cozinha: um passo por vez, tela acesa e contador. Uso: node tests/navegador/cozinha.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// tela acesa de mentira, para saber quando foi pedida e solta
const trava = () => {
  window.acesa = 0;
  Object.defineProperty(navigator, 'wakeLock', {
    value: {
      request: async () => {
        window.acesa++;
        return { release: async () => window.acesa--, addEventListener() {} };
      },
    },
  });
};
const com = async fn => {
  const p = await abrir({ aba: 'dieta' });
  try {
    await p.evaluate(trava);
    await p.clock.install();
    await p.locator('#menu details.preparo > summary').first().click();
    await p.locator('#menu .abre-cozinha').first().click();
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const texto = (p, c) => p.locator(`.cozinha [data-c="${c}"]`).textContent();
const clicar = (p, c) => p.locator(`.cozinha [data-c="${c}"]`).click();
// abre uma receita com um passo de tempo marcado, direto pelo módulo
const comTempo = p =>
  p.evaluate(() => {
    document.querySelector('.cozinha').close();
    const passo = texto => ({ texto, svg: '' });
    Cozinha.abrir('Teste', [passo('Cozinhe por 10 minutos'), passo('Fatie o pão')], 'ovo');
  });

rodar({
  'um passo por vez, até concluir': () =>
    com(async p => {
      const n = await p.locator('#menu ol.passos > li').count();
      for (let i = 1; i <= n; i++) {
        A.equal(await texto(p, 'num'), `Passo ${i} de ${n}`);
        A.equal(await p.locator('.cozinha svg.passo').count(), 1);
        await clicar(p, 'seguir');
      }
      A.equal(await p.locator('.cozinha[open]').count(), 0);
    }),
  'tela acesa enquanto está aberto': () =>
    com(async p => {
      await p.waitForFunction(() => window.acesa === 1);
      await clicar(p, 'fechar');
      await p.waitForFunction(() => window.acesa === 0);
    }),
  'recusada ao abrir, um toque pede de novo, sem frase na tela': () =>
    com(async p => {
      await p.waitForFunction(() => window.acesa === 1);
      await clicar(p, 'fechar');
      // o aviso de "fechou" chega depois: reabrir antes disso deixaria a trava antiga de pé
      await p.waitForFunction(() => window.acesa === 0);
      await p.evaluate(() => {
        const pedir = navigator.wakeLock.request;
        navigator.wakeLock.request = async () => {
          navigator.wakeLock.request = pedir;
          throw new Error('recusada');
        };
      });
      await comTempo(p);
      A.doesNotMatch(await p.locator('.cozinha').textContent(), /apagar a tela/);
      A.equal(await p.evaluate(() => window.acesa), 0);
      await clicar(p, 'seguir');
      await p.waitForFunction(() => window.acesa === 1);
    }),
  'o contador segue em outro passo e avisa no fim': () =>
    com(async p => {
      await comTempo(p);
      A.equal(await texto(p, 'tempo'), '10:00');
      await clicar(p, 'mais');
      await clicar(p, 'iniciar');
      await p.clock.runFor(60_000);
      A.equal(await texto(p, 'tempo'), '10:00');
      await clicar(p, 'seguir');
      A.equal(await p.locator('.cozinha [data-c="contador"]').isVisible(), false);
      A.match(await texto(p, 'outros'), /Passo 1: /);
      await p.clock.runFor(600_000);
      A.match(await texto(p, 'aviso'), /Tempo do passo 1/);
      await clicar(p, 'voltar');
      A.equal(await texto(p, 'tempo'), 'Pronto!');
    }),
  'pausar segura o tempo, e fechado o aviso vem na tela principal': () =>
    com(async p => {
      await comTempo(p);
      await clicar(p, 'iniciar');
      await p.clock.runFor(30_000);
      await clicar(p, 'iniciar');
      await p.clock.runFor(60_000);
      A.equal(await texto(p, 'tempo'), '9:30');
      await clicar(p, 'iniciar');
      await clicar(p, 'fechar');
      await p.clock.runFor(600_000);
      A.match(await p.locator('#toast').textContent(), /Tempo do passo 1: Teste/);
    }),
});
