/* Gasto do dia, do treino e correção da meta pelo peso. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const PROF = {
  nivel: 'ini',
  sexo: 'm',
  idade: '35',
  peso: '80',
  altura: '175',
  obj: 'emagrecer',
  dias: [1, 3, 5],
};
const pesos = () =>
  Object.fromEntries(
    ['11-26', '12-03', '12-10', '12-17', '12-22'].map(d => [
      `med-${d}`,
      { type: 'med', k: 'peso', a: 80, date: `2026-${d}`, at: 1 },
    ]),
  );

const kcalMeta = p => p.evaluate(() => goals().kcal);
const oculto = (p, id) => p.evaluate(i => document.getElementById(i).hidden, id);

async function com(extra, docs, fn) {
  const p = await abrir({ prof: { ...PROF, ...extra }, docs });
  try {
    await p.evaluate(() => (location.hash = 'dieta'));
    await p.waitForTimeout(300);
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
}

rodar({
  'sem dizer o trabalho, a meta é a de antes': () =>
    com({}, {}, async p => {
      A.equal(await kcalMeta(p), 2050);
      A.equal(await oculto(p, 'gastoDica'), false);
    }),
  'trabalho pesado pede mais que sentado': () =>
    com({ trab: 'sentado' }, {}, async p => {
      const sentado = await kcalMeta(p);
      await p.evaluate(() => save('perfil', { ...base(), trab: 'pesado' }));
      A.ok((await kcalMeta(p)) > sentado + 300);
      A.match(await p.textContent('#gastoConta'), /Treinos e caminhadas/);
    }),
  'peso parado: propõe e ajusta com um toque': () =>
    com({}, pesos(), async p => {
      A.equal(await oculto(p, 'ajuste'), false);
      await p.click('#ajusteSim');
      A.equal(await kcalMeta(p), 1950);
      A.equal(await oculto(p, 'ajuste'), true);
    }),
  'quem usa insulina não recebe ajuste': () =>
    com({ doe: ['dm1'], rem: ['insulina'], lib: 'sim' }, pesos(), async p =>
      A.equal(await oculto(p, 'ajuste'), true),
    ),
  'o treino de hoje mostra o gasto estimado': () =>
    com({ dias: [0, 1, 2, 3, 4, 5, 6] }, {}, async p => {
      await p.evaluate(() => (location.hash = 'exercicio'));
      await p.waitForTimeout(300);
      A.match(await p.textContent('#exSub'), /Gasto estimado: perto de \d+ kcal/);
    }),
});
