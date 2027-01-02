// QA: evolução automática do treino (interface). Uso: node tests/navegador/evolucao.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Datas consecutivas a partir de ini (AAAA-MM-DD)
const serie = (ini, n) => {
  const d = new Date(ini + 'T12:00:00Z');
  return Array.from({ length: n }, (_, i) =>
    new Date(d.getTime() + i * 864e5).toISOString().slice(0, 10),
  );
};
// Registros de treino: lista de [data, fb] ou datas + fb; ids opcionais (ausentes = registro antigo)
const H = (lista, ids, extra = {}) =>
  Object.fromEntries(
    lista.map(([d, fb]) => [
      'treino-' + d,
      {
        type: 'treino',
        date: d,
        kind: 'forca',
        min: 30,
        ...(ids ? { ids } : {}),
        fb,
        at: Date.parse(d + 'T18:00:00-03:00'),
        ...extra,
      },
    ]),
  );
const F = (datas, ids) =>
  H(
    datas.map(d => [d, 'facil']),
    ids,
  );
const CAM = (datas, fb) =>
  Object.fromEntries(
    datas.map(d => [
      'treino-' + d,
      {
        type: 'treino',
        date: d,
        kind: 'caminhada',
        min: 50,
        ids: ['caminhada'],
        fb,
        at: Date.parse(d + 'T18:00:00-03:00'),
      },
    ]),
  );

// Ids dos exercícios que aparecem no dia (wd: 1 seg, 3 qua = treino B, 5 sex); memoizado por perfil
const memo = {};
async function ids(prof = {}, wd = 3) {
  const k = JSON.stringify([prof, wd]);
  if (!memo[k]) {
    const p = await abrir({ prof });
    try {
      await p.click(`[data-wd="${wd}"]`);
      memo[k] = await p.$$eval('#exList details[data-ex]', ds => ds.map(d => d.dataset.ex));
    } finally {
      await p.context().close();
    }
  }
  return memo[k];
}
// Abre a página, roda o teste e fecha o contexto
async function com(opts, fn) {
  const p = await abrir(opts);
  try {
    return await fn(p);
  } finally {
    await p.context().close();
  }
}
// Doses da lista de exercícios: id -> {sets, n (repetições ou segundos), tempo}
async function doses(p) {
  const r = await p.$$eval('#exList details[data-ex]', ds =>
    ds.map(d => [d.dataset.ex, d.querySelector('.dose').innerText.replace(/\s+/g, ' ').trim()]),
  );
  return Object.fromEntries(
    r.map(([id, t]) => {
      const m = t.match(/(\d+) × (\d+)( s)?/);
      A.ok(m, 'dose sem formato: ' + t);
      return [id, { sets: +m[1], n: +m[2], tempo: !!m[3] }];
    }),
  );
}
const aDose = (d, id) => {
  A.ok(d[id], 'exercício ausente na lista: ' + id);
  return d[id];
};
// Confere que todos os exercícios têm a dose esperada (sets, reps ou segundos)
function confere(d, ids, esp) {
  for (const id of ids) {
    const x = aDose(d, id);
    const alvo = esp[id] ?? esp.todos;
    A.deepEqual(
      { sets: x.sets, n: x.n },
      alvo,
      `${id}: dose ${x.sets} x ${x.n}, esperado ${alvo.sets} x ${alvo.n}`,
    );
  }
}
// Responde ao treino de hoje (Já fiz -> Como foi?)
async function responder(p, fb) {
  await p.click('#mark');
  await p.click(`[data-fb="${fb}"]`);
}
// Responde "Senti dor" marcando os exercícios indicados
async function dor(p, marcar) {
  await p.click('#mark');
  await p.click('[data-fb="dor"]');
  for (const id of marcar) await p.click(`label:has(input[value="${id}"])`);
  await p.click('#dorOk');
}
const sem = {}; // perfis base usados nos testes
const DIA3 = { todos: { sets: 3, n: 12 } };

