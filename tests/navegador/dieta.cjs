// QA da aba DIETA. Uso: node tests/navegador/dieta.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mock da IA: a função é serializada no init script, por isso lê a resposta de window.__resp
const CLAUDE = () => {
  window.__resp = null;
  window.__ai = [];
  window.claude = {
    use: async n =>
      n == 'sample'
        ? {
            json: async (ask, o) => {
              window.__ai.push({ imgs: (o.images || []).length, tam: o.images?.[0]?.size || 0 });
              const r = window.__resp;
              if (r?.throwCode) throw { code: r.throwCode };
              if (r?.throwMsg) throw new Error(r.throwMsg);
              return r;
            },
          }
        : null,
  };
};
const OK = {
  comida: true,
  itens: [
    { nome: 'Arroz branco', gramas: 120, kcal: 154, proteina: 3 },
    { nome: 'Feijão', gramas: 80, kcal: 61, proteina: 4 },
  ],
  dica: 'Boa escolha de proteína.',
};
const soNum = s => s.replace(/[\s.\u00a0]/g, '');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const comIA = (opts, fn) => com({ claude: CLAUDE, ...opts }, fn);
const foto = async (p, r) => {
  await p.evaluate(x => {
    window.__resp = x;
  }, r);
  await p.setInputFiles('#gal', __dirname + '/foto.png');
  await p.waitForSelector('#scanGo:not([disabled])');
  await p.click('#scanGo');
};
const nomesMenu = async p => {
  const out = [[], [], [], []];
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 25; k++) {
      const n = await p.textContent(`#menu article:nth-child(${i + 1}) > p`);
      if (out[i].includes(n)) break;
      out[i].push(n);
      if (!(await p.$(`#menu [data-swap="${i}"]`))) break;
      await p.mais();
      await p.click(`#menu [data-swap="${i}"]`);
    }
  return out;
};
const todos = async p => (await nomesMenu(p)).flat();
const MEATS = /frango|carne|peixe|atum|sardinha|bife|linguiça|lombo|moída|porco|picanha/i;
const achou = (lista, re) => lista.filter(n => re.test(n));

