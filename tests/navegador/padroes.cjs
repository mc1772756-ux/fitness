// Meus padrões no Início: abrir, testar, parar, desligar, tela estreita e letra grande.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const docs = {};
const dia = n => new Date(Date.parse('2026-12-23T12:00Z') - n * 864e5).toISOString().slice(0, 10);
for (let n = 0; n < 30; n++) {
  const d = dia(n),
    mal = n % 2 == 1;
  docs['sono-' + d] = { type: 'sono', date: d, como: mal ? 'mal' : 'bem', h: mal ? 5 : 8 };
  if (n)
    docs['treino-' + d] = { type: 'treino', date: d, kind: 'forca', fb: mal ? 'dificil' : 'bom' };
}
const ir = async o => {
  const p = await abrir({ aba: 'inicio', docs, ...o });
  await p.click('#padroes > summary');
  return p;
};
const sem = p => assert.deepStrictEqual(p.erros, []);
const cabe = async p =>
  assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);

rodar({
  'abre com tendências, um padrão e uma ideia': async () => {
    const p = await ir();
    assert.match(await p.textContent('#pdSub'), /1 padrão e 1 ideia/);
    assert.strictEqual(await p.locator('#pdCorpo .pd-t').count(), 4);
    assert.match(await p.textContent('#pdCorpo'), /não prova que um causa o outro/);
    sem(p);
  },
  'Quero testar, Fiz ontem no dia seguinte e Parar': async () => {
    const p = await ir();
    await p.click('[data-pd="testar"]');
    assert.match(await p.textContent('#pdSub'), /dia 1 de 7/);
    assert.strictEqual(await p.locator('[data-pd="fiz"]').count(), 0);
    await p.clock.setSystemTime(new Date('2026-12-24T10:00:00-03:00'));
    await p.ir('perfil');
    await p.click('nav a[href="#inicio"]');
    await p.click('[data-pd="fiz"]');
    assert.match(await p.textContent('#pdCorpo'), /Você marcou 1 noite\./);
    await p.click('[data-pd="parar"]');
    assert.strictEqual(await p.locator('[data-pd="parar"], [data-pd="testar"]').count(), 0);
    sem(p);
  },
  'não sugerir mais tira a ideia e mantém o padrão': async () => {
    const p = await ir();
    await p.click('[data-pd="nunca"]');
    assert.strictEqual(await p.textContent('#pdSub'), '1 padrão');
    sem(p);
  },
  'desligar esconde; Ajustes religa': async () => {
    const p = await ir();
    await p.click('[data-pd="desligar"]');
    assert(!(await p.isVisible('#padroes')));
    await p.ir('ajustes');
    assert(!(await p.isChecked('#padroesOn')));
    await p.check('#padroesOn');
    await p.click('nav a[href="#inicio"]');
    assert(await p.isVisible('#padroes'));
    sem(p);
  },
  'pessoa sem registros vê só o que falta': async () => {
    const p = await ir({ docs: {} });
    assert.strictEqual(await p.textContent('#pdSub'), 'Ainda juntando registros');
    sem(p);
  },
  'bloqueio médico: só tendências': async () => {
    const p = await ir({ prof: { saude: 'sim', doe: ['cardio'] } });
    assert.doesNotMatch(await p.textContent('#pdCorpo'), /Apareceram juntos|Quer testar/);
    sem(p);
  },
  'cabe em 320 px, também com letra grande': async () => {
    const p = await ir({ largura: 320 });
    await cabe(p);
    await p.evaluate(() => document.documentElement.setAttribute('data-grande', ''));
    await cabe(p);
    sem(p);
  },
});
