// Foto do prato: valores da TACO e gramas pelo costume. Uso: node tests/navegador/foto-prato.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const FOTO = __dirname + '/foto.png';
const RESPOSTA = {
  comida: true,
  dica: 'Boa!',
  itens: [
    { nome: 'Arroz branco', gramas: 120, kcal: 999, proteina: 99 },
    { nome: 'Purê de batata', gramas: 100, kcal: 110, proteina: 2 },
  ],
};
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    p.enviados = [];
    await p.route('**/api/prato', r => {
      p.enviados.push(r.request().postData());
      return r.fulfill({ json: RESPOSTA });
    });
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const ler = async p => {
  await p.setInputFiles('#gal', FOTO);
  await p.click('#scanGo');
  await p.waitForSelector('#scanSave');
};
const corrigir = async (p, gramas) => {
  await p.fill('[data-g="0"]', String(gramas));
  await p.dispatchEvent('[data-g="0"]', 'change');
  await p.waitForTimeout(250);
};

rodar({
  'arroz usa a TACO e o que não está nela fica com a IA': () =>
    com({}, async p => {
      await ler(p);
      const t = await p.innerText('#scan');
      A.match(t, /Arroz branco\s+120 g, 154 kcal, 3 g/);
      A.match(t, /Purê de batata\s+100 g, 110 kcal, 2 g/);
      A.doesNotMatch(t, /Pelo seu costume/);
    }),
  'depois de 3 correções sugere os gramas da pessoa, sem enviar nada': () =>
    com({}, async p => {
      for (let i = 0; i < 3; i++) {
        await ler(p);
        await corrigir(p, 180);
        await p.click('#scanSave');
        await p.waitForTimeout(100);
      }
      await p.reload();
      await ler(p);
      const t = await p.innerText('#scan');
      A.match(t, /Arroz branco\s+180 g, 230 kcal/);
      A.match(t, /Pelo seu costume \(IA: 120 g\)/);
      A.match(t, /Purê de batata\s+100 g/);
      A.equal(p.enviados.length, 4);
      A.ok(p.enviados.every(c => !/180|gramas/.test(c.replace(/"imagem":"[^"]*"/, ''))));
      if (process.env.TELA) await p.locator('#scan').screenshot({ path: process.env.TELA });
    }),
  'descrição em texto não aprende nem usa o costume': () =>
    com({}, async p => {
      await p.evaluate(() => {
        const vezes = Array(5).fill([120, 180]);
        const o = { 'Arroz, tipo 1, cozido': vezes };
        localStorage.setItem('passo-prato-gramas', JSON.stringify(o));
      });
      await p.click('#noPhoto');
      await p.fill('#scanTxt', 'arroz e purê');
      await p.click('#scanGo');
      await p.waitForSelector('#scanSave');
      A.match(await p.innerText('#scan'), /Arroz branco\s+120 g/);
      const antes = await p.evaluate(() => localStorage.getItem('passo-prato-gramas'));
      await p.click('#scanSave');
      A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-gramas')), antes);
    }),
});
