const assert = require('assert'),
  fs = require('fs');
const { abrir, rodar } = require('./lib.cjs');
const HOJE = '2026-12-23';
const DOCS = {
  'med-1': { type: 'med', date: HOJE, k: 'peso', a: 81, at: 1 },
  'ref-1': {
    type: 'meal',
    date: HOJE,
    at: 2,
    name: 'Almoço',
    items: [{ n: 'Arroz', kcal: 200, p: 4, q: 1 }],
  },
  'sono-1': { type: 'sono', date: HOJE, horas: 7 },
};
const FOTO = () => ({
  name: 'f.png',
  mimeType: 'image/png',
  buffer: fs.readFileSync(__dirname + '/foto.png'),
});
const arq = o => ({
  name: 'b.json',
  mimeType: 'application/json',
  buffer: Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)),
});
// as fotos ficam no Perfil; o backup, nos Ajustes
const addFoto = async (p, data, pose = 'frente') => {
  /* vêm desligadas: liga nos Ajustes antes */
  await p.ir('ajustes');
  if (!(await p.locator('#fotosOn').isChecked())) await p.click('label:has(#fotosOn)');
  await p.ir('perfil');
  await p.fill('#pgData', data);
  await p.selectOption('#pgPose', pose);
  await p.setInputFiles('#pgArq', FOTO());
  await p.waitForFunction(() =>
    document.getElementById('pgMsg').textContent.startsWith('Foto guardada'),
  );
  await p.ir('ajustes');
};
const baixar = async p => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#bkSalvar')]);
  assert.match(d.suggestedFilename(), /backup-2026-12-23\.json$/);
  return fs.readFileSync(await d.path(), 'utf8');
};
const texto = (p, id) => p.textContent('#' + id);

rodar({
  'fotos: adiciona, compara, guarda ao recarregar e apaga com dois toques': async () => {
    const p = await abrir({ aba: 'ajustes' });
    await addFoto(p, '2026-10-01');
    await addFoto(p, HOJE);
    await p.ir('perfil');
    assert.equal(await p.locator('#pgComp img').count(), 2);
    await p.reload();
    await p.waitForFunction(() => document.querySelectorAll('#pgLista .item').length === 2);
    await p.click('#pgLista [data-f] >> nth=0');
    assert.equal(await p.locator('#pgLista .item').count(), 2);
    await p.click('#pgLista [data-f] >> nth=0');
    await p.waitForFunction(() => document.querySelectorAll('#pgLista .item').length === 1);
    assert.deepEqual(p.erros, []);
  },
  'backup: fotos só com a opção; restaura em aparelho novo': async () => {
    const a = await abrir({ aba: 'ajustes', docs: DOCS });
    await a.evaluate(() => localStorage.setItem('passo-prato-som', '0'));
    await addFoto(a, HOJE);
    const sem = JSON.parse(await baixar(a));
    assert.equal(sem.fotos, undefined);
    await a.check('#bkFotos');
    const com = await baixar(a);
    assert.equal(JSON.parse(com).fotos.length, 1);
    const b = await abrir({ aba: 'ajustes', prof: null });
    await b.setInputFiles('#bkArq', arq(com));
    assert.match(await texto(b, 'bkResumo'), /3 registros, 1 foto e o perfil/);
    assert.equal((await b.dados()).prof, null, 'nada muda antes de confirmar');
    await b.click('#bkSim');
    await b.waitForFunction(() =>
      document.getElementById('bkMsg')?.textContent.startsWith('Dados restaurados'),
    );
    await b.waitForFunction(() => document.querySelectorAll('#pgLista .item').length === 1);
    const d = await b.dados();
    assert.equal(d.prof.peso, '80');
    assert.deepEqual(Object.keys(d.docs).sort(), ['med-1', 'ref-1', 'sono-1']);
    assert.equal(await b.isChecked('#somOn'), false);
    assert.deepEqual(b.erros, []);
  },
  'restaurar não apaga o que já existe e cancelar não muda nada': async () => {
    const p = await abrir({
      aba: 'ajustes',
      docs: { 'med-9': { type: 'med', date: HOJE, k: 'peso', a: 70, at: 9 } },
    });
    const f = { app: 'passo-e-prato', versao: 1, criado: HOJE, prof: null, docs: DOCS };
    await p.setInputFiles('#bkArq', arq(f));
    await p.click('#bkNao');
    assert.deepEqual(Object.keys((await p.dados()).docs), ['med-9']);
    await p.setInputFiles('#bkArq', arq(f));
    await p.click('#bkSim');
    assert.equal(Object.keys((await p.dados()).docs).length, 4);
    for (const aba of ['exercicio', 'dieta', 'agenda', 'perfil']) await p.ir(aba);
    assert.deepEqual(p.erros, []);
  },
  'arquivo inválido ou de outra versão não altera nada': async () => {
    const p = await abrir({ aba: 'ajustes', docs: DOCS });
    const antes = JSON.stringify(await p.dados());
    for (const ruim of ['lixo', '{"app":"passo-e-prato","versao":9,"docs":{}}', { app: 'outro' }]) {
      await p.setInputFiles('#bkArq', arq(ruim));
      await p.waitForFunction(() =>
        document.getElementById('bkMsg').textContent.includes('Nada foi alterado'),
      );
      assert.equal(await p.isVisible('#bkConf'), false);
    }
    assert.equal(JSON.stringify(await p.dados()), antes);
    assert.deepEqual(p.erros, []);
  },
  'arquivo que quebraria uma tela é desfeito': async () => {
    const p = await abrir({ aba: 'ajustes', docs: DOCS });
    const antes = JSON.stringify(await p.dados());
    await p.setInputFiles(
      '#bkArq',
      arq({
        app: 'passo-e-prato',
        versao: 1,
        docs: {},
        prof: { dias: [1, 3], troca: {}, food: {}, hora: '18:30', plano: { ini: 5, sem: 'x' } },
      }),
    );
    await p.click('#bkSim');
    const d = await p.dados();
    for (const aba of ['exercicio', 'dieta', 'agenda', 'perfil']) await p.ir(aba);
    assert.deepEqual(p.erros, []);
    assert.ok(d.prof && JSON.stringify(d.docs) === JSON.stringify(JSON.parse(antes).docs));
  },
  'apagar todos os dados leva as fotos': async () => {
    const p = await abrir({ aba: 'ajustes' });
    await addFoto(p, HOJE);
    await p.click('#wipe');
    assert.equal(await p.locator('#pgLista .item').count(), 1);
    await p.click('#wipe');
    await p.waitForFunction(() => !document.querySelectorAll('#pgLista .item').length);
    await p.reload();
    assert.equal(await p.evaluate(async () => (await window.Fotos.todas()).length), 0);
    assert.deepEqual(p.erros, []);
  },
});
