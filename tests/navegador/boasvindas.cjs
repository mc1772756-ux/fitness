// QA: boas-vindas em 3 passos e modo pendente (sem respostas de saúde, só treino leve). Uso: node tests/navegador/boasvindas.cjs
// O script do app é um bloco {} (funções internas não são globais), então tudo é testado pelo DOM e pelo localStorage.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const sem = p => {
  if (p.erros.length) throw new Error('erro JS: ' + p.erros.join(' | '));
};
const ev = (p, f, ...a) => p.evaluate(f, ...a);
const txt = (p, id) => ev(p, i => document.getElementById(i)?.textContent || '', id);
const aberta = p =>
  ev(p, () => {
    const d = document.getElementById('bv');
    return !!d && d.open;
  });
const passo = p =>
  ev(p, () => {
    const s = [...document.querySelectorAll('#bv section')].find(x => !x.hidden);
    return s ? +s.dataset.p : -1;
  });
const marcar = (p, sel) => p.click(`#bv label:has(${sel})`);
const preencher = async (p, idade = '35', peso = '80', altura = '175') => {
  await p.fill('#bv input[name=idade]', idade);
  await p.fill('#bv input[name=peso]', peso);
  await p.fill('#bv input[name=altura]', altura);
};
// ao concluir aparece o comentário do plano: fecha para o teste seguir
const avancar = async p => {
  await p.click('#bvOk');
  if (await p.$('#bvFim[open]')) await p.click('#bvFimOk');
};
// "Sim" mostra as listas; cada uma abre ao toque
const marcarSaude = async (p, sel) => {
  await marcar(p, 'input[name=tem][value=sim]');
  await marcar(p, 'input[name=temAlergia][value=nao]');
  await p.click('#bv summary:has-text("Condições")');
  await marcar(p, sel);
};
// o evento close salva de forma assíncrona; a flag só é gravada nesse evento
const esperaFechar = p =>
  p.waitForFunction(
    () => localStorage.getItem('passo-prato-bv') === '1' && !document.getElementById('bv')?.open,
  );
const bv = (extra = {}) => abrir({ boasVindas: true, prof: null, ...extra });
const LEVES = ['marcha', 'cadeira', 'parede', 'panturrilha', 'alongar'];

