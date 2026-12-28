// QA: nome opcional nas boas-vindas e no Perfil. Uso: node tests/navegador/nome.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const sem = p => {
  if (p.erros.length) throw new Error('erro JS: ' + p.erros.join(' | '));
};
const oi = p =>
  p.evaluate(() => {
    const e = document.getElementById('oi');
    return e.hidden ? '' : e.textContent;
  });

const T = {
  'nome das boas-vindas aparece no fim e no Exercício': async () => {
    const p = await abrir({ boasVindas: true, prof: null });
    try {
      A.equal(await p.evaluate(() => document.querySelectorAll('#nomes option').length), 300);
      await p.fill('#bv input[name=nome]', '  ana  maria da silva ');
      await p.fill('#bv input[name=idade]', '35');
      await p.fill('#bv input[name=peso]', '80');
      await p.fill('#bv input[name=altura]', '175');
      await p.click('#bvOk');
      await p.click('#bvOk');
      await p.click('#bv label:has(input[name=tem][value=nao])');
      await p.click('#bvOk');
      A.equal(await p.textContent('#bvFim h2'), 'Plano pronto, Ana Maria da Silva');
      await p.click('#bvFimOk');
      A.equal(await oi(p), 'Oi, Ana Maria da Silva!');
      sem(p);
    } finally {
      await p.context().close();
    }
  },
  'Perfil troca o nome, apagado some, e HTML não vira marcação': async () => {
    const p = await abrir({ prof: {}, aba: 'perfil' });
    try {
      A.equal(await oi(p), '');
      const salvar = async nome => {
        await p.click('nav a[href="#perfil"]');
        await p.evaluate(n => (document.querySelector('#f input[name=nome]').value = n), nome);
        await p.evaluate(() => document.getElementById('f').requestSubmit());
        await p.waitForTimeout(200);
      };
      await salvar('<b>Zé</b>');
      A.equal(await oi(p), 'Oi, <b>Zé</b>!');
      await salvar('');
      A.equal(await oi(p), '');
      sem(p);
    } finally {
      await p.context().close();
    }
  },
};
rodar(T);
