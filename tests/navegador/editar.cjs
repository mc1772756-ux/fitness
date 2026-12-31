const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const nomes = p => p.$$eval('#exList h3', e => e.map(x => x.textContent));
const perfil = async p => (await p.dados()).prof;

rodar({
  'editar: tira, inclui, muda séries, avisa e salva': t({}, async p => {
    await p.click('#editar');
    await p.click('[data-tira="B:0"]');
    await p.selectOption('[data-inclui="B"]', 'ponte1', { force: true });
    await p.selectOption('select[data-v="B"][data-i="0"][data-c="sets"]', '5');
    A.match(await p.innerText('#edQ'), /Séries por semana/);
    await p.click('#edSalvar');
    A.equal((await perfil(p)).manual.B[0].sets, 5);
    A.ok((await nomes(p)).includes('Ponte com uma perna'), (await nomes(p)).join());
    await p.click('#editar');
    await p.click('#edAuto');
    A.equal((await perfil(p)).manual, null);
  }),
  'editar: exercício contraindicado não é oferecido': t({ prof: { lim: ['joelho'] } }, async p => {
    await p.click('#editar');
    const l = await p.$$eval('[data-inclui="A"] option', e => e.map(x => x.value));
    A.ok(!l.includes('agachamento') && !l.includes('afundo'), l.join());
  }),
  'motivo: tirar da rotina some do treino e volta pelo editor': t({}, async p => {
    const antes = await nomes(p);
    await p.click('#go');
    await p.click('#nx');
    await p.click('#tr');
    await p.click('#mot label:has-text("Não gosto")');
    await p.click('#motFora');
    await p.click('#quit');
    A.ok(!(await nomes(p)).includes(antes[0]), antes[0]);
    await p.click('#editar');
    await p.click('[data-volta]');
    A.deepEqual((await perfil(p)).fora, []);
  }),
  'motivo: dor registra, esconde o mais difícil e deixar para depois guarda': t({}, async p => {
    await p.click('#go');
    await p.click('#nx');
    await p.click('#tr');
    await p.click('#mot label:has-text("Senti dor")');
    A.match(await p.innerText('#motDica'), /192/);
    A.equal(await p.locator('[data-x]:visible:has-text("Mais difícil")').count(), 0);
    A.ok(Object.values((await p.dados()).docs).some(d => d.type == 'dor'));
    await p.click('#motDepois');
    A.equal((await perfil(p)).depois.length, 1);
  }),
});
