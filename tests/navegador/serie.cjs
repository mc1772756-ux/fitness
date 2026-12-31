const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const ACAD = { local: 'academia', nivel: 'int', dias: [1, 3, 5] };
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
/* avança o treino guiado até a primeira série valendo de um exercício com peso */
async function ateSerieComPeso(p) {
  await p.click('#go');
  for (let i = 0; i < 40; i++) {
    if (await p.locator('#serieBox #sKg').count()) return;
    await p.click('#nx');
  }
  throw new Error('não achei série com peso');
}

rodar({
  'série com peso salva carga, esforço e preenche a próxima': t({ prof: ACAD }, async p => {
    await ateSerieComPeso(p);
    await p.fill('#sKg', '20');
    await p.fill('#sRp', '10');
    await p.click('#nx');
    /* a pergunta vem no descanso, depois da série */
    await p.click('#sRir label:has-text("2")');
    const docs = (await p.dados()).docs;
    const c = Object.values(docs).find(d => d.type == 'carga');
    A.deepEqual([c.kg, c.reps, c.rir], [20, 10, 2]);
    await p.click('#nx');
    A.equal(await p.inputValue('#sKg'), '20');
  }),
  'iniciante não vê a pergunta de esforço': t({ prof: { ...ACAD, nivel: 'ini' } }, async p => {
    await p.click('#go');
    for (let i = 0; i < 12; i++) {
      A.equal(await p.locator('#sRir').count(), 0);
      await p.click('#nx');
    }
  }),
  'volume da semana soma as séries por músculo': t(
    {
      aba: 'agenda',
      docs: {
        'treino-2026-12-21': {
          type: 'treino',
          date: '2026-12-21',
          kind: 'forca',
          min: 30,
          at: 1,
          ids: ['agachamento'],
          series: { agachamento: 3 },
        },
      },
    },
    async p => {
      const txt = await p.innerText('#volume');
      A.match(txt, /Coxas\s+3/);
      A.match(txt, /Glúteos\s+3/);
    },
  ),
  'calendário usa o mesmo UID em dois downloads': t({ aba: 'agenda' }, async p => {
    const uids = () =>
      p.evaluate(() =>
        calendario()
          .match(/UID:.*/g)
          .join(),
      );
    const antes = await uids();
    await p.clock.fastForward('05:00');
    A.equal(await uids(), antes);
  }),
});
