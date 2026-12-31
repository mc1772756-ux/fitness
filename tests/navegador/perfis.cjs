// Perfis no dia a dia: meta e ordem no Início, detalhe no Exercício e respiração no fim.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const DORMIU = { 'sono-2026-12-23': { type: 'sono', date: '2026-12-23', como: 'bem' } };
const sem = p => assert.deepStrictEqual(p.erros, []);
const ordem = p => p.$$eval('#dia4 li', l => l.map(x => x.dataset.linha));
const ir = async (perfil, mais = {}, o = {}) => {
  const p = await abrir({
    aba: 'inicio',
    docs: DORMIU,
    prof: { perfilEntrada: perfil, ...mais },
    ...o,
  });
  /* o "Meu dia" do Início chega fechado */
  await p.evaluate(() => (document.getElementById('diaR').open = true));
  return p;
};
const carga = { type: 'carga', id: 'afundo', date: '2026-12-22', at: 1, kg: 40, reps: 8 };

rodar({
  'os seis perfis mostram a meta, sem erro e sem rolar para o lado em 320 px': async () => {
    for (const id of ['iniciante', 'saude', 'musculo', 'peso', 'forca', 'corredor']) {
      const p = await ir(id, {}, { largura: 320 });
      assert(await p.isVisible('#metaPerfil'), id);
      assert.strictEqual((await ordem(p)).length, 4, id);
      const sobra = await p.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      assert(sobra <= 0, `${id}: ${sobra}`);
      sem(p);
    }
  },
  'sem perfil, o Início fica como antes': async () => {
    const p = await ir('');
    assert(!(await p.isVisible('#metaPerfil')));
    assert.deepStrictEqual(await ordem(p), ['dieta', 'agua', 'exercicio', 'sono']);
    sem(p);
  },
  'músculo: alimentação primeiro e a última carga no Exercício': async () => {
    const p = await ir('musculo', {}, { docs: { ...DORMIU, 'carga-x': carga }, aba: 'exercicio' });
    assert.match(await p.textContent('#perfilEx'), /40 kg × 8/);
    await p.click('nav a[href="#inicio"]');
    assert.strictEqual((await ordem(p))[0], 'dieta');
    sem(p);
  },
  'corrida: o link leva ao plano': async () => {
    const p = await ir('corredor', {}, { aba: 'exercicio' });
    await p.click('#perfilEx [data-plano]');
    assert(await p.isVisible('#objS'));
    sem(p);
  },
  'saúde: o treino completo termina com a respiração': async () => {
    const p = await ir('saude', {}, { aba: 'exercicio' });
    const n = await p.evaluate(
      () => novoGuiado(['cadeira'], today()).steps.filter(s => s.respira).length,
    );
    assert.strictEqual(n, 1);
    sem(p);
  },
  'perder peso com transtorno alimentar: nada de meta de anotar comida': async () => {
    const p = await ir('peso', { doe: ['ta'], ok: ['1'] });
    assert.doesNotMatch(await p.textContent('#metaPerfil'), /refeições|peso/i);
    sem(p);
  },
});
