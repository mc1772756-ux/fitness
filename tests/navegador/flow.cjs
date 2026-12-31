// Modo flow (treino sem tocar), continuar de onde parou e aparelho ocupado.
// Uso: node tests/navegador/flow.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const ACAD = { local: 'academia', nivel: 'int', dias: [1, 3, 5] };
const t =
  (fn, opts = { prof: ACAD }) =>
  async () => {
    const p = await abrir(opts);
    try {
      await fn(p);
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  };
const titulo = p => p.innerText('#play h2');
const existe = async (p, s) => !!(await p.locator(s).count());
/* corre o relógio aos poucos até a condição valer */
async function ate(p, fn, limite = 2400) {
  for (let i = 0; i < limite; i++) {
    if (await fn()) return;
    /* salta o tempo: rodar quadro a quadro um treino inteiro é lento demais */
    await p.clock.fastForward(3000);
  }
  throw new Error('a condição não chegou');
}
const ateSerie = async p => {
  for (let i = 0; i < 40; i++) {
    if (await existe(p, '#serieBox #sKg')) return;
    await p.click('#nx');
  }
  throw new Error('não achei série com peso');
};
const guardado = p => p.evaluate(() => localStorage.getItem('passo-prato-andamento'));

rodar({
  'modo flow leva o treino até o fim sem nenhum toque': t(async p => {
    await p.click('#go');
    await p.click('#flow');
    await ate(p, async () => !(await existe(p, '#nx')));
    const treinos = Object.values((await p.dados()).docs).filter(d => d.type == 'treino');
    A.equal(treinos.length, 1);
    A.ok(Object.keys(treinos[0].series).length >= 3, 'séries não anotadas');
    A.equal(await guardado(p), '');
  }),
  'na série por repetição o contador anda e o Pausar segura': t(async p => {
    await p.click('#go');
    await p.click('#flow');
    await ateSerie(p);
    await p.clock.runFor(5500);
    A.match(await p.innerText('#reps'), /^1 de \d+/);
    await p.clock.runFor(6000);
    const antes = await p.innerText('#reps');
    A.notEqual(antes.split(' ')[0], '1');
    await p.click('#ps');
    await p.clock.runFor(30000);
    A.equal(await p.innerText('#reps'), antes);
  }),
  'sem o modo flow a série espera o toque': t(async p => {
    await p.click('#go');
    await ateSerie(p);
    const nome = await titulo(p);
    await p.clock.runFor(120000);
    A.equal(await titulo(p), nome);
    A.equal(await existe(p, '#reps'), false);
  }),
  'última vez aparece na série seguinte': t(async p => {
    await p.click('#go');
    await ateSerie(p);
    await p.fill('#sKg', '10');
    await p.fill('#sRp', '12');
    await p.click('#nx');
    await p.click('#nx');
    A.match(await p.textContent('#serieBox'), /Última vez: 10 kg, 12 repetições\./);
  }),
  'fechar o app no meio e voltar na mesma série': t(async p => {
    await p.click('#go');
    await ateSerie(p);
    await p.click('#nx');
    await p.click('#nx');
    const antes = await titulo(p);
    const passo = await p.innerText('#play h2 + p');
    await p.reload();
    await p.clock.runFor(1500);
    await p.click('#continuar');
    A.equal(await titulo(p), antes);
    A.equal(await p.innerText('#play h2 + p'), passo);
  }),
  'Sair de propósito não oferece continuar': t(async p => {
    await p.click('#go');
    await p.click('#nx');
    await p.click('#quit');
    A.equal(await guardado(p), '');
  }),
  'aparelho ocupado troca o exercício com um toque': t(async p => {
    await p.click('#go');
    for (let i = 0; i < 40 && !(await existe(p, '#ocupado')); i++) await p.click('#nx');
    const antes = await titulo(p);
    await p.click('#ocupado');
    A.notEqual(await titulo(p), antes);
    A.equal(await existe(p, '#nx'), true);
  }),
});
