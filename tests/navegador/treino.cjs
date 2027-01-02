const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// helpers
const q = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const nomes = p =>
  p.evaluate(() => [...document.querySelectorAll('#exList h3')].map(h => h.textContent));
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const ops = p => p.evaluate(() => document.getElementById('dlg').open);
const pronto = p =>
  p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const txtVisivel = p => p.evaluate(() => document.getElementById('play').textContent);
const steps = p => q(p, '#play h2');
const desc = p => q(p, '#play .in p');
const relogio = p => q(p, '#clk');
const fazer = p =>
  p.evaluate(() => document.querySelector('#week [aria-pressed="true"]')?.dataset.wd);

// t: abre contexto, roda o teste, fecha o contexto e confere erros JS
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  // a comemoração de conquista cobre a tela: fecha, como a pessoa faria
  await p.addLocatorHandler(p.locator('#festaFechar'), () =>
    p.evaluate(() => document.getElementById('festa')?.close()),
  );
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
// Pessoa de referência: 2026-12-23 é quarta (dia B de força). Segunda (1) = treino A, terça (2) = caminhada, domingo (0) = descanso.

// n semanas anteriores com treino (uma por semana, sem contar a atual)
const semanas = n => {
  const d = {};
  for (let k = 1; k <= n; k++) {
    const dia = new Date(Date.UTC(2026, 11, 21 - 7 * k)).toISOString().slice(0, 10);
    d['treino-' + dia] = {
      type: 'treino',
      date: dia,
      kind: 'forca',
      min: 30,
      ids: ['panturrilha'],
      at: 1,
      fb: 'bom',
    };
  }
  return d;
};
rodar({
  '00 antes da série 1 de outro exercício o descanso não pergunta nada': t(
    { prof: { local: 'academia' } },
    async p => {
      await p.evaluate(() => play(['puxada', 'remada'], today()));
      let visto = 0;
      for (let i = 0; i < 40 && !visto; i++) {
        await p.evaluate(() => document.querySelector('#nx, #play .btn')?.click());
        await p.clock.runFor(300);
        if (/Remada.*série 1 de/.test(await txtVisivel(p))) {
          visto = 1;
          A.equal(await p.$('#sRir'), null);
          A.equal(await p.$('#sUsado'), null);
        }
      }
      A.equal(visto, 1);
    },
  ),
  '00 no alongamento não há pergunta': t({ prof: { local: 'academia' } }, async p => {
    await p.evaluate(() => play(['puxada'], today()));
    let alongando = 0;
    for (let i = 0; i < 30 && (await p.$('#nx')); i++) {
      if (/Alongamento \d/.test(await txtVisivel(p))) {
        alongando++;
        A.equal(await p.$('#sRir'), null);
        A.equal(await p.$('#sUsado'), null);
      }
      await p.evaluate(() => document.querySelector('#nx').click());
      await p.clock.runFor(300);
    }
    A.ok(alongando > 0);
  }),
  '00 sem peso, o iniciante também diz quantas repetições sobraram': t(
    { prof: { nivel: 'ini' } },
    async p => {
      await p.evaluate(() => play(['parede'], today()));
      for (let i = 0; i < 20 && !(await p.$('#sRir')); i++) {
        await p.evaluate(() => document.querySelector('#nx, #play .btn')?.click());
        await p.clock.runFor(300);
      }
      A.match(await txtVisivel(p), /série 2 de/);
      A.equal(await p.$('#sUsado'), null);
    },
  ),
  '00 descanso pergunta o peso usado e guarda o que a pessoa digitar': t(
    { prof: { local: 'academia' } },
    async p => {
      for (const id of ['puxada', 'extensora', 'flexora']) {
        await p.evaluate(id => play([id], today()), id);
        for (let i = 0; i < 20 && !(await p.$('#sUsado')); i++) {
          await p.evaluate(() => document.querySelector('#nx, #play .btn')?.click());
          await p.clock.runFor(300);
        }
        await p.fill('#sUsado', '33');
        await p.evaluate(() => document.querySelector('#nx').click());
        const d = await p.dados();
        const carga = Object.values(d.docs).find(x => x.type == 'carga' && x.id == id);
        A.equal(carga?.kg, 33, id);
        await p.evaluate(() => sairDoGuiado());
      }
    },
  ),
  '01 troca de dia: segunda força A, terça caminhada, domingo descanso': t({}, async p => {
    A.equal(await q(p, '#exTitle'), 'Hoje é dia de força, treino B');
    await p.click('[data-wd="1"]');
    A.equal(await q(p, '#exTitle'), 'Segunda é dia de força, treino A');
    await p.click('[data-wd="2"]');
    A.equal(await q(p, '#exTitle'), 'Terça é dia de caminhada');
    await p.click('[data-wd="0"]');
    A.equal(await q(p, '#exTitle'), 'Domingo é dia de descanso');
    A.equal(await p.locator('#go').count(), 0);
    A.equal(await p.locator('#mark').count(), 0);
  }),
  '02 troca de dia marca o dia escolhido (aria-pressed) e mostra o botão certo': t({}, async p => {
    await p.click('[data-wd="5"]');
    A.equal(await fazer(p), '5');
    A.equal(await p.getAttribute('[data-wd="5"]', 'aria-pressed'), 'true');
    A.equal(await p.getAttribute('[data-wd="3"]', 'aria-pressed'), 'false');
  }),
  '03 sexta (futura) não mostra Começar nem Já fiz': t({}, async p => {
    await p.click('[data-wd="5"]');
    A.equal(await p.locator('#go').count(), 0);
    A.equal(await p.locator('#mark').count(), 0);
    A.equal(await q(p, '#exTitle'), 'Sexta é dia de força, treino A');
  }),
  '04 lugar: aparece só com local ambos e troca a lista (academia tem leg press/supino)':
    async () => {
      const c = await abrir({ prof: { local: 'ambos', acad: ['1'] } });
      try {
        A.equal(await c.isVisible('#lug'), true, 'hoje é treino: lugar deveria aparecer');
        await c.click('[data-wd="1"]');
        A.equal(await c.isVisible('#lug'), true);
        A.equal(
          await c.isChecked('input[name=lugar][value=academia]'),
          true,
          'segunda marcada como academia',
        );
        A.ok(
          (await nomes(c)).includes('Leg press'),
          'lista de academia sem Leg press: ' + (await nomes(c)),
        );
        await c.click('label:has(input[value=casa])');
        A.ok(
          (await nomes(c)).includes('Agachamento'),
          'casa não traz agachamento: ' + (await nomes(c)),
        );
        A.ok(!(await nomes(c)).includes('Leg press'));
        A.deepEqual(c.erros, []);
      } finally {
        await c.context().close();
      }
    },
  '05 lugar: local casa esconde a escolha de lugar': t({ prof: { local: 'casa' } }, async p => {
    A.equal(await p.isVisible('#lug'), false);
  }),
  '06 abrir exercício mostra passos, erro comum e figura com nome': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('details[data-ex="agachamento"] summary');
    A.equal(await p.getAttribute('details[data-ex="agachamento"]', 'open'), '');
    A.match(await q(p, 'details[data-ex="agachamento"] .how'), /Joelhos caindo para dentro/);
    A.equal(
      await p.getAttribute('details[data-ex="agachamento"] svg.fig', 'aria-label'),
      'Figura demonstrando: Agachamento',
    );
  }),
  '07b boneco gira por toque, arrasto e setas': t({}, async p => {
    await p.locator('#exList summary').first().click();
    const f = p.locator('#exList details[open] svg.fig'),
      giro = async () => +((await f.getAttribute('data-giro')) ?? 30);
    await f.click();
    A.ok((await giro()) > 30, 'toque não girou');
    const antes = await giro(),
      x = await f.boundingBox();
    await p.mouse.move(x.x + 40, x.y + 80);
    await p.mouse.down();
    await p.mouse.move(x.x + 90, x.y + 80, { steps: 5 });
    await p.mouse.up();
    A.equal(await giro(), (antes + 60) % 360, 'arrasto não girou');
    await f.press('ArrowLeft');
    A.equal(await giro(), (antes + 30) % 360, 'seta não girou');
    const v = await giro();
    await f.press('Enter');
    A.notEqual(await giro(), v, 'Enter não trocou a vista');
    A.match(await f.getAttribute('aria-description'), /Vista em \d+ graus/);
    A.deepEqual(p.erros, []);
  }),
  '07 figuras animadas: a figura do topo muda com o tempo': t({}, async p => {
    const a = await p.evaluate(() => document.getElementById('heroFig').innerHTML);
    await p.clock.fastForward(900);
    await p.waitForTimeout(50);
    const b = await p.evaluate(() => document.getElementById('heroFig').innerHTML);
    A.notEqual(a, b, 'figura não se mexeu');
  }),
  '08 trocar por mais difícil e voltar (agachamento -> goblet -> agachamento)': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('details[data-ex="agachamento"] summary');
    await p.trocar();
    await p.click('details[data-ex="agachamento"] button[data-para="goblet"]');
    A.equal(
      await p.locator('details[data-ex="agachamento"]').count(),
      0,
      'agachamento ainda na lista',
    );
    A.equal(await p.getAttribute('details[data-ex="goblet"]', 'open'), '');
    A.match(await q(p, '#toast'), /agachamento com peso/);
    await p.trocar();
    await p.click('details[data-ex="goblet"] button[data-para="agachamento"]');
    A.equal(await p.locator('details[data-ex="goblet"]').count(), 0);
    A.equal(await p.getAttribute('details[data-ex="agachamento"]', 'open'), '');
  }),
  '09 níveis: rótulo Fácil/Médio certo por exercício': t({}, async p => {
    await p.click('[data-wd="1"]');
    A.equal(await q(p, 'details[data-ex="agachamento"] .nv'), 'Médio');
    A.equal(await q(p, 'details[data-ex="panturrilha"] .nv'), 'Fácil');
    A.equal(await q(p, 'details[data-ex="prancha"] .nv'), 'Médio');
  }),
  '10 Já fiz registra o treino, mostra Feito e atualiza o contador': t({}, async p => {
    await p.click('#mark');
    A.equal(await dlgAberto(p), true, 'dialog de como foi não abriu');
    A.match(await q(p, '#play h1'), /Como foi/);
    await p.click('[data-fb="bom"]');
    const d = (await p.dados()).docs['treino-2026-12-23'];
    A.ok(d, 'treino não salvo');
    A.equal(d.kind, 'forca');
    A.equal(d.fb, 'bom');
    A.equal(d.ids.length, 7); // ganhar músculo: mais rosca e ombro lateral
    await p.waitForTimeout(50);
    A.equal(await dlgAberto(p), false, 'dialog continua aberto');
    A.equal(await q(p, '#exTitle'), 'Feito por hoje');
    A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
    A.equal(await p.locator('#unmark').count(), 1);
  }),
  '11 Desmarcar remove o registro e volta o botão Começar': t({}, async p => {
    await p.click('#mark');
    await p.click('[data-fb="facil"]');
    await p.click('#unmark');
    A.equal((await p.dados()).docs['treino-2026-12-23'], undefined);
    A.equal(await p.locator('#go').count(), 1);
    A.equal(await q(p, '#weekSum'), '0 de 6 treinos feitos');
  }),
  '12 treino guiado completo: aquecimento, séries, descanso, alongamento e registro': t(
    {},
    async p => {
      await p.click('#go');
      A.equal(await dlgAberto(p), true);
      A.equal(await steps(p), 'Marcha no lugar');
      A.equal(await desc(p), 'Aqueça por 3 minutos.');
      const vistos = new Set();
      let n = 0;
      while (n < 80 && !(await txtVisivel(p)).includes('Como foi')) {
        vistos.add((await steps(p)) || '');
        await p.click('#nx');
        n++;
      }
      A.ok(n >= 40 && n <= 50, 'passos ' + n);
      A.ok(vistos.has('Descanse'), 'sem descanso');
      A.ok(vistos.has('Abrir o peito em pé'), 'sem alongamento final');
      const d = (await p.dados()).docs['treino-2026-12-23'];
      A.equal(d.kind, 'forca');
      A.ok(d.min >= 1);
      A.equal(d.fb, undefined, 'não deveria ter feedback antes da resposta');
    },
  ),
  '13 cronômetro chega a 0 sozinho e avança para o próximo passo': t({}, async p => {
    await p.click('#go');
    A.equal(await relogio(p), '3:00');
    await p.clock.fastForward(181000);
    await p.waitForTimeout(30);
    A.notEqual(await steps(p), 'Marcha no lugar', 'aquecimento não avançou sozinho');
    A.match(await desc(p), /Série leve para preparar: 6 repetições, devagar/);
  }),
  '14 pausar congela o cronômetro e continuar retoma': t({}, async p => {
    await p.click('#go');
    await p.clock.fastForward(5000);
    await p.click('#ps');
    A.equal(await q(p, '#ps'), 'Continuar');
    const a = await relogio(p);
    await p.clock.fastForward(10000);
    A.equal(await relogio(p), a, 'contou com o cronômetro pausado');
    await p.click('#ps');
    A.equal(await q(p, '#ps'), 'Pausar');
    await p.clock.fastForward(3000);
    A.notEqual(await relogio(p), a, 'não voltou a contar');
    A.equal(await steps(p), 'Marcha no lugar');
  }),
  '15 Voltar retorna ao passo anterior': t({}, async p => {
    await p.click('#go');
    await p.click('#nx');
    A.match(await desc(p), /Série leve para preparar/);
    await p.click('#bk');
    A.equal(await steps(p), 'Marcha no lugar');
    A.equal(await desc(p), 'Aqueça por 3 minutos.');
  }),
  '16 descanso tem contagem de 1 minuto e avança sozinho para a série 2': t({}, async p => {
    await p.click('#go');
    await p.click('#nx');
    await p.click('#nx');
    A.equal(await steps(p), 'Descanse', 'antes da série deveria haver descanso de 30 s');
    A.equal(await relogio(p), '0:30');
    await p.clock.fastForward(31000);
    await p.waitForTimeout(30);
    A.match(await desc(p), /Série 1 de 3: 12 repetições/);
    await p.click('#nx');
    A.equal(await steps(p), 'Descanse');
    A.equal(await relogio(p), '1:00');
    await p.clock.fastForward(61000);
    await p.waitForTimeout(30);
    A.match(await desc(p), /Série 2 de 3: 12 repetições/);
  }),
  '17 Sair no meio do treino fecha e não registra nada': t({}, async p => {
    await p.click('#go');
    await p.click('#nx');
    await p.click('#quit');
    A.equal(await dlgAberto(p), false);
    await p.clock.fastForward(200000);
    await p.waitForTimeout(30);
    A.equal((await p.dados()).docs['treino-2026-12-23'], undefined, 'Sair registrou treino');
    A.equal(await q(p, '#weekSum'), '0 de 6 treinos feitos');
  }),
  '18 Escape no treino guiado fecha, para o cronômetro e não registra': t({}, async p => {
    await p.click('#go');
    await p.clock.fastForward(4000);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(30);
    A.equal(await dlgAberto(p), false, 'Escape não fechou');
    await p.clock.fastForward(200000);
    await p.waitForTimeout(30);
    A.equal((await p.dados()).docs['treino-2026-12-23'], undefined, 'Escape registrou treino');
  }),
  '19 Escape na checagem antes do treino (pressão alta) não inicia o treino': t(
    { prof: { doe: ['has'] } },
    async p => {
      await p.click('#go');
      A.equal(await dlgAberto(p), true);
      A.match(await q(p, '#play h2'), /Antes de começar/);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(30);
      A.equal(await dlgAberto(p), false);
      A.equal((await p.dados()).docs['treino-2026-12-23'], undefined);
      A.equal(await p.locator('#play #pc').count(), 1, 'checagem sumiu');
    },
  ),
  '20 dias de caminhada: Anotar caminhada grava minutos do plano e conta na semana': t(
    {},
    async p => {
      await p.click('[data-wd="2"]');
      A.equal(await p.textContent('#mark'), 'Anotar caminhada');
      await p.click('#mark');
      await p.click('[data-fb="bom"]');
      const d = (await p.dados()).docs['treino-2026-12-22'];
      A.equal(d.kind, 'caminhada');
      A.equal(d.min, 50, 'minutos');
      A.deepEqual(d.ids, ['caminhada']);
      A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
      A.equal(await q(p, '#exTitle'), 'Feito na terça');
    },
  ),
  '21 dia de descanso não tem botões de treino e o texto é de relaxar': t({}, async p => {
    await p.click('[data-wd="0"]');
    A.equal(await p.locator('#exBtns #go, #exBtns #mark').count(), 0);
    A.equal(await q(p, '#listTitle'), 'Para relaxar');
    A.match(await q(p, '#exSub'), /recupera no descanso/);
  }),
  '22 contador da semana conta dias passados feitos (segunda + quarta = 2 de 6)': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#mark');
    await p.click('[data-fb="bom"]');
    A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
    await p.click('[data-wd="3"]');
    await p.click('#mark');
    await p.click('[data-fb="bom"]');
    A.equal(await q(p, '#weekSum'), '2 de 6 treinos feitos');
    A.equal(await p.getAttribute('[data-wd="1"]', 'aria-label').then(s => /feito/.test(s)), true);
  }),
  '23 perfil iniciante: cadeira no lugar do agachamento e 2 séries de 10': t(
    { prof: { nivel: 'ini' } },
    async p => {
      await p.click('[data-wd="3"]');
      A.ok((await nomes(p)).includes('Sentar e levantar da cadeira'), (await nomes(p)) + '');
      A.ok(!(await nomes(p)).includes('Agachamento'));
      await p.click('#go');
      await p.click('#nx');
      A.match(await desc(p), /Série leve para preparar: 5 repetições, devagar/);
      await p.click('#nx');
      await p.click('#nx');
      A.match(await desc(p), /Série 1 de 2: 10 repetições/);
      A.match(await q(p, '#facts'), /Começam em 2 por exercício/);
    },
  ),
  '24 perfil avançado: agachamento com peso, 4 séries de 12': t(
    { prof: { nivel: 'adv' } },
    async p => {
      await p.click('[data-wd="1"]');
      A.ok((await nomes(p)).includes('Agachamento com peso'), 'lista: ' + (await nomes(p)));
      await p.click('#go');
      await p.click('#nx');
      A.match(await desc(p), /Série leve para preparar: 6 repetições, com metade da carga/);
      await p.click('#nx');
      await p.click('#nx');
      A.match(await desc(p), /Série 1 de 4: 12 repetições/);
    },
  ),
  '25 joelho: nenhum agachamento, goblet, afundo ou leg press em casa ou academia, em todos os níveis e dias':
    async () => {
      for (const nivel of ['ini', 'int', 'adv'])
        for (const local of ['casa', 'academia']) {
          const p = await abrir({ prof: { nivel, lim: ['joelho'], local, acad: ['1', '3', '5'] } });
          try {
            for (const d of [1, 3, 5]) {
              await p.click(`[data-wd="${d}"]`);
              const n = await nomes(p);
              for (const ruim of [
                'Agachamento',
                'Agachamento com peso',
                'Afundo para trás',
                'Leg press',
              ])
                A.ok(!n.includes(ruim), `${nivel}/${local}/dia ${d} tem ${ruim}: ${n}`);
              A.ok(n.length >= 5, 'poucos exercícios');
            }
            A.match(await q(p, '#exSub'), /poupar os joelhos/);
            A.deepEqual(p.erros, []);
          } finally {
            await p.context().close();
          }
        }
    },
  '26 joelho: exercício de cadeira não oferece troca mais difícil para agachamento': t(
    { prof: { lim: ['joelho'] } },
    async p => {
      await p.click('[data-wd="1"]');
      await p.click('details[data-ex="cadeira"] summary');
      const ids = await p
        .locator('details[data-ex="cadeira"] button[data-para]')
        .evaluateAll(l => l.map(b => b.dataset.para));
      /* panturrilha sentado não usa o joelho e pode ser oferecida */
      A.deepEqual(
        ids.filter(id => id != 'pantsentado'),
        [],
        'ofereceu troca proibida',
      );
    },
  ),
  '27 pessoa nova (sem perfil): abre, mostra plano padrão e pede ajuste de perfil': t(
    { prof: null },
    async p => {
      A.ok((await q(p, '#exTitle')).length > 5);
      A.match(await q(p, '#facts'), /segunda, quarta, sexta/);
      A.equal(await p.locator('#exBtns a[href="#perfil"]').count(), 1, 'falta Ajustar para mim');
      A.equal(await p.locator('#go').count(), 1);
    },
  ),
  '28 perfil com idade não mostra Ajustar para mim': t({}, async p => {
    A.equal(await p.locator('#exBtns a[href="#perfil"]').count(), 0);
  }),
  '29 recarregar a página mantém o treino registrado': t({ http: true }, async p => {
    await p.click('#mark');
    await p.click('[data-fb="bom"]');
    await p.reload();
    await p.waitForTimeout(200);
    A.equal(await q(p, '#exTitle'), 'Feito por hoje');
    A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
    A.equal((await p.dados()).docs['treino-2026-12-23'].fb, 'bom');
  }),
  '30 dois treinos fáceis seguidos evoluem o exercício (3 x 14 repetições)': t(
    {
      docs: {
        'treino-2026-12-14': {
          type: 'treino',
          date: '2026-12-14',
          kind: 'forca',
          min: 30,
          ids: ['agachamento', 'joelhos', 'remada', 'panturrilha', 'prancha'],
          at: 1,
          fb: 'facil',
        },
        'treino-2026-12-21': {
          type: 'treino',
          date: '2026-12-21',
          kind: 'forca',
          min: 30,
          ids: ['agachamento', 'joelhos', 'remada', 'panturrilha', 'prancha'],
          at: 2,
          fb: 'facil',
        },
      },
    },
    async p => {
      await p.click('[data-wd="1"]');
      A.match(await q(p, 'details[data-ex="agachamento"] .dose'), /3 × 14/);
      A.match(await q(p, 'details[data-ex="agachamento"] summary'), /Evoluiu/);
    },
  ),
  '31 registrar dor marca o exercício e mostra aviso no próximo acesso': t({}, async p => {
    await p.click('#mark');
    await p.click('[data-fb="dor"]');
    await p.check('#play input[value="ponte"]');
    await p.click('#dorOk');
    await p.waitForTimeout(30);
    A.match(await q(p, '#toast'), /Vamos aliviar esse exercício/);
    A.match(await q(p, 'details[data-ex="ponte"]'), /Você sentiu dor neste exercício/);
    const d = (await p.dados()).docs['treino-2026-12-23'];
    A.equal(d.fb, 'dor');
    A.deepEqual(d.dor, ['ponte']);
  }),
  '37 senti dor sem marcar nenhum exercício não deve registrar dor nem prometer alívio': t(
    {},
    async p => {
      await p.click('#mark');
      await p.click('[data-fb="dor"]');
      A.equal(await p.isDisabled('#dorOk'), true);
      A.equal((await p.dados()).docs['treino-2026-12-23'].fb, undefined);
    },
  ),
  '32 layout 320px sem rolagem horizontal (exercício e treino guiado)': t(
    { largura: 320 },
    async p => {
      A.ok(await pronto(p), 'rolagem horizontal na aba');
      await p.click('details[data-ex="ponte"] summary').catch(() => {});
      await p.click('#go');
      A.ok(await pronto(p), 'rolagem no treino');
    },
  ),
  '33 layout 390px sem rolagem horizontal': t({ largura: 390 }, async p => {
    A.ok(await pronto(p));
    await p.click('[data-wd="1"]');
    A.ok(await pronto(p));
  }),
  '34 layout 820px sem rolagem horizontal': t({ largura: 820 }, async p => {
    A.ok(await pronto(p));
    await p.click('details[data-ex="agachamento"] summary').catch(() => {});
    A.ok(await pronto(p));
  }),
  '35 layout 1200px sem rolagem horizontal': t({ largura: 1200 }, async p => {
    A.ok(await pronto(p));
    await p.click('[data-wd="1"]');
    A.ok(await pronto(p));
  }),
  '36 sem erros JS navegando todos os dias e abrindo treino e registro': t({}, async p => {
    for (const d of [0, 1, 2, 3, 4, 5, 6]) {
      await p.click(`[data-wd="${d}"]`);
      if (await p.locator('#go').count())
        await p
          .click('#go')
          .then(() => p.keyboard.press('Escape'))
          .catch(() => {});
      await p.waitForTimeout(20);
    }
    A.deepEqual(p.erros, []);
  }),
  'dor repetida em todo o treino: a lista nunca fica vazia nem repete exercício': async () => {
    const p0 = await abrir({});
    let ids;
    try {
      ids = await p0.evaluate(() =>
        [...document.querySelectorAll('[data-ex]')].map(e => e.dataset.ex),
      );
    } finally {
      await p0.context().close();
    }
    A.ok(ids.length > 0, 'treino padrão sem exercícios');
    const docs = {};
    for (const [i, d] of ['2026-12-19', '2026-12-20'].entries())
      docs['treino-' + d] = {
        type: 'treino',
        date: d,
        kind: 'forca',
        min: 30,
        ids,
        at: i + 1,
        fb: 'dor',
        dor: ids,
      };
    const p = await abrir({ docs });
    try {
      const got = await p.evaluate(() =>
        [...document.querySelectorAll('[data-ex]')].map(e => e.dataset.ex),
      );
      A.ok(got.length > 0, 'treino ficou vazio');
      A.equal(new Set(got).size, got.length, 'exercício repetido: ' + got.join(','));
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  },
  '37 série leve: botão próprio, sem câmera nem contagem e não entra no registro': t(
    {},
    async p => {
      await p.click('#go');
      await p.click('#nx');
      A.equal(await q(p, '#nx'), 'Concluí a série leve');
      A.equal(await p.locator('#cm').count(), 0, 'câmera na série leve');
      A.equal(await p.locator('#tr').count(), 1, 'sem Trocar ou pular na série leve');
      await p.click('#quit');
      A.equal(
        (await p.dados()).docs['treino-2026-12-23'],
        undefined,
        'série leve registrou treino',
      );
    },
  ),
  '38 iniciante: caminhada sobe 10 min por semana com treino, de 105 (sem histórico) até 150':
    async () => {
      for (const [n, esperado] of [
        [0, '105'],
        [3, '135'],
        [8, '150'],
      ]) {
        await t({ prof: { nivel: 'ini' }, docs: semanas(n) }, async p => {
          const f = await p.textContent('#facts');
          A.equal(f.match(/(\d+) minutos por semana/)?.[1], esperado, n + ' semanas: ' + f);
        })();
      }
    },
  '39 iniciante parado há mais de 21 dias: caminhada volta ao começo': t(
    {
      prof: { nivel: 'ini' },
      docs: {
        'treino-2026-10-05': {
          type: 'treino',
          date: '2026-10-05',
          kind: 'caminhada',
          min: 30,
          ids: ['caminhada'],
          at: Date.parse('2026-10-05T18:00'),
        },
      },
    },
    async p => {
      const f = await p.textContent('#facts');
      A.equal(f.match(/(\d+) minutos por semana/)?.[1], '105', f);
    },
  ),
  /* quarta (hoje) vem depois de terça, então não repete pernas */
  '40 dias seguidos de força: o segundo dia não repete pernas': t(
    { prof: { dias: [2, 3, 5] } },
    async p => {
      const nomes = () => p.$$eval('#exList h3', e => e.map(x => x.textContent));
      const perna = /Agachamento|Sentar e levantar|Ponte|Afundo|panturrilha|Levantamento/i;
      const quarta = await nomes();
      A.ok(quarta.length >= 3, quarta.join());
      A.ok(!quarta.some(n => perna.test(n)), quarta.join());
      A.match(await p.innerText('#listSub'), /pernas descansam/);
      await p.click('[data-wd="2"]');
      A.ok(
        (await nomes()).some(n => perna.test(n)),
        'terça sem pernas',
      );
      A.doesNotMatch(await p.innerText('#listSub'), /pernas descansam/);
    },
  ),
});
