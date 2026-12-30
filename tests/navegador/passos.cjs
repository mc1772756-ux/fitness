// Perfil em passos: lista para quem já preencheu, um passo por vez para quem é novo.
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const t = (opcoes, fn) => async () => {
  const p = await abrir({ aba: 'perfil', novasTelas: true, ...opcoes });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const vis = (p, s) => p.isVisible(s);
const abertos = p => p.$$eval('#f .passo:not([hidden])', l => l.map(s => s.dataset.passo));
const salvar = async p => {
  await p.click('#f button[type=submit]');
  await p.clock.runFor(500);
};

rodar({
  'quem já preencheu vê a lista com resumos': t({}, async p => {
    A.deepEqual(await abertos(p), []);
    A.equal(await p.$$eval('#passoLista button', l => l.length), 11);
    const texto = await p.innerText('#passoLista');
    A.match(texto, /Ganhar músculo/);
    A.match(texto, /35 anos, 80 kg, 175 cm/);
    A.equal(await vis(p, '#f button[type=submit]'), false);
  }),

  'abre um passo, muda, salva e volta à lista': t({}, async p => {
    await p.click('#passoLista [data-ir="1"]');
    A.deepEqual(await abertos(p), ['corpo']);
    A.equal(await vis(p, '#cintura'), false);
    await p.click('#medidasOp > summary');
    await p.fill('#cintura', '90');
    await salvar(p);
    A.equal((await p.dados()).prof.cintura, '90');
    await p.ir('perfil');
    A.equal(await vis(p, '#passoLista'), true);
  }),

  'pessoa nova responde só o essencial e salva': t({ prof: null }, async p => {
    A.deepEqual(await abertos(p), ['voce']);
    A.equal(await vis(p, '#passoVoltar'), false);
    A.equal(await vis(p, '#f button[type=submit]'), false);
    await p.fill('#f [name=nome]', 'Ana');
    await p.click('label:has(> #obj-musculo)');
    await p.click('label:has(> #sexo-f)');
    await p.click('#passoSeguir');
    A.match(await p.innerText('.passo:not([hidden]) .porque'), /^Ana, você quer ganhar músculo/);
    await p.fill('#idade', '30');
    await p.fill('#peso', '70');
    await p.fill('#altura', '165');
    await p.press('#altura', 'Enter');
    A.deepEqual(await abertos(p), ['saude']);
    await p.click('#passoSeguir');
    await p.click('#passoSeguir');
    await p.click('label:has(> #temAlergia-nao)');
    await p.click('#passoSeguir');
    A.deepEqual(await abertos(p), ['horarios']);
    A.equal(await p.innerText('#passoN'), 'Passo 6 de 6');
    A.equal(await vis(p, '#passoSeguir'), false);
    for (const d of [1, 3, 5])
      if (!(await p.isChecked(`#dias-${d}`))) await p.click(`label:has(> #dias-${d})`);
    await p.fill('#hora', '18:00');
    await salvar(p);
    A.equal((await p.dados()).prof.idade, '30');
  }),

  'nome com sinais de HTML aparece como texto': t({ prof: { nome: '<b>x</b>' } }, async p => {
    await p.click('#passoLista [data-ir="1"]');
    A.equal(await p.$$eval('.porque b', l => l.length), 0);
  }),

  'a pergunta repetida sobre o dia saiu': t({}, async p => {
    A.equal(await p.$$eval('#f [name=rotina]', l => l.length), 0);
  }),

  'erro ao salvar leva ao passo do campo': t({}, async p => {
    await p.click('#passoLista [data-ir="0"]');
    await p.evaluate(() => (document.getElementById('idade').value = '5'));
    await salvar(p);
    A.deepEqual(await abertos(p), ['corpo']);
    A.equal(await vis(p, '#fErr'), true);
  }),

  'sem a resposta de saúde, começa na saúde': t({ prof: { pendente: '1' } }, async p => {
    A.deepEqual(await abertos(p), ['saude']);
  }),

  'toda pergunta está em um passo': t({}, async p => {
    const fora = await p.$$eval('#f input, #f select', l =>
      l.filter(i => !i.closest('.passo') && i.name != 'ok').map(i => i.name),
    );
    A.deepEqual(fora, []);
    A.equal(await p.$$eval('#f .passo[data-passo=metas] [name=idade]', l => l.length), 0);
  }),
});
