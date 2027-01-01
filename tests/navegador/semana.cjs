// QA da seção Semana e lista de compras (aba DIETA). Uso: node tests/navegador/semana.cjs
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
const dias = p =>
  p.$$eval('#semDias details', ds =>
    ds.map(d => ({
      nome: d.querySelector('summary').textContent,
      itens: [...d.querySelectorAll('li')].map(l => l.textContent),
    })),
  );
const compras = p => p.$$eval('#compras li', ls => ls.map(l => l.textContent));
const todosTextos = async p => (await dias(p)).flatMap(d => d.itens).concat(await compras(p));
const MEATS = /frango|carne|peixe|atum|sardinha|bife|linguiça|lombo|moída|porco|picanha/i;
// ingredientes (ids do FOOD) que não podem aparecer quando o perfil evita ovo, leite, peixe, carne e glúten
const EVITADOS_EVITAR = [
  'ovo',
  'ovof',
  'leite',
  'iogurte',
  'queijo',
  'mussarela',
  'whey',
  'peixe',
  'atum',
  'sardinha',
  'carne',
  'moida',
  'porco',
  'linguica',
  'paof',
  'pao',
  'macarrao',
  'aveia',
];
const ingredientes = p =>
  p.evaluate(() => {
    const s = semana();
    return s.dias
      .flat()
      .concat(s.planos.flatMap(x => x.extras))
      .filter(Boolean)
      .flatMap(o => o.f);
  });

