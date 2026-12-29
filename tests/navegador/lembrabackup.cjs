/* Lembrete mensal de backup na tela Início. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const PROF = { sexo: 'm', idade: '35', peso: '80', altura: '175', obj: 'saude', dias: [1, 3] };
const VELHO = { 'agua-2026-11-01': { type: 'agua', date: '2026-11-01', n: 3 } };

const visivel = p => p.evaluate(() => !document.getElementById('bkLembra').hidden);

async function com(docs, fn) {
  const p = await abrir({ prof: PROF, docs, aba: 'inicio' });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
}

rodar({
  'sem registros não aparece': () => com({}, async p => A.equal(await visivel(p), false)),
  'registro recente não aparece': () =>
    com({ a: { type: 'agua', date: '2026-12-20', n: 1 } }, async p =>
      A.equal(await visivel(p), false),
    ),
  'um toque salva o arquivo e o aviso some': () =>
    com(VELHO, async p => {
      A.equal(await visivel(p), true);
      const [baixado] = await Promise.all([p.waitForEvent('download'), p.click('#bkAgora')]);
      A.match(baixado.suggestedFilename(), /^passo-e-prato-backup-.*\.json$/);
      await p.waitForTimeout(300);
      A.equal(await visivel(p), false);
    }),
  '"Depois" adia por um mês, mesmo recarregando': () =>
    com(VELHO, async p => {
      await p.click('#bkDepois');
      A.equal(await visivel(p), false);
      await p.reload();
      await p.waitForTimeout(500);
      A.equal(await visivel(p), false);
    }),
});
