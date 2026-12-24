// Falhas apontadas pela equipe de críticos (médico, nutricionista, treinador, designer e leigo).
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const veta = (p, x) => p.evaluate(x => [...vetados(x)], x);

rodar({
  'não como: carne de frango e batata-doce': t({ aba: 'dieta' }, async p => {
    const frango = await veta(p, ['carne de frango']);
    A.ok(frango.includes('frango'));
    A.ok(!frango.includes('carne'));
    A.ok((await veta(p, ['batata-doce'])).includes('doce'));
  }),
  'não como: "amendoim e castanha" veta os dois': t(
    { aba: 'dieta', prof: { evitar: 'amendoim e castanha' } },
    async p => {
      const nomes = await p.evaluate(() =>
        [0, 1, 2, 3].flatMap(i => opts(i).map(o => o.x[0].toLowerCase())),
      );
      A.ok(nomes.length);
      A.ok(!nomes.some(n => /amendoim|castanha/.test(n)), nomes.join(';'));
    },
  ),
  'idoso não recebe "mais difícil"': t({ prof: { idade: '75', nivel: 'ini' } }, async p => {
    A.equal(await p.evaluate(() => viz('cadeira', 1, [])), '');
  }),
  'liberação médica antiga não vale para condição nova': t(
    { aba: 'perfil', prof: { doe: ['has'], lib: 'sim', ok: ['1'] } },
    async p => {
      const marcada = await p.evaluate(() => {
        const c = document.querySelector('#f [name="doe"][value="renal"]');
        c.checked = true;
        c.dispatchEvent(new Event('change', { bubbles: true }));
        return !!document.querySelector('#f [name="lib"]:checked');
      });
      A.equal(marcada, false);
    },
  ),
  'treino de 15 min é gravado como curto': t({}, async p => {
    const curto = await p.evaluate(() => {
      play(['cadeira'], '2026-12-23', true);
      for (let i = 0; i < 30 && document.querySelector('#play [id="quit"]'); i++) {
        const b = document.querySelector('#play .in .btn');
        if (!b || document.querySelector('#play [data-fb]')) break;
        b.click();
      }
      return docs['treino-2026-12-23']?.curto;
    });
    A.equal(curto, 1);
  }),
  'pressão: sem aparelho, o segundo toque libera': t({ prof: { doe: ['has'] } }, async p => {
    const foi = await p.evaluate(() => {
      let ok = false;
      precheck(['cadeira'], '2026-12-23', null, () => (ok = true));
      const b = document.querySelector('#pc .btn');
      b.click();
      b.click();
      return ok;
    });
    A.ok(foi);
  }),
  'perfil recusa orçamento negativo e sono 999': t({ aba: 'perfil' }, async p => {
    for (const [nome, v] of [
      ['orc', '-50'],
      ['sono', '999'],
    ]) {
      const erro = await p.evaluate(
        ([nome, v]) => {
          const f = document.getElementById('f');
          f.elements.orc.value = '';
          f.elements.sono.value = '';
          f.elements[nome].value = v;
          f.requestSubmit();
          return document.getElementById('fErr').hidden
            ? ''
            : document.getElementById('fErr').textContent;
        },
        [nome, v],
      );
      A.match(erro, nome == 'orc' ? /orçamento/ : /sono/);
    }
  }),
});
