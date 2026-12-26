// QA de falhas: toque duplo, memória cheia do aparelho. Uso: node tests/navegador/falhas-dados.cjs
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

rodar({
  'duplo clique no copo conta um copo só': () =>
    com({}, async p => {
      await p.dblclick('#wPlus');
      A.equal(await p.textContent('#waterTxt'), '1 copo de 250 ml, de uma meta de 11.');
    }),
  'dois cliques separados contam dois copos': () =>
    com({}, async p => {
      await p.click('#wPlus');
      await p.click('#wPlus');
      A.equal(await p.textContent('#waterTxt'), '2 copos de 250 ml, de uma meta de 11.');
    }),
  'memória cheia: a tela volta ao que estava salvo': () =>
    com({}, async p => {
      await p.click('#wPlus');
      await p.evaluate(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('cheio', 'QuotaExceededError');
        };
      });
      await p.click('#wPlus');
      A.equal(await p.textContent('#waterTxt'), '1 copo de 250 ml, de uma meta de 11.');
    }),
});
