// QA de remédios e refeições puladas (aba DIETA). Uso: node tests/navegador/remedios.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const titulos = p => p.$$eval('#menu article h3', l => l.map(x => x.textContent));
const almoco = '[data-pular="1"]';

rodar({
  'cadastra, mostra a regra e remove': () =>
    com({}, async p => {
      await p.fill('#remForm [name=n]', 'Puran T4');
      await p.fill('#remForm [name=h]', '06:50');
      await p.click('#remForm button');
      A.match(await p.innerText('#remLista'), /06:50 Puran T4[\s\S]*Em jejum/);
      A.match(await p.innerText('#menu'), /Coma a partir das 07:20/);
      await p.click('#remLista .x');
      A.doesNotMatch(await p.innerText('#menu'), /Coma a partir/);
    }),
  'nome digitado não vira código': () =>
    com({}, async p => {
      await p.fill('#remForm [name=n]', '<img src=x onerror=window.x=1>');
      await p.fill('#remForm [name=h]', '08:00');
      await p.click('#remForm button');
      A.match(await p.innerText('#remLista'), /não tem informação/);
      A.equal(await p.locator('#remLista img').count(), 0);
    }),
  'quem não usa remédio não vê o cadastro': () =>
    com({ prof: { semrem: ['1'] } }, async p => {
      A.equal(await p.isVisible('#remSec'), false);
    }),
  '"nenhum" escrito em Outros remédios também esconde o cadastro': () =>
    com({ prof: { semrem: ['1'], outrem: 'Nenhum.' } }, async p => {
      A.equal(await p.isVisible('#remSec'), false);
    }),
  'no perfil, "não uso" desmarca os remédios, e marcar um desfaz o "não uso"': () =>
    com({ aba: 'perfil', prof: { rem: ['metf'], outrem: 'levotiroxina', ok: ['1'] } }, async p => {
      await p.$$eval('#f details', l => l.forEach(d => (d.open = true)));
      await p.check('#f [name=semrem]');
      A.equal(await p.locator('#f [name=rem]:checked').count(), 0);
      A.equal(await p.inputValue('#f [name=outrem]'), '');
      await p.check('#f [name=rem][value=metf]');
      A.equal(await p.isChecked('#f [name=semrem]'), false);
    }),
  'marcou um remédio no perfil: o cadastro aparece mesmo com "não uso"': () =>
    com({ prof: { semrem: ['1'], rem: ['metf'] } }, async p => {
      A.equal(await p.isVisible('#remSec'), true);
    }),
  'refeição que a pessoa não faz sai do dia, da semana e das compras': () =>
    com({ prof: { refeicoes: ['1', '3'] } }, async p => {
      A.deepEqual(await titulos(p), ['Almoço', 'Jantar']);
      const semana = await p.textContent('#semDias');
      A.doesNotMatch(semana, /Café da manhã:|Lanche:/);
      A.doesNotMatch(semana, /sem sugestão/);
    }),
  'pular hoje e desfazer': () =>
    com({}, async p => {
      await p.mais();
      await p.click(almoco);
      A.match(await p.innerText('#menu'), /não vai comer esta hoje/);
      await p.click('[data-volta="1"]');
      A.equal(await p.locator(almoco).count(), 1);
    }),
  'com insulina avisa antes, permite cancelar e não aumenta as outras porções': () =>
    com({ prof: { rem: ['insulina'], doe: ['dm2'], ok: ['1'] } }, async p => {
      await p.mais();
      await p.click(almoco);
      A.match(await p.innerText('#menu'), /hipoglicemia/);
      await p.click('[data-fica="1"]');
      A.doesNotMatch(await p.innerText('#menu'), /não vai comer esta hoje/);
      await p.mais();
      await p.click(almoco);
      await p.click('[data-pula="1"]');
      A.match(await p.innerText('#menu'), /as outras porções não aumentaram/);
      A.equal(await p.locator('#reforco .item').count(), 0);
    }),
  'formulário do perfil guarda as refeições': () =>
    com({ prof: { refeicoes: ['1'] } }, async p => {
      A.equal(await p.locator('[name=refeicoes]:checked').count(), 1);
    }),
});
