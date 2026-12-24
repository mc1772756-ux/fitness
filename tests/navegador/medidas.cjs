/* Pressão e glicemia só aparecem para quem o perfil indica ou já tem registro. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const BASE = { sexo: 'm', idade: '35', peso: '80', altura: '175', obj: 'saude', dias: [1, 3] };

async function opcoes(extra, docs = {}) {
  const p = await abrir({ aba: 'perfil', prof: { ...BASE, ...extra }, docs });
  const v = await p.$$eval('#mk option', l => l.map(o => o.value).join());
  await p.context().close();
  return v;
}

rodar({
  'sem doença nem remédio: só peso e cintura': async () => {
    A.equal(await opcoes({}), 'peso,cintura');
  },
  'pressão alta: pressão sem glicemia': async () => {
    A.equal(await opcoes({ doe: ['has'] }), 'peso,pa,cintura');
  },
  'coração, rim, gravidez e remédio de pressão mostram pressão': async () => {
    for (const extra of [
      { doe: ['cardio'] },
      { doe: ['renal'] },
      { sexo: 'f', doe: ['gest'] },
      { rem: ['antih'] },
    ]) {
      A.equal(await opcoes(extra), 'peso,pa,cintura', JSON.stringify(extra));
    }
  },
  'pré-diabetes ou insulina mostra glicemia': async () => {
    A.equal(await opcoes({ doe: ['predm'] }), 'peso,gli,cintura');
    A.equal(await opcoes({ rem: ['insulina'] }), 'peso,gli,cintura');
  },
  'diabetes mostra as duas': async () => {
    A.equal(await opcoes({ doe: ['dm2'] }), 'peso,pa,gli,cintura');
  },
  'quem já tem registro continua vendo': async () => {
    const docs = { 'med-1-pa': { type: 'med', date: '2026-12-20', at: 1, k: 'pa', a: 120, b: 80 } };
    A.equal(await opcoes({}, docs), 'peso,pa,cintura');
  },
});
