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
  'volta depois de 33 dias: metade das séries e plano de 4 semanas': () =>
    teste({ docs: treinos(['2026-11-20']) }, async p => {
      A.match(await p.textContent('#alivio'), /33 dias.*50%.*30%, 20% e 10%.*85%/);
      A.equal(await series(p), 1);
    }),
  'pausa de 16 dias: 2 semanas e 90% do peso': () =>
    teste({ docs: treinos(['2026-12-07']) }, async p => {
      A.match(await p.textContent('#alivio'), /16 dias.*50%.*depois 30% menos.*90%/);
    }),
  'aos 65+ a volta dura 4 semanas': () =>
    teste({ prof: { idade: 70 }, docs: treinos(['2026-12-07']) }, async p =>
      A.match(await p.textContent('#alivio'), /30%, 20% e 10%/),
    ),
  '12 dias parado não é volta': () =>
    teste({ docs: treinos(['2026-12-11']) }, async p =>
      A.equal(await p.isVisible('#alivio'), false),
    ),
  'na 2ª semana de volta o corte é de 30%, e depois acaba': () =>
    teste({ docs: treinos(['2026-11-30', '2026-12-15', '2026-12-22']) }, async p => {
      A.match(await p.textContent('#alivio'), /cerca de 30% menos/);
      A.equal(await p.evaluate(() => Pausa.volta('2026-12-30')), null);
    }),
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