rodar({
  'metas musculo homem (2.850 kcal, 125 g, 11 copos)': () =>
    com({}, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de2850kcal'), t);
      A.ok(t.includes('de125g'), t);
      A.equal(await p.textContent('#goalNote'), 'Metas diárias aproximadas');
      A.ok((await p.textContent('#waterTxt')).includes('de uma meta de 11'));
    }),
  'metas emagrecer homem (2.200 kcal, 125 g)': () =>
    com({ prof: { obj: 'emagrecer' } }, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de2200kcal'), t);
      A.ok(t.includes('de125g'), t);
    }),
  'metas saude homem (2.600 kcal, 90 g)': () =>
    com({ prof: { obj: 'saude' } }, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de2600kcal'), t);
      A.ok(t.includes('de90g'), t);
    }),
  'metas emagrecer mulher (2.000 kcal, 125 g)': () =>
    com({ prof: { obj: 'emagrecer', sexo: 'f' } }, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de2000kcal'), t);
      A.ok(t.includes('de125g'), t);
    }),
  'metas saude mulher (2.350 kcal, 90 g)': () =>
    com({ prof: { obj: 'saude', sexo: 'f' } }, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de2350kcal'), t);
      A.ok(t.includes('de90g'), t);
    }),
  'meta propria meta:eu usa mkcal, mprot e magua': () =>
    com({ prof: { meta: 'eu', mkcal: '1800', mprot: '120', magua: '8' } }, async p => {
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de1800kcal'), t);
      A.ok(t.includes('de120g'), t);
      A.ok(
        (await p.textContent('#waterTxt')).includes('de uma meta de 8'),
        await p.textContent('#waterTxt'),
      );
      A.equal(await p.textContent('#goalNote'), 'Metas definidas por você');
    }),
  'perfil vazio: pede perfil e mostra zero sem meta': () =>
    com({ prof: null }, async p => {
      A.equal(await p.textContent('#goalNote'), 'Preencha seu perfil para ter metas.');
      const t = soNum(await p.innerText('#nut'));
      A.ok(/Calorias0kcal/.test(t), t);
      A.ok(!/de\d/.test(t), 'nao deveria haver meta: ' + t);
      A.equal(await p.textContent('#waterTxt'), '0 copos de 250 ml.');
    }),
  'idade menor de 18: sem meta de calorias': () =>
    com({ prof: { idade: '16' } }, async p => {
      A.equal(
        await p.textContent('#goalNote'),
        'Antes dos 18 anos, não calculamos meta de calorias.',
      );
      A.ok(!/de\d/.test(soNum(await p.innerText('#nut'))));
    }),
  'nums:nao esconde calorias, proteinas e kcal das refeicoes e do cardapio': () =>
    com({ prof: { nums: 'nao' } }, async p => {
      A.ok(!(await p.isVisible('#nut')), '#nut visivel');
      A.equal(await p.textContent('#goalNote'), '');
      await p.click('#menu [data-eat="1"]');
      const txt = await p.innerText('#dieta');
      A.ok(
        !/kcal|de \d+ g\b|g de proteína/.test(txt),
        'numero visivel: ' + (txt.match(/.{0,20}(kcal|de \d+ g\b).{0,10}/) || [''])[0],
      );
      A.ok(await p.isVisible('#meals h3'), 'refeicao deveria aparecer');
    }),
  'agua: + e - com limite inferior em zero': () =>
    com({}, async p => {
      A.ok(!(await p.isVisible('#wMinus')), 'desfazer visivel sem copos');
      for (let i = 0; i < 3; i++) await p.click('#wPlus');
      A.equal(await p.textContent('#waterTxt'), '3 copos de 250 ml, de uma meta de 11.');
      A.equal(await p.locator('#cups i.f').count(), 3);
      A.equal(await p.locator('#cups i').count(), 11);
      for (let i = 0; i < 5; i++) if (await p.isVisible('#wMinus')) await p.click('#wMinus');
      A.equal(await p.textContent('#waterTxt'), '0 copos de 250 ml, de uma meta de 11.');
      A.ok(!(await p.isVisible('#wMinus')));
      const d = await p.dados();
      A.ok(!d.docs['agua-2026-12-23'], 'registro de agua de 0 copos ficou salvo');
    }),
  'comi isso (cardapio) registra refeicao com totais': () =>
    com({}, async p => {
      const nome = await p.textContent('#menu article:nth-child(2) > p');
      await p.click('#menu [data-eat="1"]');
      A.equal(await p.textContent('#meals h3'), 'Almoço');
      A.ok((await p.textContent('#meals')).includes(nome));
      A.ok(!(await p.isHidden('#nut')));
      const d = await p.dados(),
        ms = Object.values(d.docs).filter(v => v.type == 'meal');
      A.equal(ms.length, 1);
      A.equal(ms[0].name, 'Almoço');
      A.equal(ms[0].date, '2026-12-23');
      A.equal(await p.textContent('#menu [data-eat="1"]'), '✓ Anotado');
      A.ok(!(await p.isVisible('#toast')), 'a confirmação é o próprio botão');
      await p.click('#menu [data-eat="1"]');
      A.equal(await p.textContent('#menu [data-eat="1"]'), 'Comi isso');
      const depois = await p.dados();
      A.equal(Object.values(depois.docs).filter(v => v.type == 'meal').length, 0);
    }),
  'marcar: busca sem acento acha Pão e Feijão': () =>
    com({}, async p => {
      await p.click('#pick');
      await p.fill('#fq', 'pao');
      A.ok(await p.isVisible('#fl [data-f="paof"]'), 'Pão francês');
      A.ok(await p.isVisible('#fl [data-f="pao"]'), 'Pão integral');
      await p.fill('#fq', 'PÃO');
      A.equal(
        await p.locator('#fl [data-f]').count(),
        3,
        'PÃO deveria achar Pão francês, Pão integral e Hambúrguer com pão',
      );
      await p.fill('#fq', 'feijao');
      A.ok(await p.isVisible('#fl [data-f="feijao"]'), 'feijao sem acento');
      await p.fill('#fq', 'feijão');
      A.ok(await p.isVisible('#fl [data-f="feijao"]'), 'feijão com acento');
      await p.fill('#fq', 'zzzz');
      A.ok((await p.textContent('#fl')).includes('Nada encontrado'));
    }),
  'marcar: ajusta porcao, remove, salva com totais corretos': () =>
    com({}, async p => {
      await p.click('#pick');
      await p.fill('#fq', 'arroz');
      await p.click('#fl [data-f="arroz"]');
      A.ok((await p.textContent('#scan')).includes('128 kcal'), 'arroz 100 g = 128 kcal');
      await p.click('#scan [data-q="1"][data-i="0"]');
      A.equal(await p.textContent('#scan output'), '125%');
      A.ok((await p.textContent('#scan')).includes('160 kcal'), '125% deveria dar 160 kcal');
      await p.click('#scan [data-q="-1"][data-i="0"]');
      await p.click('#scan [data-q="-1"][data-i="0"]');
      await p.click('#scan [data-q="-1"][data-i="0"]');
      await p.click('#scan [data-q="-1"][data-i="0"]');
      A.equal(await p.textContent('#scan output'), '25%', 'limite inferior 25%');
      await p.click('#scan [data-q="1"][data-i="0"]');
      await p.fill('#fq', 'feijao');
      await p.click('#fl [data-f="feijao"]');
      A.equal(await p.locator('#scan .item').count(), 2);
      await p.click('#scan [data-rm="0"]');
      A.equal(await p.locator('#scan .item').count(), 1, 'remover nao removeu');
      await p.click('#scanSave');
      A.equal(await p.textContent('#meals h3'), 'Almoço');
      const t = await p.textContent('#meals');
      A.ok(t.includes('Feijão'));
      A.ok(t.includes('76 kcal'), 'feijao 100 g = 76 kcal: ' + t);
      A.equal(await p.locator('#scan').innerHTML(), '', 'painel deveria fechar');
    }),
  'marcar: tipo de refeicao escolhido vai para a refeicao salva': () =>
    com({}, async p => {
      await p.click('#pick');
      await p.fill('#fq', 'ovo');
      await p.click('#fl [data-f="ovo"]');
      await p.selectOption('#scanMeal', '3');
      await p.click('#scanSave');
      A.equal(await p.textContent('#meals h3'), 'Jantar');
    }),
  'marcar: Salvar desabilitado sem alimentos': () =>
    com({}, async p => {
      await p.click('#pick');
      A.ok(await p.isDisabled('#scanSave'), 'salvar habilitado com lista vazia');
    }),
  'apagar refeicao e desfazer': () =>
    com({}, async p => {
      await p.click('#menu [data-eat="2"]');
      await p.click('#meals [data-del]');
      A.ok(
        (await p.textContent('#meals')).includes('Nenhuma refeição anotada'),
        'refeicao nao foi apagada',
      );
      A.equal(
        (await p.dados()).docs &&
          Object.values((await p.dados()).docs).filter(v => v.type == 'meal').length,
        0,
      );
      await p.click('#toast button');
      A.equal(await p.locator('#meals [data-del]').count(), 1, 'desfazer nao restaurou');
      A.equal(Object.values((await p.dados()).docs).filter(v => v.type == 'meal').length, 1);
    }),
  'cardapio: Trocar muda a sugestao': () =>
    com({}, async p => {
      const a = await p.textContent('#menu article:nth-child(1) > p');
      await p.mais();
      await p.click('#menu [data-swap="0"]');
      const b = await p.textContent('#menu article:nth-child(1) > p');
      A.notEqual(a, b, 'Trocar nao mudou');
    }),
  'cardapio: gasto eco prioriza preco Barato': () =>
    com({ prof: { gasto: 'eco' } }, async p => {
      const precos = await p.$$eval('#menu span.nv', els => els.map(e => e.textContent));
      A.ok(precos.filter(x => x.startsWith('Barato')).length >= 3, 'precos: ' + precos.join(' | '));
    }),
  'cardapio: vegetariana sem carne em todas as sugestoes': () =>
    com({ prof: { dieta: ['v'] } }, async p => {
      const n = await todos(p);
      A.ok(n.flat().length > 8, 'poucas opcoes: ' + n.length);
      const m = n.filter(x => MEATS.test(x));
      A.deepEqual(m, [], 'carne na vegetariana: ' + m.join(' | '));
    }),
  'cardapio: vegana sem origem animal': () =>
    com({ prof: { dieta: ['e'] } }, async p => {
      const n = await todos(p);
      A.ok(n.length > 4, 'poucas opcoes: ' + n.length);
      const m = n.filter(
        x => MEATS.test(x) || /leite|ovo|queijo|iogurte|mussarela|omelete|mel\b/i.test(x),
      );
      A.deepEqual(m, [], 'origem animal na vegana: ' + m.join(' | '));
    }),
  'cardapio: sem gluten sem pao, macarrao ou sanduiche': () =>
    com({ prof: { dieta: ['g'] } }, async p => {
      const n = await todos(p);
      const m = n.filter(x => /pão|macarrão|sanduíche|mingau|aveia|bolo|pizza/i.test(x));
      A.deepEqual(m, [], 'gluten: ' + m.join(' | '));
    }),
  'cardapio: sem lactose sem leite, queijo ou iogurte': () =>
    com({ prof: { dieta: ['l'] } }, async p => {
      const n = await todos(p);
      const m = n.filter(x => /leite|queijo|iogurte|mussarela|manteiga/i.test(x));
      A.deepEqual(m, [], 'lactose: ' + m.join(' | '));
    }),
  'cardapio: alimento que nao gosta (ovo:-1) nao aparece': () =>
    com({ prof: { food: { ovo: -1 } } }, async p => {
      const n = await todos(p);
      const m = n.filter(x => /ovo/i.test(x));
      A.deepEqual(m, [], 'ovo na sugestao: ' + m.join(' | '));
    }),
  'foto: sucesso mostra itens, totais e salva refeicao': () =>
    comIA({}, async p => {
      await foto(p, OK);
      await p.waitForSelector('#scanSave:not([disabled])');
      A.ok((await p.textContent('#scan')).includes('Encontrei no prato'));
      A.equal(await p.locator('#scan .item').count(), 2);
      const t = await p.textContent('#scan');
      A.ok(t.includes('215 kcal'), 'total kcal');
      A.ok(t.includes('7 g de proteína'), 'total proteina');
      const ai = await p.evaluate(() => window.__ai);
      A.equal(ai.length, 1);
      A.ok(ai[0].imgs == 1 && ai[0].tam > 0, 'foto nao foi enviada: ' + JSON.stringify(ai));
      await p.click('#scanSave');
      A.equal(await p.textContent('#meals h3'), 'Almoço');
      A.ok((await p.textContent('#meals')).includes('215'), 'total na refeicao');
    }),
  'foto: prato sem comida mostra aviso e nao salva': () =>
    comIA({}, async p => {
      await foto(p, { comida: false, itens: [], dica: '' });
      await p.waitForSelector('#scan [role=alert]');
      A.ok((await p.textContent('#scan [role=alert]')).includes('Não identifiquei comida'));
      A.equal(await p.locator('#scanSave').count(), 0);
    }),
  'foto: erro da IA mostra mensagem generica': () =>
    comIA({}, async p => {
      await foto(p, { throwMsg: 'falha de rede' });
      await p.waitForSelector('#scan [role=alert]');
      A.equal(
        await p.textContent('#scan [role=alert]'),
        'A análise falhou. Confira a conexão e tente de novo.',
      );
      A.equal(
        Object.keys((await p.dados()).docs || {}).filter(k => k.startsWith('ref-')).length,
        0,
      );
    }),
  'foto: limite diario (cota) mostra o motivo': () =>
    comIA({}, async p => {
      await foto(p, { throwCode: 'cota' });
      await p.waitForSelector('#scan [role=alert]');
      A.ok((await p.textContent('#scan [role=alert]')).includes('limite gratuito'));
    }),
  'foto: nome com HTML nao executa e aparece como texto': () =>
    comIA({}, async p => {
      await foto(p, {
        comida: true,
        itens: [
          { nome: '<img src=x onerror="window.__xss=1">', gramas: 100, kcal: 50, proteina: 2 },
        ],
        dica: '<img src=y onerror="window.__xss=2">',
      });
      await p.waitForSelector('#scanSave:not([disabled])');
      await p.waitForTimeout(100);
      A.equal(await p.evaluate(() => window.__xss), undefined, 'XSS executou');
      A.equal(await p.locator('#scan img').count(), 1, 'img injetada no painel');
      A.ok(
        (await p.textContent('#scan')).includes('<img src=x'),
        'nome deveria aparecer como texto',
      );
      await p.click('#scanSave');
      await p.waitForTimeout(100);
      A.equal(await p.evaluate(() => window.__xss), undefined, 'XSS executou ao salvar');
      A.equal(await p.locator('#meals img').count(), 0, 'img injetada na lista');
    }),
  'foto: sem IA disponivel desabilita a analise': () =>
    com({ http: false }, async p => {
      await p.setInputFiles('#gal', __dirname + '/foto.png');
      await p.waitForSelector('#scan');
      await p.waitForTimeout(200);
      A.ok(await p.isDisabled('#scanGo'), 'analisar habilitado sem IA');
      A.ok((await p.textContent('#scan')).includes('A análise automática não está disponível'));
    }),
  'texto: descrever o prato sem foto usa a IA': () =>
    comIA({}, async p => {
      await p.evaluate(
        x => {
          window.__resp = x;
        },
        {
          comida: true,
          itens: [{ nome: 'Frango grelhado', gramas: 120, kcal: 190, proteina: 36 }],
          dica: '',
        },
      );
      await p.click('#noPhoto');
      await p.fill('#scanTxt', 'frango e um pouco de arroz');
      await p.click('#scanGo');
      await p.waitForSelector('#scanSave:not([disabled])');
      // 159 kcal por 100 g na TACO; a IA tinha dito 190
      A.ok((await p.textContent('#scan')).includes('191 kcal'));
    }),
  'virada do dia zera os totais e as refeicoes de hoje': () =>
    com({ agora: '2026-12-23T23:50' }, async p => {
      await p.click('#menu [data-eat="1"]');
      A.ok(!(await p.isHidden('#meals h3')));
      await p.clock.setSystemTime(new Date('2026-12-24T00:10:00-03:00'));
      await p.clock.fastForward(31000);
      await p.waitForTimeout(100);
      A.ok(
        (await p.textContent('#meals')).includes('Nenhuma refeição anotada'),
        'refeicao de ontem ainda aparece',
      );
      (A.ok(
        soNum(await p.innerText('#nut')).includes('Calorias0de2850kcal'),
        'totais nao zeraram: ' + (await p.innerText('#nut')),
      ),
        A.equal(await p.textContent('#waterTxt'), '0 copos de 250 ml, de uma meta de 11.'));
    }),
  'recarregar mantem agua e refeicoes': () =>
    com({ http: true }, async p => {
      await p.click('#wPlus');
      await p.click('#wPlus');
      await p.click('#menu [data-eat="0"]');
      await p.waitForTimeout(300);
      /* prato com leite também soma água: vale o que a tela mostrava antes de recarregar */
      const antes = await p.textContent('#waterTxt');
      A.ok(parseFloat(antes.replace(',', '.')) >= 2, antes);
      await p.reload();
      await p.waitForTimeout(300);
      A.equal(await p.textContent('#waterTxt'), antes);
      A.equal(await p.locator('#meals h3').count(), 1);
    }),
  'largura 320: sem rolagem horizontal (com menu e com painel de foto)': () =>
    com({ largura: 320 }, async p => {
      const over = () =>
        p.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      A.ok((await over()) <= 0, 'rolagem horizontal inicial: ' + (await over()));
      await p.click('#pick');
      await p.waitForTimeout(100);
      A.ok((await over()) <= 0, 'rolagem horizontal com painel: ' + (await over()));
    }),
  'perfil: meta propria abaixo do minimo e recusada': () =>
    com({ aba: 'perfil', prof: {} }, async p => {
      await p.click('summary:text-is("Comida")');
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '1000');
      await p.click('button[type=submit]');
      await p.waitForSelector('#fErr:not([hidden])');
      A.ok(
        (await p.textContent('#fErr')).includes('entre 1500 e 6000'),
        await p.textContent('#fErr'),
      );
      const pr = (await p.dados()).prof;
      A.notEqual(pr.meta, 'eu', 'meta propria salva mesmo com erro');
      A.notEqual(pr.mkcal, '1000', 'mkcal invalido salvo');
    }),
  'perfil: meta propria salva e aparece na dieta': () =>
    com({ aba: 'perfil', prof: {} }, async p => {
      await p.click('summary:text-is("Comida")');
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '1800');
      await p.fill('#mprot', '120');
      await p.click('button[type=submit]');
      await p.waitForTimeout(150);
      await p.evaluate(() => {
        location.hash = 'dieta';
      });
      await p.waitForTimeout(150);
      const t = soNum(await p.innerText('#nut'));
      A.ok(t.includes('de1800kcal'), t);
      A.ok(t.includes('de120g'), t);
    }),
});
