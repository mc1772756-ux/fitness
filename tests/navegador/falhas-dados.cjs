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
  'dados estragados: o app abre, salva, e o texto original continua no aparelho': () =>
    com({}, async p => {
      const ruim = '{"prof":{"peso":"80"},"docs":{"med-1":';
      await p.evaluate(t => localStorage.setItem('passo-prato-v1', t), ruim);
      await p.reload();
      await p.waitForFunction(() => loaded);
      await p.evaluate(() => save('agua-teste', { type: 'agua', date: today(), n: 1 }));
      await p.reload();
      await p.waitForFunction(() => loaded);
      const r = await p.evaluate(() => ({
        copias: Object.keys(localStorage)
          .filter(k => k.startsWith('passo-estragado-'))
          .map(k => localStorage[k]),
        salvo: !!docs['agua-teste'],
      }));
      A.deepEqual(r, { copias: [ruim], salvo: true });
    }),
});
