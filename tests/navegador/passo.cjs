// Passo da semana na aba Dieta: escolher, marcar, corrigir, fim da semana e tela estreita.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const refeicao = (date, n) => ({
  type: 'meal',
  date,
  name: 'Lanche',
  items: [{ n, kcal: 90, p: 1 }],
});
const INI = '2026-03-02';
const dia = n => `2026-03-0${2 + n}`;
const docs = {};
for (let n = 0; n < 7; n++) docs['m' + n] = refeicao(dia(n), n < 4 ? 'Mamão' : 'Pão francês');

const ir = async o => {
  const p = await abrir({ aba: 'dieta', agora: `${INI}T10:00`, ...o });
  await p.click('#passo > summary');
  return p;
};
const ok = async p => {
  assert.deepStrictEqual(p.erros, []);
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.strictEqual(sobra, 0);
};
const bolinha = (p, n) => p.locator('#psCorpo .rc-dias button').nth(n);
const foto = async (p, nome) => {
  if (!process.env.FOTOS) return;
  await p.locator('#passo').screenshot({ path: `${process.env.FOTOS}/${nome}.png` });
};

rodar({
  'sugere, começa e deixa corrigir': async () => {
    const p = await ir();
    await foto(p, '1-escolher');
    await p.click('#psCorpo .btn');
    assert.strictEqual(await bolinha(p, 1).isDisabled(), true);
    const antes = await p.textContent('#psSub');
    await bolinha(p, 0).click();
    assert.notStrictEqual(await p.textContent('#psSub'), antes);
    await foto(p, '2-semana');
    await ok(p);
  },
  'fim da semana: como foi e próxima meta': async () => {
    const passo = { type: 'passo', id: 'fruta', nivel: 1, meta: 4, ini: INI };
    const p = await ir({ agora: '2026-03-09T10:00', docs: { ...docs, passo }, largura: 320 });
    assert.match(await p.textContent('#psCorpo'), /4 de 7 dias \(meta 4\)\. Como foi\?/);
    await foto(p, '3-como-foi');
    await p.click('[data-ps="como:facil"]');
    assert.match(await p.textContent('#psCorpo'), /Na próxima, 5 dias\?/);
    await foto(p, '4-proxima');
    await p.click('[data-ps="segue:5"]');
    assert.match(await p.textContent('#psSub'), /0 de 5/);
    await ok(p);
  },
  'sem números, o Topo mostra o que muda em palavras e bolinhas': async () => {
    const passo = { type: 'passo', id: 'fruta', nivel: 1, meta: 4, ini: INI, como: 'facil' };
    const p = await ir({
      agora: '2026-03-09T10:00',
      docs: { ...docs, passo },
      prof: { nums: 'nao' },
    });
    const texto = await p.textContent('#psCorpo');
    assert.match(texto, /Um dia a mais na próxima\?●●●●●○○/);
    assert.doesNotMatch(texto, /\d/);
    await foto(p, '5-sem-numeros');
    await ok(p);
  },
  'não quero passos e volta pelos Ajustes': async () => {
    const p = await ir();
    await p.click('[data-ps="fora"]');
    assert.strictEqual(await p.locator('#passo').isVisible(), false);
    await p.evaluate(() => (location.hash = 'ajustes'));
    await p.locator('label:has(#passoOn)').click();
    await p.evaluate(() => (location.hash = 'dieta'));
    assert.strictEqual(await p.locator('#passo').isVisible(), true);
    await ok(p);
  },
  'transtorno alimentar não vê nada': async () => {
    const p = await abrir({ aba: 'dieta', prof: { saude: 'sim', doe: ['ta'] } });
    assert.strictEqual(await p.locator('#passo').isVisible(), false);
  },
});
