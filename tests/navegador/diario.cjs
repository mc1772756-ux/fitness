const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const carga = (date, kg, reps) => ({
  type: 'carga',
  id: 'remada',
  date,
  at: Date.parse(date + 'T18:00'),
  kg,
  reps,
});
const DOCS = {
  'carga-remada-2026-12-14': carga('2026-12-14', 12, 8),
  'carga-remada-2026-12-21': carga('2026-12-21', 10, 12),
};
const t = (opts, fn) => async () => {
  const p = await abrir({ aba: 'agenda', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};

rodar({
  'diário mostra recorde e última carga, apaga e desfaz': t({ docs: DOCS }, async p => {
    const txt = await p.innerText('#diario');
    A.match(txt, /Recorde: 12 kg × 8/);
    A.match(txt, /Última: 10 kg × 12/);
    await p.click('#diario summary');
    await p.click('[data-apaga="carga-remada-2026-12-14"]');
    A.match(await p.innerText('#diario'), /Recorde: 10 kg/);
    await p.click('#toast button');
    A.match(await p.innerText('#diario'), /Recorde: 12 kg/);
  }),
  'teste salva, desenha o gráfico e só volta em 28 dias': t({}, async p => {
    await p.click('#tsIr');
    await p.fill('#ts-flex', '12');
    await p.fill('#ts-prancha', '40');
    await p.click('#tsF .btn');
    A.match(await p.innerText('#teste'), /23\/12\/2026/);
    A.equal((await p.dados()).docs['teste-2026-12-23'].v.flex.n, 12);
    await p.clock.fastForward('48:00:00');
    await p.evaluate(() => render());
    A.match(await p.innerText('#teste'), /a partir de 20\/01\/2027/);
  }),
  'valor inválido não salva': t({}, async p => {
    await p.click('#tsIr');
    await p.fill('#ts-flex', '-3');
    await p.click('#tsF .btn');
    A.match(await p.innerText('#tsM'), /Confira/);
  }),
  'gravidez não tem teste': t({ prof: { sexo: 'f', doe: ['gest'], lib: 'sim' } }, async p => {
    A.equal(await p.locator('#tsIr').count(), 0);
  }),
  'pressão alta: passa pela checagem e não tem prancha': t(
    { prof: { doe: ['has'], lib: 'sim' } },
    async p => {
      await p.click('#tsIr');
      await p.fill('#pcS', '130');
      await p.fill('#pcD', '80');
      await p.click('#pc .btn');
      A.equal(await p.locator('#ts-flex').count(), 1);
      A.equal(await p.locator('#ts-prancha').count(), 0);
    },
  ),
});
