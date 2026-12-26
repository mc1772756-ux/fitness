// Limites de saúde: o aviso mais urgente aparece e as regras valem. node tests/navegador/saude-limites.cjs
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
const saude = (doe, mais) => ({ prof: { doe, lib: 'sim', ok: ['1'], ...mais } });

/* abre a conferência antes do treino, preenche e devolve o aviso */
const conferir = (p, valores, malEstar) =>
  p.evaluate(
    ([v, mal]) => {
      precheck([], today(), false, () => {});
      for (const [id, x] of Object.entries(v)) document.getElementById(id).value = x;
      document.getElementById('pcX').checked = mal;
      document.getElementById('pc').requestSubmit();
      return document.getElementById('pcM').textContent;
    },
    [valores, !!malEstar],
  );

rodar({
  'açúcar baixo não fica escondido atrás da pressão alta': t(saude(['dm1', 'has']), async p => {
    const m = await conferir(p, { pcS: '185', pcD: '110', pcG: '55' });
    A.match(m, /Glicemia baixa \(55/);
    A.match(m, /15 g de açúcar/);
  }),
  'mal-estar com açúcar baixo recebe a orientação do açúcar': t(saude(['dm1']), async p => {
    const m = await conferir(p, { pcG: '55' }, true);
    A.match(m, /15 g de açúcar/);
    A.match(m, /dor no peito, ligue 192/);
  }),
  'mal-estar sem medida pede para medir': t(saude(['dm1']), async p => {
    A.match(await conferir(p, {}, true), /Meça a glicemia/);
  }),
  'pressão alta continua barrando': t(saude(['has']), async p => {
    A.match(await conferir(p, { pcS: '165', pcD: '95' }), /acima de 160 por 100/);
  }),
  'pressão alta fica entre 10 e 15 repetições': t(
    saude(['has'], { manual: { A: [{ id: 'ponte', sets: 3, reps: 20, sec: 20 }], B: [] } }),
    async p => {
      const reps = await p.evaluate(() => doseDe('ponte', { ponte: { st: 4 } }).reps);
      A.equal(reps, 15);
      const poucas = await p.evaluate(() => {
        prof.manual.A[0].reps = 5;
        return doseManual('ponte').reps;
      });
      A.equal(poucas, 10);
    },
  ),
  'em dupla, série curta não encurta o descanso do plano': t({}, async p => {
    const passos = await p.evaluate(() => Dupla.serie('prancha', 1, 20, 90));
    /* troca + série da outra pessoa + descanso */
    A.ok(passos[1].sec + passos[2].sec + passos[3].sec >= 90);
  }),
  'plano de corrida já começado espera a liberação quando surge pressão alta': t(
    {
      ...saude(['has']),
      docs: { objetivo: { type: 'objetivo', ativo: 'corrida', planos: { corrida: { passo: 3 } } } },
    },
    async p => {
      await p.evaluate(() => document.querySelector('#objS summary').click());
      A.equal(await p.locator('#objS [data-a="comecar"]').count(), 0);
      await p.click('#objS button:has-text("Continuar o plano")');
      A.match(await p.textContent('#objS [role=alert]'), /Marque a liberação/);
      await p.check('#objS [name=lib]');
      await p.click('#objS button:has-text("Continuar o plano")');
      A.equal(await p.locator('#objS [data-a="comecar"]').count(), 1);
      const e = (await p.dados()).docs.objetivo.planos.corrida;
      A.deepEqual([e.passo, e.liberado], [3, ['has']]);
    },
  ),
  'teste do mês com pressão alta manda parar ao começar a cansar': t(saude(['has']), async p => {
    const m = await p.evaluate(() => (abrirTeste(), document.getElementById('tsF').textContent));
    A.match(m, /pare quando começar a cansar/);
  }),
  'teste do mês dos outros continua igual': t({}, async p => {
    const m = await p.evaluate(() => (abrirTeste(), document.getElementById('tsF').textContent));
    A.match(m, /pare quando ficar difícil manter a forma/);
  }),
  'segurar em mesa sai para pressão alta': t(saude(['has']), async p => {
    A.equal(await p.evaluate(() => podeEx('mesa')), false);
  }),
  'segurar em mesa continua para os outros': t({}, async p => {
    A.equal(await p.evaluate(() => podeEx('mesa')), true);
  }),
  'com doença do coração, não manda beber mais água': t(
    saude(['cardio'], { rem: ['glp1'], gi: ['preso', 'solto'] }),
    async p => {
      const F = await p.evaluate(() => pf().care.F.join(' '));
      A.doesNotMatch(F, /aumente água|reponha líquidos/);
      A.match(F, /pergunte ao médico/);
    },
  ),
});
