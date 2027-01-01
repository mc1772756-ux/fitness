const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// helpers
const q = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const nomes = p =>
  p.evaluate(() => [...document.querySelectorAll('#exList h3')].map(h => h.textContent));
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const pronto = p =>
  p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const titulo = p => q(p, '#play h2');
const telaPlay = p => q(p, '#play');
const desc = p => q(p, '#play .in p');
const relogio = p => q(p, '#clk');
const addD = (d, n) =>
  new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const TREINO = ['agachamento', 'joelhos', 'remada', 'panturrilha', 'prancha'];
// treino de força registrado num dia (chave igual à do app)
const treino = (d, fb = 'bom', ids = TREINO, extra = {}) => ({
  ['treino-' + d]: {
    type: 'treino',
    date: d,
    kind: 'forca',
    min: 30,
    ids,
    at: Date.parse(d + 'T12:00:00Z'),
    fb,
    ...extra,
  },
});
// n semanas seguidas com 2 treinos cada (segunda e quarta), a partir de uma segunda-feira
const semanas = (ini, n, fb = 'bom') => {
  const o = {};
  for (let k = 0; k < n; k++) {
    const s = addD(ini, 7 * k);
    Object.assign(o, treino(s, fb), treino(addD(s, 2), fb));
  }
  return o;
};
const carga = (id, d, kg, reps) => ({
  ['carga-' + id + '-' + d]: {
    type: 'carga',
    id,
    date: d,
    at: Date.parse(d + 'T12:00:00Z'),
    kg,
    reps,
  },
});
// anda pelo treino guiado registrando o que aparece em cada passo, até a pergunta "Como foi?"
/* com pressão alta ou problema no coração o aquecimento não se pula: o relógio anda */
async function seguir(p) {
  if (await p.locator('#nx:visible:enabled').count()) return p.click('#nx');
  await p.clock.runFor(10000);
}
async function percorrer(p) {
  const passos = [];
  for (let n = 0; n < 150; n++) {
    if ((await telaPlay(p)).includes('Como foi')) return passos;
    passos.push({ h: await titulo(p), d: await desc(p), c: await relogio(p) });
    await seguir(p);
  }
  throw new Error('treino guiado não terminou');
}
// avança com Concluir/Descanse até o passo com este nome
async function ateTitulo(p, nome) {
  for (let n = 0; n < 150; n++) {
    if ((await titulo(p)) === nome) return;
    if ((await telaPlay(p)).includes('Como foi')) break;
    await p.click('#nx');
  }
  throw new Error('não chegou em ' + nome);
}
const segundos = c => {
  const m = (c || '').match(/^(\d+):(\d\d)$/);
  return m ? +m[1] * 60 + +m[2] : null;
};
const responder = p => p.click('[data-fb="bom"]');
// quem tem condição de saúde passa pela checagem antes do treino: não medi hoje, ou pressão normal
const checagem = async p => {
  if (!(await p.locator('#pc').count())) return;
  if (await p.locator('#pcN').count()) return p.click('#pcN');
  await p.fill('#pcS', '120');
  await p.fill('#pcD', '80');
  await p.click('#pc .btn');
};

// t: abre contexto, roda o teste, fecha o contexto e confere erros JS
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
// Pessoa de referência: 2026-12-23 é quarta (dia B de força). Segunda 2026-12-21 = treino A, terça caminhada, domingo descanso.
// Plano padrão (dias 1, 3, 5): seg/qua/sex força, ter/qui/sáb caminhada, dom descanso.

