const assert = require('assert'),
  { abrir, rodar } = require('./lib.cjs');
const dia = i => new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10);
const treino = (date, fb) => ({
  type: 'treino',
  date,
  kind: 'forca',
  min: 30,
  ids: [],
  at: 1,
  ...(fb ? { fb } : {}),
});
// n treinos, um a cada dois dias
const docs = (n, veste, on = true, fb) => {
  const d = { jogo: { type: 'jogo', on, ...(veste ? { veste } : {}) } };
  for (let i = 0; i < n; i++) d['treino-' + dia(i * 2)] = treino(dia(i * 2), fb);
  return d;
};
const TUDO = {
  roupa: 'lenda',
  cabeca: 'bone',
  tenis: 'dourado',
  pulso: 'munhequeiras',
  meia: 'meias',
  peito: 'medalha',
};
const cor = (p, v) => p.evaluate(n => document.documentElement.style.getPropertyValue(n), v);
const figura = p => p.locator('#heroFig').innerHTML();
rodar({
  'jogo desligado: sem guarda-roupa e sem enfeite': async () => {
    const p = await abrir({ docs: docs(45, TUDO, false) });
    assert(await p.locator('#guarda').isHidden());
    assert.equal(await cor(p, '--roupa'), '');
    assert(!(await figura(p)).includes(TUDO.peito));
    assert(!(await figura(p)).includes('#f2b705'));
    assert.deepEqual(p.erros, []);
  },
  'um treino libera só a faixa e vestir muda o boneco': async () => {
    const p = await abrir({ docs: docs(1) });
    assert((await p.locator('#guarda').innerText()).includes('Faixa na testa'));
    assert.equal(await p.locator('#guarda input[value="bone"]').count(), 0);
    await p.locator('#guarda input[value="faixa"]').check();
    assert((await figura(p)).includes('#e8432e'));
    assert.equal((await p.dados()).docs.jogo.veste.cabeca, 'faixa');
    assert.deepEqual(p.erros, []);
  },
  'tudo vestido: cores, boné, meias e medalha': async () => {
    const p = await abrir({ docs: docs(45, TUDO) });
    assert.equal(await cor(p, '--roupa'), '#8a1538');
    assert.equal(await cor(p, '--tenis'), '#d9a400');
    const f = await p.evaluate(() => draw('agachamento', 0, 30));
    for (const c of ['#2563c9', '#ffc21a', '#f2b705']) assert(f.includes(c), c);
    assert.deepEqual(p.erros, []);
  },
  'desligar o jogo tira os enfeites e religar devolve': async () => {
    const p = await abrir({ docs: docs(45, TUDO), aba: 'ajustes' });
    await p.locator('#jogoOn').uncheck();
    assert.equal(await cor(p, '--roupa'), '');
    assert.equal((await p.dados()).docs.jogo.veste.cabeca, 'bone');
    await p.locator('#jogoOn').check();
    assert.equal(await cor(p, '--roupa'), '#8a1538');
  },
  'treino com dor libera igual': async () => {
    const p = await abrir({ docs: docs(3, null, true, 'dor') });
    assert.equal(await p.locator('#guarda input[value="trilha"]').count(), 1);
  },
  'todos os exercícios desenham com tudo vestido, em várias vistas': async () => {
    const p = await abrir({ docs: docs(45, TUDO) });
    const ruins = await p.evaluate(() => {
      const r = [];
      for (const id of Object.keys(EX))
        for (const g of [0, 45, 90, 180, 270])
          for (const t of [0, 800, 1600]) {
            const s = draw(id, t, g);
            if (/NaN|undefined|Infinity/.test(s)) r.push(id + ' ' + g);
          }
      return r;
    });
    assert.deepEqual(ruins, []);
  },
  'fim de treino mostra o que foi liberado': async () => {
    const p = await abrir({ docs: docs(3) });
    const texto = await p.evaluate(date => {
      const d = document.createElement('div');
      d.id = 'fimExtra';
      document.body.append(d);
      const ev = () => document.dispatchEvent(new CustomEvent('passo:fim', { detail: { date } }));
      ev();
      ev();
      return d.innerText;
    }, dia(4));
    assert.equal(texto.match(/Roupa Trilha/g).length, 1, texto);
  },
  'cabe na tela do celular': async () => {
    const p = await abrir({ docs: docs(45, TUDO), largura: 320 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(p.erros, []);
  },
});
