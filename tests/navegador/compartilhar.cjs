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
/* um treino de fora, como chega pelo link; 23/12/2026 é quarta */
const CODIGO = '1;Pernas%20da%20Ana;agachamento.3.12,ponte.2.15,prancha.2.30';
const receber = async (p, codigo = CODIGO) => {
  await p.click('#compartilhar');
  await p.click('summary:has-text("Receber")');
  await p.fill('#ctLink', 'https://exemplo/#treino=' + codigo);
  await p.click('#ctAbrir');
};

rodar({
  'compartilhar: o QR do meu treino volta igual ao ser lido de uma foto': t({}, async p => {
    await p.click('#compartilhar');
    await p.click('[data-env="A"]');
    await p.fill('#ctNome', 'Meu <treino>');
    await p.waitForFunction(() => document.querySelector('#ctQr').width > 300);
    const png = await p.$eval('#ctQr', c => c.toDataURL('image/png').split(',')[1]);
    await p.click('#ctVoltar');
    await p.click('summary:has-text("Receber")');
    await p.setInputFiles('#ctFoto', {
      name: 'qr.png',
      mimeType: 'image/png',
      buffer: Buffer.from(png, 'base64'),
    });
    await p.waitForSelector('#ctDias');
    A.equal(await p.innerText('#play h2'), 'Meu treino');
    A.ok((await p.locator('#play .item').count()) >= 4);
  }),
  'compartilhar: colado o link, entra nos dias escolhidos e sai depois': t({}, async p => {
    await receber(p);
    A.equal(await p.innerText('#play h2'), 'Pernas da Ana');
    await p.click('#ctPor');
    A.match(await p.innerText('#ctAviso'), /pelo menos um dia/);
    await p.click('#ctDias label:has-text("qua")');
    await p.click('#ctDias label:has-text("sáb")');
    await p.selectOption('#ctPrazo', '2');
    await p.click('#ctPor');
    const [r] = (await perfil(p)).recebidos;
    A.deepEqual([r.dias, r.ini, r.fim], [[3, 6], '2026-12-23', '2027-01-05']);
    A.match(await p.innerText('#exTitle'), /treino Pernas da Ana/);
    const lista = await nomes(p);
    A.equal(lista.length, 3, lista.join());
    await p.click('#compartilhar');
    await p.click('summary:has-text("Na sua semana")');
    await p.click('[data-tirar]');
    A.deepEqual((await perfil(p)).recebidos, []);
    await p.click('#quit');
    A.doesNotMatch(await p.innerText('#exTitle'), /Ana/);
  }),
  'compartilhar: sem repetir, vale uma semana': t({}, async p => {
    await receber(p);
    await p.click('#ctDias label:has-text("sex")');
    await p.click('#ctRepete');
    A.ok(await p.isHidden('#ctPrazo'));
    await p.click('#ctPor');
    A.equal((await perfil(p)).recebidos[0].fim, '2026-12-29');
  }),
  'compartilhar: o que não combina com a saúde fica de fora': t(
    { prof: { lim: ['joelho'], doe: ['has'] } },
    async p => {
      await receber(p);
      A.equal(await p.locator('#play .item:has-text("Fica de fora")').count(), 2);
      await p.click('#ctDias label:has-text("qua")');
      await p.click('#ctPor');
      A.equal((await nomes(p)).length, 1);
    },
  ),
  'compartilhar: monta um treino sem mexer no próprio plano': t({}, async p => {
    await p.click('#compartilhar');
    await p.click('#ctMontar');
    await p.selectOption('#ctMais', 'ponte', { force: true });
    await p.selectOption('select[data-i="0"][data-c="sets"]', '5');
    await p.click('#ctPronto');
    await p.waitForFunction(() => document.querySelector('#ctQr').width > 300);
    A.match(await p.textContent('#play'), /5 × /);
    A.equal((await perfil(p))?.manual ?? null, null);
  }),
  'compartilhar: link aberto limpa o endereço e mostra o treino': t({}, async p => {
    await p.evaluate(c => (location.hash = 'treino=' + c), CODIGO);
    await p.waitForSelector('#ctDias');
    A.equal(await p.evaluate(() => location.hash), '#exercicio');
    await p.click('#quit');
    await p.click('#compartilhar');
    await p.click('#ctEspera');
    await p.click('#ctNao');
    A.equal(await p.locator('#ctEspera').count(), 0);
  }),
  'compartilhar: quem não respondeu o perfil não recebe ainda': t({ prof: null }, async p => {
    await receber(p);
    A.equal(await p.locator('#ctPor').count(), 0);
    A.equal(await p.locator('#ctPerfil').count(), 1);
  }),
  'catálogo: escolhe um treino pronto e ele entra na semana': t({}, async p => {
    await p.click('#prontos summary');
    A.equal(await p.locator('[data-pronto]').count(), 6);
    for (let i = 0; i < 6; i++) {
      await p.click(`[data-pronto="${i}"]`);
      const total = await p.locator('#play .item').count();
      A.ok(total >= 5, `treino ${i}: ${total}`);
      A.equal(await p.locator('#ctNao').count(), 0);
      await p.click('#quit');
    }
    await p.click('[data-pronto="2"]');
    await p.click('#ctDias label:has-text("qua")');
    await p.click('#ctPor');
    A.match(await p.innerText('#exTitle'), /Pernas e glúteos/);
  }),
  'compartilhar: texto que não é treino avisa': t({}, async p => {
    await receber(p, '9;x;<img src=x>');
    A.match(await p.innerText('#ctAviso'), /não é um treino/);
  }),
});
