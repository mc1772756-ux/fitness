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
      A.equal(await p.evaluate(() => document.querySelectorAll('#nomes option').length), 302);
      await p.click('#bvOk');
      await p.fill('#bv input[name=nome]', '  ana  maria da silva ');
      await p.fill('#bv input[name=idade]', '35');
      await p.fill('#bv input[name=peso]', '80');
      await p.fill('#bv input[name=altura]', '175');
      await p.click('#bvOk');
      await p.click('#bv label:has(input[name=tem][value=nao])');
      await p.click('#bv label:has(input[name=temAlergia][value=nao])');
      for (let i = 0; i < 6 && !(await p.$('#bvFim[open]')); i++) await p.click('#bvOk');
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
        await p.ir('perfil');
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
  'treino chama pelo nome gravado, antes da lista': async () => {
    const p = await abrir({ prof: { nome: 'Ana Maria' } });
    try {
      A.deepEqual(await p.evaluate(() => window.Nomes.falas('Luís de Xyz')), ['luis']);
      A.deepEqual(await p.evaluate(() => window.Nomes.falas('Zzz')), []);
      await p.evaluate(() => {
        window.pedidos = [];
        // o anúncio vem desligado nos testes
        localStorage.removeItem('passo-prato-roteiro');
        window.Falas.tocar = async (grupo, ids) => {
          window.pedidos.push([grupo, ids]);
          return true;
        };
        window.Roteiro.comecar({
          el: document.getElementById('play'),
          itens: [{ id: 'marcha', nome: 'Marcha', sets: 1, reps: 10, sec: 0, lado: false }],
          somLigado: true,
          nome: 'Ana Maria',
          primeiro: 'marcha',
          seguir: () => {},
        });
      });
      await p.waitForFunction(() => window.pedidos.length > 1);
      const ped = await p.evaluate(() => window.pedidos);
      A.deepEqual(ped[0], ['nomes', ['ana', 'maria']]);
      A.equal(ped[1][0], 'treino');
      // as gravações existem para todos os nomes da lista
      const falta = await p.evaluate(async () => {
        const t = await (await fetch('vozes/voz-nomes.json')).json();
        return window.Nomes.LISTA.filter(n => !t[window.Nomes.falas(n)[0]]);
      });
      A.deepEqual(falta, []);
      sem(p);
    } finally {
      await p.context().close();
    }
  },
};
rodar(T);
