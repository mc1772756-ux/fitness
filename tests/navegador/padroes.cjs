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
  'abre com os gráficos, um padrão e uma ideia': async () => {
    const p = await ir();
    assert.match(await p.textContent('#pdSub'), /1 padrão e 1 ideia/);
    assert.strictEqual(await p.locator('#pdCorpo .pd-g').count(), 6);
    assert.match(await p.textContent('#pdCorpo'), /não prova que um causa o outro/);
    sem(p);
  },
  'segurar abre grande; toque curto não; Enter abre': async () => {
    const p = await ir();
    const cartao = p.locator('[data-g="sono"]');
    await cartao.click();
    assert(!(await p.isVisible('#pdGrande')));
    await cartao.hover();
    await p.mouse.down();
    await p.clock.runFor(600);
    await p.mouse.up();
    assert(await p.isVisible('#pdGrande'));
    assert.match(await p.textContent('#pdGrande'), /Sono.*últimos 7 dias/);
    await p.click('#pdGrande button');
    assert(!(await p.isVisible('#pdGrande')));
    await cartao.press('Enter');
    assert(await p.isVisible('#pdGrande'));
    sem(p);
  },
  'quem não vê números não vê o peso': async () => {
    const p = await ir({ prof: { nums: 'nao' } });
    assert.strictEqual(await p.locator('[data-g="peso"]').count(), 0);
    assert.strictEqual(await p.locator('#pdCorpo .pd-g').count(), 5);
    sem(p);
  },
  '"Comi isso" marca a refeição para o gráfico': async () => {
    const hoje = { 'sono-2026-12-23': { type: 'sono', date: '2026-12-23', como: 'bem', h: 8 } };
    const p = await abrir({ aba: 'inicio', agora: '2026-12-23T12:00', docs: hoje });
    await p.click('#inB [data-comi]');
    const meals = Object.values((await p.dados()).docs).filter(v => v.type === 'meal');
    assert.strictEqual(meals[0].card, 1);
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
    await p.ir('inicio');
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
