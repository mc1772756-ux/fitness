// Telas curtas: "?" de explicações, Dieta, garrafa, lista recolhida, sono do dia, grupos e Perfil.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const t = (opcoes, fn) => async () => {
  const p = await abrir({ novasTelas: true, ...opcoes });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const vis = (p, s) => p.isVisible(s);
const abertaDuvida = p => p.$eval('#duvida', d => d.open);
const segurar = async (p, sel) => {
  await p.locator(sel).scrollIntoViewIfNeeded();
  const r = await p.locator(sel).boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down();
  await p.clock.runFor(600);
  await p.mouse.up();
};

rodar({
  '"?" abre com um toque e ao segurar': t({ aba: 'dieta' }, async p => {
    const q = '#dieta h1 .duvida';
    A.equal(await vis(p, '#dieta .hero .txt > p'), false);
    await p.click(q);
    A.equal(await abertaDuvida(p), true);
    A.match(await p.textContent('#duvida'), /calorias e proteínas[\s\S]*Metade de verduras/);
    await p.click('#duvida button.ghost');
    A.equal(await abertaDuvida(p), false);
    await segurar(p, q);
    A.equal(await abertaDuvida(p), true);
  }),

  '"?" abre pelo teclado': t({ aba: 'dieta' }, async p => {
    await p.focus('#dieta h1 .duvida');
    await p.keyboard.press('Enter');
    A.equal(await abertaDuvida(p), true);
  }),

  'Dieta: só Tirar foto à vista; o resto em Outras formas': t({ aba: 'dieta' }, async p => {
    A.equal(await vis(p, '#dieta label.btn'), true);
    A.equal(await vis(p, '#pick'), false);
    await p.click('#outrosModos > summary');
    for (const s of ['#pick', '#noPhoto', '#abreFala', '#abreTabela', '#abreLeitor'])
      A.equal(await vis(p, s), true, s);
  }),

  'garrafa: salva o tamanho, soma e desfaz': t({ aba: 'dieta' }, async p => {
    A.equal(await vis(p, '#wGarrafa'), false);
    await p.click('#minhaGarrafa > summary');
    await p.fill('#garrafaMl', '600');
    await p.click('#garrafaOk');
    await p.click('#wGarrafa');
    await p.clock.runFor(500);
    await p.click('#wPlus');
    A.match(await p.textContent('#waterTxt'), /^3,4 de 11 copos$/);
    await p.click('#wMinus');
    A.match(await p.textContent('#waterTxt'), /^2,4 de/);
    await p.reload();
    await p.waitForTimeout(300);
    A.match(await p.textContent('#waterTxt'), /^2,4 de/);
  }),

  'garrafa vem primeiro no horário de trabalho': t(
    {
      aba: 'dieta',
      prof: { compromissos: [{ n: 'Trabalho', de: '08:00', ate: '18:00', dias: [1, 2, 3, 4, 5] }] },
    },
    async p => {
      await p.click('#minhaGarrafa > summary');
      await p.fill('#garrafaMl', '500');
      await p.click('#garrafaOk');
      A.equal(await p.getAttribute('#wGarrafa', 'class'), 'btn');
    },
  ),

  'Exercício: a lista abre em "Ver os N exercícios"': t({}, async p => {
    A.match(await p.textContent('#verLista > summary'), /^Ver os \d+ exercícios$/);
    A.equal(await vis(p, '#exList'), false);
    await p.click('#verLista > summary');
    A.equal(await vis(p, '#exList details[data-ex] >> nth=0'), true);
  }),

  'sono: pergunta só no primeiro uso do dia e depois vale normal': t(
    { aba: 'inicio' },
    async p => {
      A.equal(await vis(p, '#inB [data-dormi="bem"]'), true);
      await p.reload();
      await p.waitForTimeout(400);
      A.equal(await vis(p, '#inB [data-dormi="bem"]'), false);
      A.match(await p.textContent('[data-linha="sono"]'), /Sem resposta/);
      A.equal((await p.dados()).docs['sono-2026-12-23'], undefined, 'nada é inventado');
    },
  ),

  'Sono em quatro grupos e médico recolhido': t({ aba: 'dormir' }, async p => {
    A.deepEqual(await p.$$eval('#dormir details.grupo > summary', l => l.map(e => e.textContent)), [
      'Meu sono',
      'Meu horário',
      'Sons e música',
      'Ajuda',
    ]);
    A.equal(await vis(p, '#snMedico'), false);
    await p.click('#gAjuda > summary');
    A.match(await p.textContent('#snMedico summary'), /⚕/);
    A.equal(await vis(p, '#snMedico li >> nth=0'), false);
    await p.click('#snMedico > summary');
    A.equal(await vis(p, '#snMedico li >> nth=0'), true);
  }),

  'Perfil fechado, com resumos, e medidas em um item': t({ aba: 'perfil' }, async p => {
    const abertas = await p.$$eval('#f > details', l => l.filter(d => d.open).length);
    A.equal(abertas, 0);
    const resumos = await p.$$eval('#f > details > summary', l => l.map(e => e.dataset.resumo));
    A.equal(resumos[0], 'ganhar músculo');
    A.equal(resumos[1], '35 anos, 80 kg');
    await p.click('#f > details:nth-of-type(2) > summary');
    A.equal(await vis(p, '#cintura'), false);
    await p.click('#medidasOp > summary');
    A.equal(await vis(p, '#cintura'), true);
    await p.fill('#cintura', '90');
    await p.click('#f button[type=submit]');
    await p.clock.runFor(500);
    A.equal((await p.dados()).prof.cintura, '90');
  }),

  'erro no Perfil abre o bloco do campo': t({ aba: 'perfil' }, async p => {
    await p.evaluate(() => (document.getElementById('cintura').value = '9999'));
    await p.click('#f button[type=submit]');
    A.equal(await vis(p, '#cintura'), true);
  }),
});