rodar({
  '1 sem histórico: dose base 3 x 12 e prancha 3 x 30 s': async () => {
    const I = await ids({}, 3),
      IA = await ids({}, 1);
    await com({}, async p => {
      confere(await doses(p), I, DIA3);
      A.deepEqual(p.erros, []);
    });
    await com({}, async p => {
      await p.click('[data-wd="1"]');
      const d = await doses(p);
      A.deepEqual(d.prancha, { sets: 3, n: 30, tempo: true });
      A.deepEqual(p.erros, []);
    });
  },

  '2 dois fáceis seguidos sobem 2 repetições (degrau 1)': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-14', 2), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },

  '3 um fácil não sobe o degrau': async () => {
    const I = await ids();
    /* há 7 dias: treino de ontem tiraria uma série pela recuperação muscular */
    await com({ docs: F(serie('2026-12-16', 1), I) }, async p => {
      confere(await doses(p), I, DIA3);
    });
  },

  '4 "Na medida" zera a sequência de fáceis': async () => {
    const I = await ids();
    const docs = H(
      [
        ['2026-12-14', 'facil'],
        ['2026-12-15', 'bom'],
        ['2026-12-16', 'facil'],
      ],
      I,
    );
    await com({ docs }, async p => {
      confere(await doses(p), I, DIA3);
    });
  },

  '5 quatro fáceis: degrau 2 dá +4 repetições': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-14', 4), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 16 } });
    });
  },

  '6 seis fáceis: degrau 3 dá +1 série e repetições do começo': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 6), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 4, n: 12 } });
    });
  },

  '7 oito fáceis: degrau 4 dá +1 série e +2 repetições': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 8), I) }, async p => {
      const d = await doses(p);
      for (const id of I) {
        const x = aDose(d, id);
        A.ok(x.sets >= 4, id + ': séries ' + x.sets);
        A.equal(
          x.n,
          14,
          `${id}: repetições ${x.n}, esperado 14 (degrau 4 = +2 em relação ao degrau 3)`,
        );
      }
    });
  },

  '8 degrau 4 mostra aviso de próximo passo': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 8), I) }, async p => {
      const t = await p.$$eval('#exList .tip', els => els.map(e => e.innerText));
      A.ok(t.length > 0, 'nenhum aviso de "pronto para" ou "aumentar o peso"');
    });
  },

  '9 hipertensão limita a 3 séries': async () => {
    const I = await ids({ doe: ['has'] });
    await com({ prof: { doe: ['has'] }, docs: F(serie('2026-12-04', 12), I) }, async p => {
      const d = await doses(p);
      for (const id of I) A.equal(aDose(d, id).sets, 3, id + ' passou de 3 séries');
    });
  },

  '10 doença deixa a evolução mais lenta: dois fáceis não sobem': async () => {
    const I = await ids({ doe: ['dislip'] });
    await com({ prof: { doe: ['dislip'] }, docs: F(serie('2026-12-14', 2), I) }, async p => {
      confere(await doses(p), I, DIA3);
    });
  },

  '11 doença: quatro fáceis sobem o degrau': async () => {
    const I = await ids({ doe: ['dislip'] });
    await com({ prof: { doe: ['dislip'] }, docs: F(serie('2026-12-14', 4), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },

  '12 idade 60 ou mais: dois fáceis não sobem': async () => {
    const I = await ids({ idade: '60' });
    await com({ prof: { idade: '60' }, docs: F(serie('2026-12-14', 2), I) }, async p => {
      confere(await doses(p), I, DIA3);
    });
  },

  '13 idade 60 ou mais: quatro fáceis sobem': async () => {
    const I = await ids({ idade: '60' });
    await com({ prof: { idade: '60' }, docs: F(serie('2026-12-14', 4), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },

  '14 remédio deixa a evolução mais lenta: dois fáceis não sobem': async () => {
    const I = await ids({ rem: ['estatina'] });
    await com({ prof: { rem: ['estatina'] }, docs: F(serie('2026-12-14', 2), I) }, async p => {
      confere(await doses(p), I, DIA3);
    });
  },

  '15 limitação no joelho deixa a evolução mais lenta: dois fáceis não sobem': async () => {
    const I = await ids({ lim: ['joelho'] });
    await com({ prof: { lim: ['joelho'] }, docs: F(serie('2026-12-14', 2), I) }, async p => {
      const d = await doses(p);
      for (const id of I) {
        const x = aDose(d, id);
        A.equal(x.n, 12, id + ' subiu com dois fáceis');
      }
    });
  },

  '16 histórico "nunca" treinou: quatro fáceis sobem 2 repetições sobre a dose inicial':
    async () => {
      const I = await ids({ hist: 'nunca' });
      await com({ prof: { hist: 'nunca' }, docs: F(serie('2026-12-14', 4), I) }, async p => {
        const d = await doses(p);
        for (const id of I) {
          const x = aDose(d, id);
          A.equal(x.n, 12, id + ': repetições ' + x.n + ' (base 10, esperado 12 com 4 fáceis)');
        }
      });
    },

  '17 exercícios evoluem de forma independente': async () => {
    const I = await ids();
    const sub = I.slice(0, 2);
    await com({ docs: F(serie('2026-12-14', 2), sub) }, async p => {
      const d = await doses(p);
      A.equal(aDose(d, sub[0]).n, 14, 'exercício treinado não subiu');
      A.equal(aDose(d, I[I.length - 1]).n, 12, 'exercício fora do treino subiu');
    });
  },

  '18 dois difíceis seguidos descem um degrau': async () => {
    const I = await ids();
    const docs = {
      ...F(serie('2026-12-12', 4), I),
      ...H(
        [
          ['2026-12-16', 'dificil'],
          ['2026-12-17', 'dificil'],
        ],
        I,
      ),
    };
    await com({ docs }, async p => {
      /* semana puxada: 1 série a menos (pausa.js) */
      confere(await doses(p), I, { todos: { sets: 2, n: 12 } });
    });
  },

  '19 um difícil já desce um degrau': async () => {
    const I = await ids();
    const docs = { ...F(serie('2026-12-12', 4), I), ...H([['2026-12-16', 'dificil']], I) };
    await com({ docs }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },

  '20 "Senti dor" desce 2 degraus só no exercício marcado': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 4), I) }, async p => {
      await dor(p, [I[0]]);
      const d = await doses(p);
      A.equal(aDose(d, I[0]).n, 12, 'exercício com dor deveria voltar à dose inicial (12)');
      for (const id of I.slice(1))
        A.equal(aDose(d, id).n, 16, id + ' não deveria mudar (esperado 16)');
    });
  },

  '21 "Senti dor" mostra aviso no exercício marcado': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 4), I) }, async p => {
      await dor(p, [I[0]]);
      const t = await p.$eval(`details[data-ex="${I[0]}"]`, d => d.textContent);
      A.ok(t.includes('Você sentiu dor neste exercício'), 'aviso de dor ausente');
    });
  },

  '22 "Senti dor" sem marcar exercício não muda a dose': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 4), I) }, async p => {
      await p.click('#mark');
      await p.click('[data-fb=dor]');
      A.equal(await p.isDisabled('#dorOk'), true);
      await p.click('#quit');
      confere(await doses(p), I, { todos: { sets: 3, n: 16 } });
    });
  },

  '23 dez dias parado desce um degrau': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-10', 4), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },

  '24 nove dias parado não desce': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-11', 4), I) }, async p => {
      confere(await doses(p), I, { todos: { sets: 3, n: 16 } });
    });
  },

  '25 vinte e um dias parado recomeça do zero': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-11-29', 4), I) }, async p => {
      /* volta depois de parar: metade das séries (pausa.js) */
      confere(await doses(p), I, { todos: { sets: 1, n: 12 } });
    });
  },

  '26 exercício por tempo sobe 5 s por degrau': async () => {
    const IA = await ids({}, 1);
    await com({ docs: F(serie('2026-12-14', 2), IA) }, async p => {
      await p.click('[data-wd="1"]');
      const d = await doses(p);
      A.deepEqual(
        aDose(d, 'prancha'),
        { sets: 3, n: 35, tempo: true },
        'prancha deveria ir a 35 s',
      );
      A.equal(aDose(d, IA[0]).n, 14, 'repetições deveriam ir a 14');
    });
  },

  '27 caminhada: +5 min por degrau (um degrau = 55 min)': async () => {
    await com({ docs: CAM(serie('2026-12-14', 2), 'facil') }, async p => {
      const f = await p.textContent('#facts');
      A.ok(
        f.includes('165 minutos por semana, em blocos de 55'),
        'facts: ' + f.match(/Caminhada[^]*?\./)?.[0],
      );
      await p.click('[data-wd="2"]');
      const s = await p.innerText('#exSub');
      A.ok(s.startsWith('55 minutos'), 'subtítulo: ' + s);
    });
  },

  '28 caminhada: nunca passa de 60 min': async () => {
    await com({ docs: CAM(serie('2026-12-12', 6), 'facil') }, async p => {
      const f = await p.textContent('#facts');
      A.ok(f.includes('em blocos de 60'), 'facts: ' + f.match(/Caminhada[^]*?\./)?.[0]);
      A.ok(!f.includes('blocos de 65'), 'passou de 60');
    });
  },

  '29 "Aumentei o peso" zera a evolução do exercício': async () => {
    const I = await ids({ doe: ['dislip'] });
    await com({ prof: { doe: ['dislip'] }, docs: F(serie('2026-11-29', 16), I) }, async p => {
      await p.click('details[data-ex="desenvolvimento"] > summary');
      A.equal(
        await p.$$eval('[data-peso="desenvolvimento"]', e => e.length),
        1,
        'pré-condição: botão "Aumentei o peso" ausente',
      );
      await p.click('[data-peso="desenvolvimento"]');
      A.ok((await p.innerText('#toast')).includes('voltam ao começo'), 'toast ausente');
      const d = await doses(p);
      A.deepEqual(
        { sets: aDose(d, 'desenvolvimento').sets, n: aDose(d, 'desenvolvimento').n },
        { sets: 3, n: 12 },
        'desenvolvimento não voltou ao começo',
      );
    });
  },

  '30 "Pular" na resposta mantém o treino sem resposta': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-16', 1), I) }, async p => {
      await p.click('#mark');
      await p.click('#quit');
      const r = await p.dados();
      A.ok(r.docs['treino-2026-12-23'], 'treino de hoje sumiu');
      A.equal(r.docs['treino-2026-12-23'].fb, undefined, 'fb gravado');
      A.equal(
        await p.evaluate(() => document.getElementById('dlg').open),
        false,
        'diálogo continua aberto',
      );
      confere(await doses(p), I, DIA3);
    });
  },

  '31 registros antigos sem ids são aceitos sem erro': async () => {
    const docs = H(serie('2026-12-12', 4).map(d => [d, 'facil']));
    await com({ docs }, async p => {
      confere(await doses(p), await ids(), DIA3);
      A.deepEqual(p.erros, []);
      await p.evaluate(() => {
        location.hash = '#agenda';
      });
      await p.waitForTimeout(150);
      A.deepEqual(p.erros, []);
    });
  },

  '32 agenda (#evo) mostra a dose antiga e a nova': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 4), I), aba: 'agenda' }, async p => {
      const t = await p.innerText('#evo');
      A.ok(t.includes('3 × 12 → 3 × 16'), '#evo: ' + t.slice(0, 200));
    });
  },

  '33 treino guiado usa a dose evoluída': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-12', 4), I) }, async p => {
      await p.click('#go');
      await p.click('#nx');
      A.ok((await p.innerText('#play')).includes('Série leve para preparar: 8 repetições'));
      await p.click('#nx');
      await p.click('#nx');
      const t = await p.innerText('#play');
      A.ok(t.includes('Série 1 de 3: 16 repetições'), 'passo: ' + t.slice(0, 160));
    });
  },

  '34 resposta "Fácil" hoje: aviso informa quantos exercícios evoluíram': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-16', 1), I) }, async p => {
      await responder(p, 'facil');
      const t = await p.innerText('#toast');
      A.ok(t.includes(`Você evoluiu em ${I.length} exercícios`), 'toast: ' + t);
    });
  },

  '35 "Fácil" hoje já vale na lista (dose atualizada sem recarregar)': async () => {
    const I = await ids();
    await com({ docs: F(serie('2026-12-16', 1), I) }, async p => {
      await responder(p, 'facil');
      confere(await doses(p), I, { todos: { sets: 3, n: 14 } });
    });
  },
});
