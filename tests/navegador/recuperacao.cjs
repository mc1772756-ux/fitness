// Mapa da recuperação e o treino de hoje que poupa o músculo que ainda não descansou.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// 23/12/2026 é quarta, dia de força; a véspera teve um treino pesado
const ontem = {
  'treino-2026-12-22': {
    type: 'treino',
    kind: 'forca',
    date: '2026-12-22',
    at: Date.parse('2026-12-22T19:00:00-03:00'),
    min: 30,
    ids: ['agachamento', 'flexao', 'remada', 'panturrilha'],
    fb: 'dificil',
  },
};
const texto = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? '', s);
const doses = p =>
  p.evaluate(() => [...document.querySelectorAll('#exList .dose')].map(x => x.textContent));
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};

rodar({
  'depois de treino pesado, o de hoje tira uma série e dá para voltar': t(
    { docs: ontem },
    async p => {
      A.match(await texto(p, '#recupT'), /ainda se recuperando.*Uma série a menos/i);
      const com = await doses(p);
      await p.click('#recupT button');
      A.match(await texto(p, '#recupT'), /Treino completo hoje/);
      A.notDeepEqual(await doses(p), com);
      await p.click('#recupT button');
      A.deepEqual(await doses(p), com);
    },
  ),
  'sem treino recente, nada muda': t({}, async p => {
    A.equal(await p.isVisible('#recupT'), false);
  }),
  'o mapa mostra o que descansa e troca para a semana': t({ docs: ontem }, async p => {
    A.match(await texto(p, '#mapa'), /Faltam cerca de 2 dias: coxas/);
    A.match(await texto(p, '#mapa'), /estimativa/);
    await p.click('#mapa [data-modo="semana"]');
    A.match(await texto(p, '#mapa'), /Treinados: coxas/);
  }),
});
