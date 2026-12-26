// Aviso falado do próximo exercício no descanso. Uso: node tests/navegador/aviso.cjs
const fs = require('fs');
const A = require('assert');
const { abrir, rodar, espiarVoz } = require('./lib.cjs');

const falas = p => p.evaluate(() => window.FALAS);
const h2 = p => p.textContent('#play h2');
const texto = p => p.textContent('#play .in p');
const esperar = (p, n) => p.waitForFunction(n => window.FALAS.length >= n, n);
const nomeDe = (p, id) =>
  p.evaluate(id => document.querySelector(`#exList .ex[data-ex="${id}"] h3`)?.textContent, id);

function t(fn, antes) {
  return async () => {
    const p = await abrir({});
    try {
      await espiarVoz(p);
      if (antes) await p.evaluate(antes);
      await p.click('#go');
      await fn(p);
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  };
}

// do aquecimento ao primeiro descanso
async function descanso(p) {
  await p.click('#nx');
  await p.click('#nx');
  A.equal(await h2(p), 'Descanse');
}

async function cortaCom(p, acao) {
  await descanso(p);
  await esperar(p, 1);
  await acao();
  await esperar(p, 2);
  const f = await falas(p);
  A.equal(f[1], 'cortou ' + f[0]);
}

function esconder() {
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}

rodar({
  'todo exercício tem gravação': async () => {
    const p = await abrir({});
    try {
      const ids = await p.evaluate(() => Object.keys(EX));
      A.ok(ids.length >= 24);
      const tabela = require('../../gerado/vozes/voz-treino.json');
      A.deepEqual(
        ids.filter(i => !tabela[i]),
        [],
      );
    } finally {
      await p.context().close();
    }
  },
  'fala o próximo exercício no começo do descanso, uma vez': t(async p => {
    A.deepEqual(await falas(p), []);
    await descanso(p);
    await esperar(p, 1);
    const [id] = await falas(p);
    A.ok((await texto(p)).includes('A seguir: ' + (await nomeDe(p, id))));
    await p.waitForTimeout(300);
    A.equal((await falas(p)).length, 1);
  }),
  'sem o arquivo da voz, o aviso usa a voz do celular': async () => {
    const p = await abrir({});
    try {
      await p.route('**/vozes/voz-treino.*', r => r.fulfill({ status: 404, body: '' }));
      await p.evaluate(() => {
        localStorage.setItem('passo-prato-gravadas', '1');
        window.DITO = [];
        speechSynthesis.speak = u => window.DITO.push(u.text);
      });
      await p.click('#go');
      await descanso(p);
      await p.waitForFunction(() => window.DITO.some(t => t.startsWith('A seguir: ')));
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  },
  'pular o descanso corta a fala': t(p => cortaCom(p, () => p.click('#nx'))),
  'pausar corta a fala': t(p => cortaCom(p, () => p.click('#ps'))),
  'sair corta a fala': t(p =>
    cortaCom(p, () =>
      p.click('#quit').then(() =>
        p
          .locator('#quit[data-confirma]')
          .click({ timeout: 500 })
          .catch(() => {}),
      ),
    ),
  ),
  // a música segue com a tela bloqueada, e o aviso segue junto
  'esconder a tela não corta a fala': t(async p => {
    await descanso(p);
    await esperar(p, 1);
    await p.evaluate(esconder);
    await p.waitForTimeout(300);
    A.equal((await falas(p)).length, 1);
  }),
  'desligar: não fala e a escolha fica guardada': t(async p => {
    await p.click('#av');
    await descanso(p);
    await p.waitForTimeout(400);
    A.deepEqual(await falas(p), []);
    A.equal(await p.textContent('#av'), 'Ligar aviso falado');
    A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-aviso')), '0');
    await p.click('#av');
    await esperar(p, 1);
  }),
  'trocar o exercício: o descanso seguinte fala o novo': t(async p => {
    await p.click('#nx');
    const antes = await h2(p);
    await p.click('#tr');
    await p.locator('[data-x]').first().click();
    const novo = await h2(p);
    A.notEqual(novo, antes);
    await p.click('#nx');
    await esperar(p, 1);
    const [id] = await falas(p);
    A.equal((await nomeDe(p, id)) ?? novo, novo);
    A.ok((await texto(p)).includes(novo));
  }),
  'com o treinador por voz ligado, o aviso gravado fica quieto': t(
    async p => {
      await descanso(p);
      await p.waitForTimeout(400);
      A.deepEqual(await falas(p), []);
    },
    () => {
      window.Voz = { ligada: true, passo() {}, parar() {}, fim() {}, pausarContagem() {} };
    },
  ),
});
