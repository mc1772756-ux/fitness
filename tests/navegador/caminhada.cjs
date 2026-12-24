// Caminhada guiada, "Tenho pouco tempo" e resumo de domingo
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

async function teste(opcoes, f) {
  const p = await abrir(opcoes);
  try {
    await f(p);
    A.deepEqual(p.erros ?? [], []);
  } finally {
    await p.context().close();
  }
}
const terca = '2026-12-22T10:00';
const domingo = '2026-12-27T10:00';
const semana = (fb, datas) =>
  Object.fromEntries(
    datas.map(d => [
      `treino-${d}`,
      { type: 'treino', date: d, kind: 'forca', min: 30, ids: ['ponte'], fb, at: 1 },
    ]),
  );

rodar({
  'começar caminhada: tempo, aviso e registro no fim': () =>
    teste({ agora: terca }, async p => {
      A.equal(await p.textContent('#caminhar'), 'Começar caminhada');
      A.equal(await p.textContent('#mark'), 'Registrar caminhada');
      await p.click('#caminhar');
      A.match(await p.textContent('#camFala'), /Comece devagar.*192/);
      const min = +(await p.textContent('#play h2')).match(/\d+/)[0];
      await p.clock.fastForward((min / 2) * 60e3 + 1000);
      A.match(await p.textContent('#camFala'), /Metade/);
      await p.clock.fastForward((min / 2) * 60e3);
      const d = (await p.dados()).docs['treino-2026-12-22'];
      A.equal(d.kind, 'caminhada');
      A.equal(d.min, min);
    }),
  'sair antes não registra': () =>
    teste({ agora: terca }, async p => {
      await p.click('#caminhar');
      await p.clock.fastForward(10 * 60e3);
      await p.click('#quit');
      A.equal((await p.dados()).docs['treino-2026-12-22'], undefined);
    }),
  'tenho pouco tempo abre as opções curtas': () =>
    teste({}, async p => {
      A.equal(await p.isVisible('#rapido'), false);
      await p.click('#pouco');
      A.equal(await p.isVisible('#rapido'), true);
      A.equal(await p.isVisible('[data-viagem="5"]'), true);
    }),
  'resumo de domingo sugere menos dias e aplica': () =>
    teste({ agora: domingo, docs: semana('bom', ['2026-12-21']) }, async p => {
      A.match(await p.textContent('#resumo'), /1 de .* sessões, 30 minutos/);
      await p.click('#rsOk');
      const d = await p.dados();
      A.equal(d.prof.dias.length, 2);
      A.equal(await p.isVisible('#resumo'), false);
    }),
  'resumo não aparece fora de domingo': () =>
    teste({ docs: semana('bom', ['2026-12-21']) }, async p => {
      A.equal(await p.isVisible('#resumo'), false);
    }),
});