rodar({
  'semana varia o prato sem inchar a lista de compras': () =>
    com({}, async p => {
      const r = await p.evaluate(() => {
        const s = semana(),
          nomes = s.dias
            .flat()
            .filter(Boolean)
            .map(o => o.x[0]);
        return { pratos: new Set(nomes).size, itens: compras(s.dias, s.planos).length };
      });
      A.ok(r.pratos >= 24, `só ${r.pratos} pratos diferentes`);
      A.ok(r.itens <= 29, `lista com ${r.itens} itens`);
    }),
  'glp1 com enjoo: porção não cresce e os reforços são pequenos': () =>
    com({ prof: { rem: ['glp1'], gi: ['enjoo'] } }, async p => {
      const planos = await p.evaluate(() => semana().planos);
      A.ok(planos.every(x => x.f.every(v => v === 1)));
      A.ok(
        planos.some(x => x.extras.length > 0),
        'sem lanche pequeno para completar',
      );
      A.ok(planos.every(x => x.extras.every(e => e.x[1] <= 250)));
    }),
  'vegano sem glúten: proteína do dia chega a 70% da meta': () =>
    com({ prof: { dieta: ['e', 'g'], obj: 'saude' } }, async p => {
      const r = await p.evaluate(() => {
        const { dias, planos } = semana();
        const soma = l => l.reduce((a, o) => a + (o ? o.x[2] : 0), 0);
        return {
          meta: goals().p,
          prot: dias.map(
            (d, n) =>
              soma(
                d.map((o, i) => o && { x: o.x.map((v, c) => (c == 2 ? v * planos[n].f[i] : v)) }),
              ) + soma(planos[n].extras),
          ),
        };
      });
      A.ok(
        r.prot.every(x => x >= r.meta * 0.7),
        r.prot.join() + ' meta ' + r.meta,
      );
    }),
  'semana: 7 dias, hoje primeiro, e cada dia com as 4 refeicoes': () =>
    com({}, async p => {
      A.ok(await p.isVisible('#semSec'), '#semSec escondida');
      const d = await dias(p);
      A.equal(d.length, 7, 'dias: ' + d.length);
      A.equal(d[0].nome, 'Hoje');
      A.equal(d[1].nome, 'Quinta', '23/12/2026 é quarta, então o dia 2 é quinta');
      for (const x of d)
        for (const r of ['Café da manhã:', 'Almoço:', 'Lanche:', 'Jantar:'])
          A.ok(
            x.itens.some(t => t.startsWith(r)),
            x.nome + ' sem ' + r,
          );
      A.ok(
        (await p.textContent('#semSub')).startsWith('Compra de 23/12 a 29/12'),
        await p.textContent('#semSub'),
      );
      A.ok((await compras(p)).length > 5, 'lista de compras vazia');
      A.ok(/Custo estimado: R\$ /.test(await p.textContent('#semSub')));
    }),
  'semana: dia de hoje repete o cardapio da dieta (com trocas)': () =>
    com({}, async p => {
      await p.mais();
      await p.click('#menu [data-swap="1"]');
      await p.click('#trocarPrato [data-usar]');
      const menu = await p.$$eval('#menu article > p', ps => ps.map(x => x.textContent));
      const hoje = (await dias(p))[0].itens.map(t =>
        t.replace(/^[^:]+:\s*/, '').replace(/, porção [\d,]+×$/, ''),
      );
      A.deepEqual(
        hoje.slice(0, 4),
        menu,
        'semana hoje: ' + hoje.join(' | ') + ' != cardapio: ' + menu.join(' | '),
      );
    }),
  'semana: lista de compras bate com compras(dias,planos)': () =>
    com({}, async p => {
      const esperado = await p.evaluate(() => {
        const s = semana();
        return compras(s.dias, s.planos).map(([n, t]) => n + ': ' + t);
      });
      A.deepEqual(await compras(p), esperado);
    }),
  'semana: copiar lista grava o texto da lista': () =>
    com({}, async p => {
      await p.evaluate(() => {
        window.__clip = null;
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async t => {
              window.__clip = t;
            },
          },
        });
      });
      await p.click('#copiaLista');
      await p.waitForSelector('#toast:not([hidden])');
      A.equal(await p.textContent('#toast'), 'Lista copiada.');
      const esperado = ['Lista de compras (7 dias)', ...(await compras(p)).map(x => '- ' + x)].join(
        '\n',
      );
      A.equal(await p.evaluate(() => window.__clip), esperado);
    }),
  'semana: cada refeicao com a sua porcao, escrita na linha quando nao e 1': () =>
    com({}, async p => {
      const f = await p.evaluate(() => semana().planos.map(x => x.f));
      for (const v of f.flat()) A.ok(v >= 0.75 && v <= 1.5, 'fator fora de 0,75-1,5: ' + f);
      const marcadas = (await dias(p)).map(
        d => d.itens.filter(t => /porção [\d,]+×/.test(t)).length,
      );
      A.deepEqual(
        marcadas,
        f.map(l => l.filter(v => v != 1).length),
        'linhas com porcao: ' + marcadas + ' fatores: ' + f.join(' | '),
      );
    }),
  'reforco: lista bate com o plano e Comi isso registra Reforço': () =>
    com({}, async p => {
      // planos[0] é o plano de hoje (mesmo cálculo da dieta); MENU/plano não são acessíveis fora do script
      const n = await p.evaluate(() => semana().planos[0].extras.length);
      A.ok(n > 0, 'perfil de musculo deveria precisar de reforco');
      A.equal(await p.locator('#reforco [data-extra]').count(), n);
      const reforcos = (await dias(p))[0].itens.filter(t => t.startsWith('Reforço:')).length;
      A.equal(reforcos, n, 'semana hoje sem os reforcos');
      await p.click('#reforco [data-extra="0"]');
      A.ok((await p.textContent('#meals')).includes('Reforço'), 'reforco nao foi registrado');
      A.equal(await p.textContent('#meals h3'), 'Reforço');
    }),
  'evitar (ovo, leite, peixe, carne, gluten): nada aparece na semana nem na compra': () =>
    com({ prof: { evitar: 'ovo, leite, peixe, carne, glúten' } }, async p => {
      const t = await todosTextos(p);
      const ruins = t.filter(x =>
        /ovo|leite|peixe|atum|sardinha|carne|moída|linguiça|porco|pão|macarrão|aveia/i.test(x),
      );
      A.deepEqual(ruins, [], 'alimento evitado: ' + ruins.join(' | '));
      const ids = await ingredientes(p),
        prob = ids.filter(k => EVITADOS_EVITAR.includes(k));
      A.deepEqual(prob, [], 'ingredientes evitados: ' + prob.join(','));
      A.ok(ids.length > 10, 'quase nada sobrou para comer: ' + ids.length);
    }),
  'evitar: texto livre (berinjela) tira o prato que a contem': () =>
    com({ prof: { evitar: 'Berinjela' } }, async p => {
      const t = await todosTextos(p);
      A.deepEqual(
        t.filter(x => /berinjela/i.test(x)),
        [],
      );
    }),
  'dieta vegetariana: sem carne nem peixe na semana e na compra': () =>
    com({ prof: { dieta: ['v'] } }, async p => {
      const t = await todosTextos(p),
        m = t.filter(x => MEATS.test(x));
      A.deepEqual(m, [], 'carne na vegetariana: ' + m.join(' | '));
      A.ok((await dias(p)).every(d => d.itens.length >= 4));
    }),
  'dieta vegana e sem gluten: sem origem animal, trigo nem aveia': () =>
    com({ prof: { dieta: ['e', 'g'] } }, async p => {
      const t = await todosTextos(p);
      const animal = t.filter(
        x => MEATS.test(x) || /leite|ovo|queijo|iogurte|mussarela|omelete|whey|\bmel\b/i.test(x),
      );
      A.deepEqual(animal, [], 'origem animal: ' + animal.join(' | '));
      const gluten = t.filter(x => /pão|macarrão|sanduíche|mingau|aveia|bolo|pizza|paof/i.test(x));
      A.deepEqual(gluten, [], 'gluten: ' + gluten.join(' | '));
      const ids = await ingredientes(p),
        prob = ids.filter(k =>
          ['ovo', 'ovof', 'leite', 'paof', 'pao', 'macarrao', 'aveia', 'carne', 'frango'].includes(
            k,
          ),
        );
      A.deepEqual(prob, [], 'ingredientes proibidos: ' + prob.join(','));
    }),
  'orcamento: com valor folgado a semana cabe e o total respeita o limite': () =>
    com({ prof: { orc: '1000' } }, async p => {
      const s = await p.textContent('#semSub');
      A.ok(s.includes('Cabe no seu orçamento de R$ 1.000'), s);
      const total = await p.evaluate(() => semana().total);
      A.ok(total <= 1000, 'total ' + total + ' acima de 1000');
    }),
  'orcamento: valor baixo avisa que nao coube, sem esconder a semana': () =>
    com({ prof: { orc: '5' } }, async p => {
      const s = await p.textContent('#semSub');
      A.ok(s.includes('Passa do seu orçamento de R$ 5'), s);
      A.equal((await dias(p)).length, 7);
    }),
  'orcamento: sem valor pede para definir no perfil': () =>
    com({}, async p => {
      A.ok((await p.textContent('#semSub')).includes('Defina um orçamento no Perfil'));
    }),
  'custo: total da semana aparece formatado em reais e e positivo': () =>
    com({ prof: { orc: '1000' } }, async p => {
      const total = await p.evaluate(() => semana().total);
      A.ok(total > 0, 'total invalido: ' + total);
      const esperado =
        'Custo estimado: R$ ' + Math.round(total).toLocaleString('pt-BR') + ' na semana';
      A.ok(
        (await p.textContent('#semSub')).includes(esperado),
        'texto: ' + (await p.textContent('#semSub')) + ' | esperado: ' + esperado,
      );
    }),
  'nums:nao esconde kcal e multiplicador de porcao na semana': () =>
    com({ prof: { nums: 'nao' } }, async p => {
      A.ok(await p.isVisible('#semSec'), 'semana deveria aparecer sem numeros');
      const txt = (await p.textContent('#semSec')) + (await p.textContent('#reforco'));
      A.ok(
        !/kcal|g de proteína|\d×/.test(txt),
        'numero na semana: ' + (txt.match(/.{0,20}(kcal|g de proteína|\d×).{0,10}/) || [''])[0],
      );
      /* a porcao cresce pela referencia que nao aparece na tela */
      const f = await p.evaluate(() => semana().planos.some(x => x.f.some(v => v > 1)));
      A.ok(f, 'porcao deveria crescer mesmo sem numeros');
      A.ok((await compras(p)).length > 5);
    }),
  'doenca renal: secao de semana e cardapio escondidos': () =>
    com({ prof: { doe: ['renal'] } }, async p => {
      A.ok(!(await p.isVisible('#semSec')), '#semSec visivel com doenca renal');
      A.ok(!(await p.isVisible('#menuSec')), '#menuSec visivel com doenca renal');
      A.ok(!(await p.isVisible('#copiaLista')), 'botao copiar visivel');
    }),
  'compra: copiar fixa a lista, o app reabre igual e a semana acaba com a próxima compra': () =>
    com({ http: true }, async p => {
      A.ok(await p.isHidden('#refazLista'));
      await p.mais();
      await p.click('#menu [data-swap="1"]');
      await p.click('#trocarPrato [data-usar]');
      await p.click('#copiaLista');
      await p.waitForSelector('#refazLista:not([hidden])');
      const lista = await compras(p),
        hoje = (await dias(p))[0].itens;
      await p.reload();
      await p.waitForSelector('#compras li');
      A.deepEqual(await compras(p), lista, 'a lista mudou ao reabrir');
      A.deepEqual((await dias(p))[0].itens, hoje, 'a troca se perdeu ao reabrir');
      A.equal(await p.textContent('#proxCompra'), '');
      await p.clock.setFixedTime(new Date('2026-12-28T10:00:00-03:00'));
      await p.reload();
      await p.waitForSelector('#proxCompra [data-prox]');
      A.deepEqual(await compras(p), lista, 'a lista mudou durante a semana');
      A.equal((await dias(p)).length, 2);
      A.match(await p.textContent('#proxCompra'), /Próxima compra, de 30\/12 a 5\/1/);
      await p.clock.setFixedTime(new Date('2026-12-30T10:00:00-03:00'));
      await p.reload();
      await p.waitForSelector('#compras li');
      A.match(await p.textContent('#semSub'), /^Compra de 30\/12 a 5\/1/);
      A.match(await p.textContent('#proxCompra'), /O que mudou nesta compra/);
    }),
  'compra: refazer pede um segundo toque': () =>
    com({}, async p => {
      await p.click('#copiaLista');
      await p.click('#refazLista');
      A.equal(await p.textContent('#refazLista'), 'Toque de novo para refazer');
      await p.click('#refazLista');
      A.ok(await p.isHidden('#refazLista'));
      A.equal((await dias(p)).length, 7);
    }),
});