rodar({
  // ---------- Remarcar treino perdido ----------
  'R01 remarca: sem treino registrado antes da segunda perdida, o aviso não aparece': t(
    {},
    async p => {
      A.equal(await p.isVisible('#remarca'), false, 'aviso apareceu sem histórico');
    },
  ),
  'R02 remarca: com treino antes da segunda perdida, o aviso oferece sábado (quinta ficaria entre dois dias de força)':
    t({ docs: treino('2026-12-14') }, async p => {
      A.equal(await p.isVisible('#remarca'), true, 'aviso não apareceu');
      A.match(await q(p, '#remarca'), /O treino A de segunda ficou para trás/);
      A.match(await q(p, '#rmOk'), /Remarcar para sábado/);
    }),
  'R03 remarca: clicar move a força para sábado; semana, dia e agenda refletem a troca': t(
    { docs: treino('2026-12-14') },
    async p => {
      await p.click('#rmOk');
      await p.waitForTimeout(30);
      A.match(await q(p, '#toast'), /Treino remarcado/);
      A.equal(await p.isVisible('#remarca'), false, 'aviso continuou aberto');
      A.match(
        await p.getAttribute('[data-wd="1"]', 'aria-label'),
        /segunda: descanso/,
        'segunda não virou descanso',
      );
      A.match(
        await p.getAttribute('[data-wd="6"]', 'aria-label'),
        /sábado: força/,
        'sábado não virou força',
      );
      await p.click('[data-wd="6"]');
      A.match(await q(p, '#exTitle'), /Sábado é dia de força, treino A/);
      await p.ir('agenda');
      A.match(
        await p.getAttribute('[data-d="2026-12-26"]', 'aria-label'),
        /Força/,
        'agenda não mostra força no sábado',
      );
      await p.click('[data-d="2026-12-26"]');
      A.match(await q(p, '#diaT'), /sábado/i);
      A.equal(await p.locator('#exBtns').count(), 1);
    },
  ),
  'R04 remarca: no domingo sem dia livre na semana, mostra o aviso sem botão e sem juntar três treinos':
    t({ docs: treino('2026-12-14'), agora: '2026-12-27T10:00' }, async p => {
      A.equal(await p.isVisible('#remarca'), true, 'aviso não apareceu');
      A.match(await q(p, '#remarca'), /Não há dia livre sem juntar três treinos de força/);
      A.equal(await p.locator('#rmOk').count(), 0, 'botão de remarcar sem dia livre');
    }),
  'R05 remarca: se a segunda foi feita, não há o que remarcar': t(
    { docs: { ...treino('2026-12-14'), ...treino('2026-12-21') } },
    async p => {
      A.equal(await p.isVisible('#remarca'), false);
    },
  ),

  // ---------- Semanas seguidas ----------
  'S01 semanas seguidas: três semanas seguidas, incluindo a atual, aparecem no resumo': t(
    { docs: { ...treino('2026-12-07'), ...treino('2026-12-14'), ...treino('2026-12-21') } },
    async p => {
      A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos · 3 semanas seguidas');
    },
  ),
  'S02 semanas seguidas: uma semana sem treino quebra a sequência': t(
    { docs: { ...treino('2026-12-07'), ...treino('2026-12-21') } },
    async p => {
      A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
    },
  ),
  'S03 semanas seguidas: uma semana só não mostra o sufixo': t(
    { docs: treino('2026-12-21') },
    async p => {
      A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos');
    },
  ),
  'S04 semanas seguidas: duas semanas (passada e atual) mostram 2': t(
    { docs: { ...treino('2026-12-14'), ...treino('2026-12-21') } },
    async p => {
      A.equal(await q(p, '#weekSum'), '1 de 6 treinos feitos · 2 semanas seguidas');
    },
  ),

  // ---------- Guia de carga ----------
  'C01 guia de carga: só aparece nos exercícios com peso (remada sim, agachamento e prancha não)':
    t({}, async p => {
      await p.click('[data-wd="1"]');
      A.equal(
        await p.locator('details[data-ex="remada"] [data-kg]').count(),
        1,
        'remada sem campo de peso',
      );
      A.equal(
        await p.locator('details[data-ex="remada"] [data-rp]').count(),
        1,
        'remada sem campo de repetições',
      );
      for (const id of ['agachamento', 'joelhos', 'panturrilha', 'prancha'])
        A.equal(
          await p.locator(`details[data-ex="${id}"] [data-kg]`).count(),
          0,
          id + ' tem campo de peso',
        );
    }),
  'C02 guia de carga: sem histórico o peso começa vazio e anotar sem números avisa': t(
    {},
    async p => {
      await p.click('[data-wd="1"]');
      await p.click('details[data-ex="remada"] summary');
      A.equal(await p.inputValue('details[data-ex="remada"] [data-kg]'), '');
      await p.click('[data-carga="remada"]');
      A.match(await q(p, '#toast'), /Digite o peso e as repetições/);
      A.equal((await p.dados()).docs['carga-remada-2026-12-23'], undefined, 'salvou carga vazia');
    },
  ),
  'C03 guia de carga: valores fora do limite são recusados': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('details[data-ex="remada"] summary');
    for (const [kg, rp] of [
      ['0', '12'],
      ['10', '0'],
      ['10', '12,5'],
      ['600', '5'],
      ['10', '101'],
    ]) {
      await p.fill('details[data-ex="remada"] [data-kg]', kg);
      await p.fill('details[data-ex="remada"] [data-rp]', rp);
      await p.click('[data-carga="remada"]');
      A.match(await q(p, '#toast'), /Digite o peso e as repetições/, `aceitou kg=${kg} reps=${rp}`);
    }
    A.equal((await p.dados()).docs['carga-remada-2026-12-23'], undefined, 'salvou carga inválida');
  }),
  'C04 guia de carga: peso com vírgula é salvo e sugere subir quando as repetições saem completas':
    t({}, async p => {
      await p.click('[data-wd="1"]');
      await p.click('details[data-ex="remada"] summary');
      await p.fill('details[data-ex="remada"] [data-kg]', '10,5');
      await p.fill('details[data-ex="remada"] [data-rp]', '12');
      await p.click('[data-carga="remada"]');
      await p.waitForTimeout(30);
      const d = (await p.dados()).docs['carga-remada-2026-12-23'];
      A.ok(d, 'carga não salva');
      A.equal(d.kg, 10.5);
      A.equal(d.reps, 12);
      A.match(
        await q(p, 'details[data-ex="remada"] .carga p'),
        /Última vez: 10,5 kg × 12\. Tente 11 kg no próximo treino\./,
      );
      A.equal(
        await p.inputValue('details[data-ex="remada"] [data-kg]'),
        '10,5',
        'campo não veio com a última carga usada',
      );
    }),
  'C05 guia de carga: peso alto demais (repetições abaixo do alvo) sugere baixar, mas o campo mantém a última carga':
    t({ docs: carga('remada', '2026-12-16', 20, 6) }, async p => {
      await p.click('[data-wd="1"]');
      A.match(await q(p, 'details[data-ex="remada"] .carga p'), /Pesado demais\. Tente 18 kg\./);
      A.equal(
        await p.inputValue('details[data-ex="remada"] [data-kg]'),
        '20',
        'campo não veio com a última carga usada',
      );
    }),
  'C06 guia de carga: dor no exercício sugere carga mais leve ou pular, mas o campo mantém a última carga':
    t(
      {
        docs: {
          ...carga('remada', '2026-12-09', 10, 12),
          ...treino('2026-12-02', 'dor', TREINO, { dor: ['remada'] }),
        },
      },
      async p => {
        await p.click('[data-wd="1"]');
        A.match(await q(p, 'details[data-ex="remada"] .carga p'), /Como doeu, use 9 kg ou pule\./);
        A.equal(
          await p.inputValue('details[data-ex="remada"] [data-kg]'),
          '10',
          'campo não veio com a última carga usada',
        );
      },
    ),
  'C08 guia de carga: abaixo de 5 kg, um treino cheio não basta para subir': t(
    { docs: carga('remada', '2026-12-21', 4, 12) },
    async p => {
      await p.click('[data-wd="1"]');
      A.match(
        await q(p, 'details[data-ex="remada"] .carga p'),
        /Mantenha 4 kg até fazer 12 repetições em 2 treinos/,
      );
    },
  ),
  'C09 guia de carga: abaixo de 5 kg, dois treinos cheios seguidos sobem 0,5 kg': t(
    { docs: { ...carga('remada', '2026-12-16', 4, 12), ...carga('remada', '2026-12-21', 4, 12) } },
    async p => {
      await p.click('[data-wd="1"]');
      A.match(await q(p, 'details[data-ex="remada"] .carga p'), /Tente 4,5 kg no próximo treino\./);
    },
  ),
  'C07 guia de carga: anotar carga não fecha o exercício que estava aberto': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('details[data-ex="remada"] summary');
    await p.fill('details[data-ex="remada"] [data-kg]', '10');
    await p.fill('details[data-ex="remada"] [data-rp]', '12');
    await p.click('[data-carga="remada"]');
    await p.waitForTimeout(30);
    A.equal(
      await p.getAttribute('details[data-ex="remada"]', 'open'),
      '',
      'o exercício fechou depois de anotar a carga',
    );
  }),

  // ---------- Treino de 15 minutos ----------
  'Q01 treino de 15 min: só no dia de força, com 3 exercícios e no máximo 2 séries': t(
    {},
    async p => {
      await p.click('[data-wd="1"]');
      A.equal(await p.locator('#rapido').count(), 1, 'botão não apareceu');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      A.equal(await p.locator('#clk').count(), 1);
      const passos = await percorrer(p);
      const series = passos.filter(s => /Série \d de \d/.test(s.d));
      A.equal(
        new Set(series.map(s => s.h)).size,
        3,
        'exercícios: ' + [...new Set(series.map(s => s.h))],
      );
      A.ok(
        series.every(s => /de 2:/.test(s.d)),
        'série acima de 2: ' + series.map(s => s.d).join(' | '),
      );
      A.equal(series.length, 6, 'séries');
      A.equal(passos[0].h, 'Marcha no lugar');
      A.equal(passos[0].c, '2:00', 'aquecimento não é de 2 minutos');
      A.match(passos[0].d, /Aqueça por 2 minutos/);
      A.match(passos.at(-1).d, /Alongamento 2 de 2: 20 segundos/);
    },
  ),
  'Q02 treino de 15 min: tempo estimado até 15 minutos (descansos e aquecimento medidos; cada série de repetições conta 40 s)':
    t({}, async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      let total = 0;
      for (let n = 0; n < 150; n++) {
        if ((await telaPlay(p)).includes('Como foi')) break;
        const c = segundos(await relogio(p));
        total += c ?? 40;
        await p.click('#nx');
      }
      A.ok(total <= 900, 'estimativa de ' + Math.round((total / 60) * 10) / 10 + ' min');
    }),
  'Q03 treino de 15 min não aparece no dia de caminhada': t({}, async p => {
    await p.click('[data-wd="2"]');
    A.equal(await p.locator('#rapido').count(), 0);
  }),
  'Q04 treino de 15 min com pressão alta: checagem antes, depois treina em 2 séries e registra 3 exercícios':
    t({ prof: { doe: ['has'] } }, async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      A.match(await titulo(p), /Antes de começar/, 'checagem não apareceu');
      await p.fill('#pcS', '130');
      await p.fill('#pcD', '80');
      await p.click('#pc .btn');
      A.equal(await dlgAberto(p), true);
      const passos = await percorrer(p);
      A.ok(
        passos.filter(s => /Série \d/.test(s.d)).every(s => /de 2:/.test(s.d)),
        'mais de 2 séries',
      );
      A.equal(passos.filter(s => /Série leve/.test(s.d)).length, 1, 'sem série leve');
      await responder(p);
      const d = (await p.dados()).docs['treino-2026-12-21'];
      A.ok(d, 'treino não registrado');
      A.equal(d.ids.length, 3, 'ids: ' + d.ids);
    }),
  'Q05 treino de 15 min com pressão 165 por 100 não deixa treinar, e dor no peito na checagem bloqueia':
    t({ prof: { doe: ['has'] } }, async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      await p.fill('#pcS', '165');
      await p.fill('#pcD', '100');
      await p.click('#pc .btn');
      A.match(await q(p, '#pcM'), /Não treine com a pressão acima de 160 por 100/);
      A.equal(await p.locator('#pc').count(), 1, 'saiu da checagem');
      await p.fill('#pcS', '120');
      await p.fill('#pcD', '80');
      await p.check('#pcX');
      await p.click('#pc .btn');
      A.match(await q(p, '#pcM'), /Não treine agora/);
      A.equal(await p.locator('#clk').count(), 0, 'começou o treino');
    }),
  'Q06 treino de 15 min com pressão alta: Não medi hoje começa sem checar a pressão': t(
    { prof: { doe: ['has'] } },
    async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      await p.click('#pcN');
      A.equal(await relogio(p), '2:00', 'não começou o aquecimento de 2 minutos');
    },
  ),

  // ---------- Trocar ou pular no treino guiado ----------
  'T01 trocar: aparece só nas séries, não na marcha nem no descanso': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#go');
    A.equal(await p.locator('#tr').count(), 0, 'na marcha');
    await p.click('#nx');
    A.equal(await p.locator('#tr').count(), 1, 'na série');
    await p.click('#nx');
    A.equal(await titulo(p), 'Descanse');
    A.equal(await p.locator('#tr').count(), 0, 'no descanso');
  }),
  'T02 trocar por mais difícil: o treino segue com o exercício novo e o registro traz o novo, não o trocado':
    t({}, async p => {
      await p.click('[data-wd="1"]');
      await p.click('#go');
      await p.click('#nx');
      await p.click('#tr');
      await p.click('[data-x="goblet"]');
      A.equal(await titulo(p), 'Agachamento com peso');
      const passos = await percorrer(p);
      A.ok(
        !passos.some(s => s.h === 'Agachamento' && /Série/.test(s.d)),
        'ainda mostrou agachamento',
      );
      await responder(p);
      const d = (await p.dados()).docs['treino-2026-12-21'];
      A.ok(d.ids.includes('goblet'), 'registro sem o exercício trocado: ' + d.ids);
      A.ok(!d.ids.includes('agachamento'), 'registro com o exercício original: ' + d.ids);
    }),
  'T03 Voltar ao treino depois de abrir Trocar não muda nada': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#go');
    await p.click('#nx');
    await p.click('#nx');
    await p.click('#nx');
    await p.click('#tr');
    await p.click('#volta');
    A.equal(await titulo(p), 'Agachamento');
    A.match(await desc(p), /Série 1 de 3/);
    const passos = await percorrer(p);
    A.ok(
      passos.some(s => s.h === 'Agachamento'),
      'o exercício sumiu',
    );
    await responder(p);
    A.ok((await p.dados()).docs['treino-2026-12-21'].ids.includes('agachamento'));
  }),
  'T04 pular o exercício do meio: o treino segue e o registro não traz o pulado': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#go');
    await p.click('#nx');
    await p.click('#tr');
    await p.click('#pula');
    A.notEqual(await titulo(p), 'Agachamento', 'ainda na série pulada');
    const passos = await percorrer(p);
    A.ok(!passos.some(s => s.h === 'Agachamento' && /Série/.test(s.d)), 'mostrou série do pulado');
    await responder(p);
    A.deepEqual((await p.dados()).docs['treino-2026-12-21'].ids, [
      'joelhos',
      'remada',
      'panturrilha',
      'prancha',
      'rosca',
      'elevacaolateral',
    ]);
  }),
  'T05 pular o último exercício: o registro traz só os anteriores': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#go');
    await ateTitulo(p, 'Prancha com antebraços');
    await p.click('#tr');
    await p.click('#pula');
    await percorrer(p);
    await responder(p);
    A.deepEqual((await p.dados()).docs['treino-2026-12-21'].ids, [
      'agachamento',
      'joelhos',
      'remada',
      'panturrilha',
      'rosca',
      'elevacaolateral',
    ]);
  }),
  'T06 Voltar depois de pular: volta ao passo anterior e o pulado não reaparece': t({}, async p => {
    await p.click('[data-wd="1"]');
    await p.click('#go');
    await p.click('#nx');
    await p.click('#tr');
    await p.click('#pula');
    await p.click('#bk');
    A.equal(await titulo(p), 'Marcha no lugar', 'Voltar não foi ao passo anterior');
    await percorrer(p);
    await responder(p);
    A.deepEqual((await p.dados()).docs['treino-2026-12-21'].ids, [
      'joelhos',
      'remada',
      'panturrilha',
      'prancha',
      'rosca',
      'elevacaolateral',
    ]);
  }),
  'T07 pular dois de três no treino de 15 min: registra só o que sobrou e foi feito': t(
    {},
    async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      await p.click('#nx');
      await p.click('#tr');
      await p.click('#pula');
      await p.click('#tr');
      await p.click('#pula');
      A.equal(await titulo(p), 'Remada curvada', 'sobrou outro exercício');
      await percorrer(p);
      await responder(p);
      A.deepEqual((await p.dados()).docs['treino-2026-12-21'].ids, ['remada']);
    },
  ),
  'T08 pular todos os exercícios: não registra treino, mostra aviso e não abre Como foi (adversarial)':
    t({}, async p => {
      await p.click('[data-wd="1"]');
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      await p.click('#nx');
      for (let k = 0; k < 3; k++) {
        await p.click('#tr');
        await p.click('#pula');
      }
      for (let n = 0; n < 50 && (await dlgAberto(p)); n++) {
        A.ok(!(await telaPlay(p)).includes('Como foi'), 'abriu Como foi');
        await p.click('#nx');
      }
      A.equal(await dlgAberto(p), false, 'o treino não fechou');
      A.match(await q(p, '#toast'), /Nenhuma série feita, então o treino não foi anotado/);
      A.equal(
        (await p.dados()).docs['treino-2026-12-21'],
        undefined,
        'registrou treino sem exercício feito',
      );
    }),
  'T09 trocar: "Mais difícil" não aparece para quem tem doença, remédio, limitação ou 60 anos (controle: pessoa sem condição vê)':
    async () => {
      for (const [prof, dif] of [
        [{}, true],
        [{ doe: ['has'] }, false],
        [{ rem: ['glp1'] }, false],
        [{ lim: ['joelho'] }, false],
        [{ idade: '60' }, false],
      ]) {
        const p = await abrir({ prof });
        try {
          await p.click('[data-wd="1"]');
          await p.click('#go');
          await checagem(p);
          for (let n = 0; n < 60 && !(await p.locator('#tr').count()); n++) await seguir(p);
          await p.click('#tr');
          A.equal(
            await p
              .locator('#play h2')
              .first()
              .textContent()
              .then(t => /^Trocar /.test(t)),
            true,
            'não abriu a troca para ' + JSON.stringify(prof),
          );
          A.equal(
            (await p.locator('#play [data-x]:has-text("Mais difícil")').count()) > 0,
            dif,
            'Mais difícil ' + (dif ? 'sumiu' : 'apareceu') + ' para ' + JSON.stringify(prof),
          );
          A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
        } finally {
          await p.context().close();
        }
      }
    },

  // ---------- Plano de 12 semanas ----------
  'P01 plano: começar mostra semana 1 de 12, na fase de adaptação': t({}, async p => {
    await p.ir('agenda');
    A.match(await q(p, '#plano'), /Três fases/);
    await p.click('#plOn');
    A.match(await q(p, '#plano'), /Semana 1 de 12: Adaptação/);
    A.equal((await p.dados()).prof.plano.ini, '2026-12-23');
  }),
  'P02 plano: encerrar volta ao início do plano': t(
    { prof: { plano: { ini: '2026-12-14' } } },
    async p => {
      await p.ir('agenda');
      A.equal(await p.locator('#plOn').count(), 0, 'não estava com plano');
      await p.click('#plOff');
      A.equal(await p.isVisible('#plOn'), true, 'não voltou ao começo');
      A.equal((await p.dados()).prof.plano, null);
    },
  ),
  'P03 semana leve: depois de duas sessões difíceis na semana passada, a semana vem mais leve (2 × 12 em vez de 3)':
    t(
      {
        prof: { plano: { ini: '2026-10-26' } },
        docs: { ...semanas('2026-10-26', 7), ...semanas('2026-12-14', 1, 'dificil') },
      },
      async p => {
        await p.click('[data-wd="1"]');
        A.match(await q(p, '#listSub'), /Semana 9 de 12, leve/);
        A.match(
          await q(p, 'details[data-ex="agachamento"] .dose'),
          /2 ×\s*12/,
          'séries não diminuíram',
        );
        await p.ir('agenda');
        A.match(await q(p, '#plano'), /Semana 9 de 12: Progressão \(leve\)/);
        A.match(await q(p, '#plano'), /A semana passada foi puxada/);
      },
    ),
  'P04 salvar o perfil depois não apaga o plano': t({}, async p => {
    await p.ir('agenda');
    await p.click('#plOn');
    await p.ir('perfil');
    await p.evaluate(() => document.getElementById('f').requestSubmit());
    await p.waitForTimeout(50);
    A.match(await q(p, '#toast'), /Plano salvo/, 'perfil não salvou');
    await p.ir('agenda');
    A.match(await q(p, '#plano'), /Semana 1 de 12/, 'plano sumiu depois de salvar o perfil');
    A.equal((await p.dados()).prof.plano?.ini, '2026-12-23', 'plano apagado no perfil salvo');
  }),
  'P05 plano: semana perdida se repete': t({ prof: { plano: { ini: '2026-11-30' } } }, async p => {
    await p.ir('agenda');
    A.match(await q(p, '#plano'), /Semana 1 de 12: Adaptação/);
    A.match(await q(p, '#plano'), /esta etapa se repete/);
  }),
  'P06 plano: quarta semana é de recuperação (leve) e mostra o motivo': t(
    { prof: { plano: { ini: '2026-11-30' } }, docs: semanas('2026-11-30', 3) },
    async p => {
      await p.ir('agenda');
      A.match(await q(p, '#plano'), /Semana 4 de 12: Adaptação \(leve\)/);
      A.match(await q(p, '#plano'), /Semana de recuperação/);
    },
  ),
  'P07 plano: depois de 12 semanas completas mostra Plano concluído': t(
    { prof: { plano: { ini: '2026-09-21' } }, docs: semanas('2026-09-21', 13) },
    async p => {
      await p.ir('agenda');
      A.match(await q(p, '#plano'), /Plano concluído/);
      A.equal(await p.locator('#plOn').count(), 1, 'falta Recomeçar');
    },
  ),

  // ---------- Layout 320px e erros ----------
  'L01 layout 320px sem rolagem lateral com remarca, semanas seguidas, carga, treino de 15 min, troca e plano':
    t(
      {
        largura: 320,
        docs: { ...treino('2026-12-07'), ...treino('2026-12-14'), ...treino('2026-12-16') },
      },
      async p => {
        A.ok(await pronto(p), 'rolagem na aba exercício');
        await p.click('[data-wd="1"]');
        A.ok(await pronto(p), 'rolagem no dia de força');
        await p.click('details[data-ex="remada"] summary');
        A.ok(await pronto(p), 'rolagem com carga aberta');
        await p.evaluate(() => (window.poucoOp.hidden = false));
        await p.click('#rapido');
        A.ok(await pronto(p), 'rolagem no treino de 15 min');
        await p.click('#nx');
        await p.click('#tr');
        A.ok(await pronto(p), 'rolagem na troca');
        await p.click('#volta');
        await p.evaluate(() => document.getElementById('dlg').close());
        await p.ir('agenda');
        A.ok(await pronto(p), 'rolagem na agenda');
        await p.click('#plOn');
        A.ok(await pronto(p), 'rolagem com plano');
      },
    ),
  'E01 sem erros de página navegando os dias, o treino, a agenda, o plano e o perfil': t(
    { docs: { ...treino('2026-12-14'), ...carga('remada', '2026-12-09', 10, 12) } },
    async p => {
      for (const d of [0, 1, 2, 3, 4, 5, 6]) {
        await p.click(`[data-wd="${d}"]`);
        if (await p.locator('#rapido').count()) {
          await p.evaluate(() => (window.poucoOp.hidden = false));
          await p.click('#rapido');
          await p.keyboard.press('Escape');
          await p.waitForTimeout(20);
        }
      }
      await p.ir('agenda');
      await p.click('#plOn');
      await p.click('#plOff');
      await p.ir('perfil');
      await p.click('nav a[href="#exercicio"]');
    },
  ),
});
