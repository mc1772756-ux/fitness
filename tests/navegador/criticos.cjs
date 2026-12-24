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
  'menor de 18 não vê calorias': t({ aba: 'dieta', prof: { idade: '15' } }, async p => {
    const txt = await p.evaluate(() => document.querySelector('main:not([hidden])').innerText);
    A.ok(!/\d\s*kcal/.test(txt), txt.match(/.{40}\d\s*kcal.{20}/)?.[0]);
  }),
  'gestante: sem queijo branco e ricota, e há opções': t(
    { aba: 'dieta', prof: { sexo: 'f', doe: ['gest'], lib: 'sim', dieta: ['v'] } },
    async p => {
      const r = await p.evaluate(() => [0, 1, 2, 3].map(i => opts(i).map(o => o.f)));
      A.ok(r.every(l => l.length));
      A.ok(!r.flat(2).some(k => k == 'queijo' || k == 'ricota'));
    },
  ),
  'semaglutida: meta própria respeita o piso de proteína': t(
    { prof: { rem: ['glp1'], meta: 'eu', mkcal: '1800', mprot: '20' } },
    async p => A.ok((await p.evaluate(() => goals().p)) >= 80),
  ),
  'carga não sobe após "Difícil" ou pausa longa': t({}, async p => {
    const acoes = await p.evaluate(() => {
      const d = 864e5,
        h = [1, 2].map(i => ({ kg: 20, reps: 12, at: i }));
      return [
        sugerirCarga(h, 12, { agora: 2 + d }).acao,
        sugerirCarga(h, 12, { agora: 2 + 30 * d }).acao,
        sugerirCarga(h, 12, { segurar: true }).acao,
      ];
    });
    A.deepEqual(acoes, ['subir', 'manter', 'manter']);
  }),
  'depois de dor não oferece versão mais difícil': t(
    {
      docs: {
        'treino-2026-12-21': {
          type: 'treino',
          date: '2026-12-21',
          at: 1,
          ids: ['cadeira'],
          fb: 'dor',
          dor: ['cadeira'],
        },
      },
    },
    async p => A.equal(await p.evaluate(() => viz('cadeira', 1, [])), ''),
  ),
  'sair no meio pede segundo toque': t({}, async p => {
    await p.evaluate(() => play(['cadeira'], '2026-12-23'));
    await p.click('#nx'); // aquecimento
    await p.click('#nx'); // série leve, que não conta
    await p.click('#nx'); // descanso
    await p.click('#nx'); // primeira série
    await p.click('#quit');
    A.ok(await p.evaluate(() => document.getElementById('dlg').open));
    await p.click('#quit');
    A.ok(!(await p.evaluate(() => document.getElementById('dlg').open)));
  }),
});
