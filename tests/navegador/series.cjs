// Preparo antes da série, troca de lado e voz do primeiro, da última série e do fim.
// Uso: node tests/navegador/series.cjs
const A = require('assert');
const { abrir, rodar } = require('./lib.cjs');

// registra as falas gravadas, pelo nome do trecho
function espiar() {
  window.FALAS = [];
  const proto = AudioBufferSourceNode.prototype;
  const { start } = proto;
  proto.start = function (...a) {
    for (const tabela of [window.Aviso?.TRECHOS, window.AVISOS_NOMES]) {
      const achado = Object.entries(tabela ?? {}).find(([, v]) => v[0] === a[1] && v[1] === a[2]);
      if (achado) window.FALAS.push(achado[0]);
    }
    return start.apply(this, a);
  };
}
const falas = p => p.evaluate(() => window.FALAS);
const esperar = (p, n) => p.waitForFunction(n => window.FALAS.length >= n, n);
const h2 = p => p.textContent('#play h2');

function t(fn) {
  return async () => {
    const p = await abrir({});
    try {
      await p.evaluate(espiar);
      await p.click('#go');
      await fn(p);
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  };
}

rodar({
  'a série leve anuncia o primeiro exercício': t(async p => {
    await p.click('#nx');
    await esperar(p, 2);
    const f = await falas(p);
    A.equal(f[0], '_primeiro');
    A.ok(await p.evaluate(id => !!EX[id], f[1]));
  }),
  'a última série é avisada no descanso antes dela': t(async p => {
    for (let k = 0; k < 40; k++) {
      await p.click('#nx');
      const texto = await p.textContent('#play .in p');
      const m = /série (\d+) de (\d+)/.exec(texto);
      if ((await h2(p)) === 'Descanse' && m && m[1] === m[2]) break;
    }
    await p.waitForFunction(() => window.FALAS.includes('_ultima'));
  }),
  'preparo na tela, e um toque começa já': t(async p => {
    await p.click('#nx');
    A.match(await p.textContent('#pre'), /Prepare-se: \d/);
    await p.click('#pre');
    await p.clock.runFor(2500);
    A.ok(await p.isHidden('#pre'));
  }),
  'no fim, a voz diz treino concluído': t(async p => {
    for (let k = 0; k < 60 && (await p.$('#nx')); k++) await p.click('#nx');
    await p.clock.runFor(1500);
    await p.waitForFunction(() => window.FALAS.includes('_concluido'));
  }),
});