const T = {
  'salvar o Perfil sem responder a saúde continua leve; "nada disso" libera': async () => {
    const p = await abrir({ prof: { pendente: '1' }, aba: 'perfil' });
    try {
      const salvar = async () => {
        await p.click('#f button[type=submit]');
        await p.waitForTimeout(200);
      };
      await salvar();
      A.equal((await p.dados()).prof.pendente, '1');
      await p.click('nav a[href="#perfil"]');
      await p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
      await p.check('#nada-1');
      await salvar();
      A.equal((await p.dados()).prof.pendente, '');
    } finally {
      await p.context().close();
    }
  },
  'primeira visita abre a boas-vindas no passo 1 de 3': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      A.equal(await aberta(p), true);
      A.match(await txt(p, 'bvN'), /Passo 1 de 3/);
      A.equal(await passo(p), 0);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'o comentário do plano segue o perfil; com pouca idade é o calmo': async () => {
    const p = await bv();
    try {
      A.deepEqual(
        await ev(p, () =>
          [
            { obj: 'musculo', idade: '30' },
            { obj: 'emagrecer', idade: '30', doe: ['has'] },
            { obj: 'saude', idade: '15' },
            {},
          ].map(x => window.Intro.tipo(x)),
        ),
        ['musculo', 'cuidado', 'cuidado', 'naosei'],
      );
      await ev(p, () => {
        document.getElementById('bv').close();
        window.Intro.resultado({ obj: 'musculo' });
      });
      A.match(await txt(p, 'bvFim'), /Ganhar músculo/);
      await p.click('#bvFimOk');
      A.equal(await p.$('#bvFim'), null);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'com perfil salvo, a boas-vindas não abre': async () => {
    const p = await abrir({ boasVindas: true, prof: {} });
    try {
      await p.waitForTimeout(300);
      A.equal(await aberta(p), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'com registros salvos, a boas-vindas não abre': async () => {
    const p = await abrir({
      boasVindas: true,
      prof: null,
      docs: { 'med-1': { type: 'med', k: 'peso', a: 80, date: '2026-12-20', at: 1 } },
    });
    try {
      await p.waitForTimeout(300);
      A.equal(await aberta(p), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'idade fora da faixa não avança do passo 1 e mostra o motivo': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await p.fill('#bv input[name=idade]', '5');
      await avancar(p);
      A.match(await txt(p, 'bvErro'), /Confira sua idade: use um valor entre 12 e 110/);
      A.equal(await passo(p), 0);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'passo 3 sem nada marcado mostra erro e não salva': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p);
      await avancar(p);
      await avancar(p);
      A.equal(await passo(p), 2);
      await avancar(p);
      A.match(await txt(p, 'bvErro'), /Responda Sim ou Não/);
      await marcar(p, 'input[name=tem][value=sim]');
      await marcar(p, 'input[name=temAlergia][value=nao]');
      await avancar(p);
      A.match(await txt(p, 'bvErro'), /Marque o que se aplica/);
      A.equal(await aberta(p), true);
      A.equal((await p.dados()).prof, null, 'nada foi salvo');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '"Não" desmarca o que estava marcado e a pergunta cita gravidez só para mulher': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await marcar(p, 'input[name=sexo][value=f]');
      await preencher(p);
      await avancar(p);
      await avancar(p);
      A.match(await txt(p, 'bvPergunta'), /grávida ou amamentando/);
      await marcarSaude(p, 'input[name=doe][value=gest]');
      await marcar(p, 'input[name=tem][value=nao]');
      await marcar(p, 'input[name=temAlergia][value=nao]');
      await avancar(p);
      await esperaFechar(p);
      A.deepEqual((await p.dados()).prof.doe, []);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'condição marcada sem autorização não salva a saúde': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p);
      await avancar(p);
      await avancar(p);
      await marcarSaude(p, 'input[name=doe][value=has]');
      await avancar(p);
      A.match(await txt(p, 'bvErro'), /marque a autorização/);
      A.equal(await aberta(p), true);
      A.equal((await p.dados()).prof, null, 'nada foi salvo');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '"Nada disso" conclui, tira a pendência e fecha': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p);
      await avancar(p);
      await avancar(p);
      await marcar(p, 'input[name=tem][value=nao]');
      await marcar(p, 'input[name=temAlergia][value=nao]');
      await avancar(p);
      await esperaFechar(p);
      const d = await p.dados();
      A.equal(d.prof.idade, '35');
      A.equal(d.prof.pendente, '', 'pendência tirada');
      A.deepEqual(d.prof.doe, []);
      A.deepEqual(d.prof.ok, []);
      await p.ir('agenda');
      A.equal(
        await ev(p, () => document.getElementById('plano').textContent.includes('Responda')),
        false,
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'condições com autorização salvam saúde e consentimento': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p);
      await avancar(p);
      await avancar(p);
      await marcarSaude(p, 'input[name=doe][value=has]');
      await marcar(p, 'input[name=ok]');
      await avancar(p);
      await esperaFechar(p);
      const d = await p.dados();
      A.deepEqual(d.prof.doe, ['has']);
      A.deepEqual(d.prof.ok, ['1']);
      A.equal(d.prof.pendente, '');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'Responder depois guarda o que foi digitado, deixa pendente e não volta a abrir': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p, '40', '82', '170');
      await p.click('#bvDepois');
      await esperaFechar(p);
      let d = await p.dados();
      A.equal(d.prof.idade, '40');
      A.equal(d.prof.peso, '82');
      A.equal(d.prof.pendente, '1');
      await p.reload();
      await p.waitForTimeout(400);
      A.equal(await aberta(p), false, 'não reabre depois de recarregar');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'Esc fecha, guarda os dados válidos como pendentes e não volta a abrir': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p, '41', '70', '165');
      await p.keyboard.press('Escape');
      await esperaFechar(p);
      const d = await p.dados();
      A.equal(d.prof.idade, '41');
      A.equal(d.prof.pendente, '1');
      await p.reload();
      await p.waitForTimeout(400);
      A.equal(await aberta(p), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'Esc com idade inválida não guarda idade errada, mas ainda fecha para sempre': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await p.fill('#bv input[name=idade]', '5');
      await p.keyboard.press('Escape');
      await esperaFechar(p);
      const d = await p.dados();
      A.ok(!d.prof.idade, 'idade inválida não foi salva');
      A.equal(d.prof.pendente, '1');
      await p.reload();
      await p.waitForTimeout(400);
      A.equal(await aberta(p), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'Esc com condição marcada sem autorização não guarda a saúde': async () => {
    const p = await bv();
    try {
      await p.waitForFunction(() => !!document.getElementById('bv')?.open);
      await preencher(p);
      await avancar(p);
      await avancar(p);
      await marcarSaude(p, 'input[name=doe][value=has]');
      await p.keyboard.press('Escape');
      await esperaFechar(p);
      const d = await p.dados();
      A.deepEqual(d.prof.doe, [], 'saúde não foi guardada sem autorização');
      A.deepEqual(d.prof.ok, []);
      A.equal(d.prof.pendente, '1');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'modo pendente: a lista de treino usa só exercícios leves': async () => {
    const p = await abrir({ prof: { pendente: '1' }, aba: 'exercicio' });
    try {
      await p.waitForTimeout(200);
      const ids = await ev(p, () =>
        [...document.querySelectorAll('#exList details[data-ex]')].map(d => d.dataset.ex),
      );
      A.ok(ids.length > 0, 'há exercícios na lista');
      for (const id of ids) A.ok(LEVES.includes(id), 'exercício fora do leve: ' + id);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'modo pendente: sem idade também fica leve': async () => {
    const p = await abrir({ prof: { idade: '', pendente: '' }, aba: 'exercicio' });
    try {
      await p.waitForTimeout(200);
      const ids = await ev(p, () =>
        [...document.querySelectorAll('#exList details[data-ex]')].map(d => d.dataset.ex),
      );
      A.ok(ids.length > 0);
      for (const id of ids) A.ok(LEVES.includes(id), 'exercício fora do leve: ' + id);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'modo pendente: plano de 12 semanas não pode começar': async () => {
    const p = await abrir({ prof: { pendente: '1' }, aba: 'agenda' });
    try {
      await p.waitForTimeout(200);
      A.equal(await ev(p, () => !!document.getElementById('plOn')), false, 'sem botão de começar');
      A.match(await txt(p, 'plano'), /Responda as perguntas de saúde/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'com saúde respondida, o plano de 12 semanas pode começar': async () => {
    const p = await abrir({ prof: { pendente: '' }, aba: 'agenda' });
    try {
      await p.waitForTimeout(200);
      A.equal(await ev(p, () => !!document.getElementById('plOn')), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },
};

rodar(T);
