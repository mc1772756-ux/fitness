// Resposta "Como foi?" e ajuste próprio de cada exercício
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
const dose = (p, id) => p.evaluate(id => doseDe(id, evo(), today()), id);
const hoje = async p => (await p.dados()).docs['treino-2026-12-23'];
const antigo = extra => ({
  'treino-2026-12-21': {
    type: 'treino',
    date: '2026-12-21',
    kind: 'forca',
    min: 30,
    ids: ['ponte', 'joelhos'],
    at: 1,
    ...extra,
  },
});
const marcar = async (p, id) => {
  await p.click(`#play input[value="${id}"]`);
  await p.click('#dorOk');
};
const fazer = async p => {
  await p.click('#mark');
  await p.click('[data-fb="dificil"]');
};

rodar({
  'difícil num exercício: alivia só ele, e dá para desfazer': () =>
    teste({}, async p => {
      await fazer(p);
      const id = await p.getAttribute('#play input', 'value');
      await marcar(p, id);
      A.deepEqual((await hoje(p)).dif, [id]);
      A.match(await p.textContent('#toast'), /mais leve só em/);
      await p.keyboard.press('Escape');
      await p.click('#toast button');
      A.equal((await hoje(p)).fb, undefined);
    }),
  'tudo difícil por fôlego: mais descanso, sem tirar série': () =>
    teste({ docs: antigo({ fb: 'dificil', falta: 'folego' }) }, async p => {
      const limpo = await p.evaluate(() => dose().rest);
      const d = await dose(p, 'ponte');
      A.equal(d.rest, limpo + 30);
      A.ok(d.sets >= 2);
    }),
  'tudo difícil por força: menos séries': () =>
    teste({ docs: antigo({ fb: 'dificil', falta: 'forca' }) }, async p =>
      A.equal((await dose(p, 'ponte')).sets, await p.evaluate(() => dose().sets - 1)),
    ),
  'sinal de alerta não grava falta de condicionamento': () =>
    teste({}, async p => {
      await fazer(p);
      await p.click('#tudo');
      await p.click('#mal');
      A.match(await p.textContent('#play'), /192/);
      A.equal((await hoje(p)).fb, undefined);
    }),
  'dor há 2 dias: o exercício sai ou fica mais fácil': () =>
    teste({ docs: antigo({ fb: 'dor', dor: ['joelhos'] }) }, async p => {
      const ids = await p.evaluate(() => Resposta.exercicios(today()).map(x => x.id));
      A.ok(!ids.includes('joelhos'));
      A.match(await p.textContent('#careT'), /Doeu há pouco/);
    }),
  'sem sobra na última vez: mais 15 s de descanso só nele': () =>
    teste({ docs: antigo({ fb: 'bom', rir: { ponte: 0 } }) }, async p => {
      const base = await p.evaluate(() => dose().rest);
      A.equal((await dose(p, 'ponte')).rest, base + 15);
      A.equal((await dose(p, 'joelhos')).rest, base);
      A.match(await p.textContent('#exList'), /Mais 15 s de descanso/);
    }),
});
