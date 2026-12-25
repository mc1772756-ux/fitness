// Volta depois de parar, semana leve e treino em dupla
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

async function teste(opcoes, f) {
  const p = await abrir(opcoes);
  try {
    await f(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
}
const treinos = (datas, fb = 'bom') =>
  Object.fromEntries(
    datas.map(d => [
      `treino-${d}`,
      { type: 'treino', date: d, kind: 'forca', min: 30, ids: ['ponte'], fb, at: 1 },
    ]),
  );
/* quarta-feira de cada uma das semanas anteriores a 23/12 */
const semanas = n =>
  Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(2026, 11, 23 - 7 * (i + 1))).toISOString().slice(0, 10),
  );
const series = p => p.evaluate(() => doseDe('ponte', evo(), today()).sets);

rodar({
  'volta depois de 30 dias: aviso e 1 série a menos': () =>
    teste({ docs: treinos(['2026-11-20']) }, async p => {
      A.match(await p.textContent('#alivio'), /33 dias.*3 treinos.*80%/);
      const leve = await series(p);
      const normal = await p.evaluate(() => {
        const alivia = Pausa.alivia;
        Pausa.alivia = () => false;
        const n = doseDe('ponte', evo(), today()).sets;
        Pausa.alivia = alivia;
        return n;
      });
      A.equal(leve, normal - 1);
    }),
  'depois de 3 treinos de volta o aviso some': () =>
    teste({ docs: treinos(['2026-11-01', '2026-12-14', '2026-12-16', '2026-12-18']) }, async p =>
      A.equal(await p.isVisible('#alivio'), false),
    ),
  'quem nunca treinou não vê aviso': () =>
    teste({}, async p => A.equal(await p.isVisible('#alivio'), false)),
  '6 semanas seguidas: semana leve, e dá para recusar': () =>
    teste({ docs: treinos(semanas(6)) }, async p => {
      A.match(await p.textContent('#alivio'), /Semana leve.*6 semanas/);
      await p.click('#lvNao');
      A.equal(await p.isVisible('#alivio'), false);
    }),
  '5 semanas seguidas ainda não': () =>
    teste({ docs: treinos(semanas(5)) }, async p => A.equal(await p.isVisible('#alivio'), false)),
  'em dupla: revezam e só as suas séries são registradas': () =>
    teste({}, async p => {
      await p.click('#dupla');
      await p.fill('#duplaNome', 'Ana');
      await p.click('#duplaIr');
      const vistos = [];
      for (let i = 0; i < 200 && (await p.isVisible('#play #nx')); i++) {
        vistos.push(await p.textContent('#play .in'));
        await p.click('#play #nx');
      }
      const dela = vistos.filter(t => /Vez de Ana\. Série/.test(t));
      const minhas = vistos.filter(t => /Sua vez\. Série/.test(t));
      A.ok(minhas.length && minhas.length == dela.length);
      A.ok(vistos.some(t => t.includes('Troquem')));
      /* o diário (repetições que sobraram) só aparece na sua vez */
      A.ok(dela.every(t => !t.includes('ainda dava para fazer')));
      await p.click('[data-fb="bom"]');
      A.equal((await p.dados()).docs['treino-2026-12-23'].kind, 'forca');
    }),
});
