/* Minha rotina: horários ocupados e refeições fixas. */
const A = require('assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const PROF = { sexo: 'm', idade: '22', peso: '70', altura: '175', obj: 'musculo', nivel: 'int' };
const SEMANA = [0, 1, 2, 3, 4, 5, 6];
const texto = (p, sel) => p.textContent(sel);
const ir = async (p, aba) => {
  await p.evaluate(a => (location.hash = a), aba);
  await p.waitForTimeout(300);
};

async function com(extra, fn) {
  const p = await abrir({ prof: { ...PROF, dias: SEMANA, hora: '12:00', ...extra }, docs: {} });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
}
const AULA = [{ n: 'Faculdade', dias: SEMANA, de: '08:00', ate: '18:00', ida: '30' }];
const RU = [{ i: 1, tipo: 'fixa', dias: SEMANA, o: 'Prato do RU', porte: 'medio' }];

rodar({
  'adiciona e tira um horário no Perfil': () =>
    com({}, async p => {
      await ir(p, 'perfil');
      await p.click('#rotD summary');
      await p.fill('#rotC [name=n]', 'Faculdade');
      await p.fill('#rotC [name=de]', '08:00');
      await p.fill('#rotC [name=ate]', '18:00');
      await p.click('#rotC button[type=submit]');
      A.match(await texto(p, '#rotLista'), /Faculdade seg, ter, qua, qui, sex, 08:00 às 18:00/);
      await p.click('#rotLista [data-tirar]');
      A.equal(await texto(p, '#rotLista'), '');
    }),
  'marca aula com o personal e o treino fica longe dela': () =>
    com({}, async p => {
      await ir(p, 'perfil');
      await p.click('#rotD summary');
      await p.check('#rotC [name=aula]');
      for (const d of [0, 6])
        await p.$eval(`#rotC [name=cd][value="${d}"]`, e => (e.checked = true));
      await p.fill('#rotC [name=de]', '12:00');
      await p.fill('#rotC [name=ate]', '13:00');
      await p.click('#rotC button[type=submit]');
      A.match(await texto(p, '#rotLista'), /Aula com o personal .*3 h antes e depois/);
      await ir(p, 'exercicio');
      A.match(await texto(p, '#exSub'), /Longe da aula com o personal, às/);
      await ir(p, 'agenda');
      A.match(await texto(p, '#dia'), /Aula com o personal, até 13:00/);
    }),
  'o treino sai do horário da aula': () =>
    com({ compromissos: AULA }, async p => {
      await ir(p, 'exercicio');
      A.match(await texto(p, '#exSub'), /horário livre, às (06|07|18|19):\d\d/);
      await ir(p, 'agenda');
      A.match(await texto(p, '#dia'), /Faculdade, até 18:00/);
    }),
  'almoço fixo entra na conta e não é trocado': () =>
    com({ refrotina: RU }, async p => {
      await ir(p, 'dieta');
      A.match(await texto(p, '#menu'), /Prato do RU/);
      A.match(await texto(p, '#menu'), /cerca de 650 kcal e 30 g/);
      A.equal(await p.locator('#menu [data-swap="1"]').count(), 0);
      await p.click('#menu [data-eat="1"]');
      A.match(await texto(p, '#nut'), /650/);
    }),
  'refeição que não dá para fazer sai do cardápio': () =>
    com({ refrotina: [{ i: 2, tipo: 'nao', dias: SEMANA }] }, async p => {
      await ir(p, 'dieta');
      A.doesNotMatch(await texto(p, '#menu'), /Lanche/);
      A.doesNotMatch(await texto(p, '#semDias'), /Lanche:/);
    }),
  'sem rotina, o treino só se afasta do almoço': () =>
    com({}, async p => {
      await ir(p, 'exercicio');
      A.match(await texto(p, '#exSub'), /11:45, para não colar no almoço/);
    }),
});
