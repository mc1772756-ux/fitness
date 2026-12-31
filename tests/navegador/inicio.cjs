// Aba Início: destaque, quatro linhas, regras de saúde e a Agenda recolhida.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const DORMIU = { 'sono-2026-12-23': { type: 'sono', date: '2026-12-23', como: 'bem' } };
const ir = o => abrir({ aba: 'inicio', docs: DORMIU, ...o });
const texto = (p, s) => p.textContent(s);
const sem = p => assert.deepStrictEqual(p.erros, []);

rodar({
  'abre no Início, com quatro linhas e a barra curta': async () => {
    const p = await ir({ aba: '' });
    assert.strictEqual(await p.locator('#dia4 li').count(), 4);
    assert.deepStrictEqual(await p.locator('nav a').allTextContents(), [
      'Início',
      'Exercício',
      'Dieta',
      'Sono',
    ]);
    await p.click('#eu');
    assert(await p.isVisible('#perfil'));
    sem(p);
  },
  'sem resposta do sono, a pergunta vem primeiro e some ao responder': async () => {
    const p = await ir({ docs: {} });
    assert.strictEqual(await texto(p, '#inT'), 'Como você dormiu?');
    await p.click('#inB [data-dormi="bem"]');
    assert.notStrictEqual(await texto(p, '#inT'), 'Como você dormiu?');
    sem(p);
  },
  'Comi isso registra o prato e dá para desfazer': async () => {
    const p = await ir({ agora: '2026-12-23T12:00' });
    await p.click('#inB [data-comi]');
    const refs = async () => Object.values((await p.dados()).docs).filter(d => d.items).length;
    assert.strictEqual(await refs(), 1);
    await p.click('#toast button');
    assert.strictEqual(await refs(), 0);
    sem(p);
  },
  '+ copo soma na hora e desfaz': async () => {
    const p = await ir();
    await p.click('#diaR > summary');
    await p.click('#inAgua');
    assert.match(await texto(p, '[data-linha="agua"] .val'), /^1/);
    await p.click('#toast button');
    assert.match(await texto(p, '[data-linha="agua"] .val'), /^0/);
    sem(p);
  },
  'bloqueio médico: sem Começar': async () => {
    const p = await ir({ agora: '2026-12-23T18:00', prof: { saude: 'sim', doe: ['cardio'] } });
    assert.strictEqual(await p.locator('#inGo').count(), 0);
    sem(p);
  },
  'sem números: nada de kcal': async () => {
    const p = await ir({ prof: { nums: 'nao' } });
    assert.doesNotMatch(await texto(p, '#dia4'), /kcal|proteína/);
    sem(p);
  },
  'rim: sem sugestão de prato': async () => {
    const p = await ir({ agora: '2026-12-23T12:00', prof: { saude: 'sim', doe: ['renal'] } });
    assert.doesNotMatch(await texto(p, '#inicio .field'), /Sugestão|Comi isso/);
    sem(p);
  },
  'a Agenda abre recolhida no Início e o caminho antigo a abre': async () => {
    const p = await ir();
    assert.strictEqual(await p.getAttribute('#agenda', 'open'), null);
    await p.click('#agenda > summary');
    assert(await p.isVisible('#cal'));
    const q = await ir({ aba: 'agenda' });
    assert(await q.isVisible('#cal'));
    sem(q);
  },
});
