// Duração prevista pelo ritmo medido: o treino guiado grava o ritmo, e a Agenda e o .ics usam
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const { chromium } = require('playwright');

// Sem internet: qualquer http(s) fora do app é abortado (igual ao agenda.cjs)
const lancar = chromium.launch.bind(chromium);
chromium.launch = async (...a) => {
  const br = await lancar(...a),
    nc = br.newContext.bind(br);
  br.newContext = async o => {
    const c = await nc(o);
    // o tutorial cobriria a tela
    await c.addInitScript(() => localStorage.setItem('passo-prato-tutorial', '1'));
    await c.route(
      u => /^https?:/.test(u.href),
      r => r.abort(),
    );
    return c;
  };
  return br;
};

const ts = s => new Date(s + ':00-03:00').getTime();
const treino = (d, h, extra = {}) => ({
  type: 'treino',
  date: d,
  kind: 'forca',
  min: 45,
  ids: ['agachamento', 'flexao'],
  at: ts(d + 'T' + h),
  fb: 'bom',
  ...extra,
});
const HOJE = '2026-12-23'; // quarta: dia B de força, às 18:30
const DOC = 'treino-' + HOJE;
const MEDIDOS = {
  'treino-2026-12-16': treino('2026-12-16', '18:40', { ritmo: 1.3 }),
  'treino-2026-12-18': treino('2026-12-18', '18:40', { ritmo: 1.3 }),
  'treino-2026-12-21': treino('2026-12-21', '18:40', { ritmo: 1.3 }),
};

// t: abre a página, roda o teste e confere que não houve erro de JavaScript
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const gravados = async p => (await p.dados()).docs || {};

// Faz o treino guiado de hoje até a tela 'Como foi'. Cada série leva `rep` segundos.
// Os cronômetros (timers com tempo) andam sozinhos com p.clock.runFor.
async function treinar(p, rep = 40) {
  await p.click('#go');
  for (let n = 0; n < 200; n++) {
    if ((await p.textContent('#play')).includes('Como foi')) return;
    const clk = await p.$eval('#clk', e => e.textContent).catch(() => null);
    if (clk) {
      const [m, s] = clk.split(':').map(Number);
      await p.clock.fastForward((m * 60 + s) * 1000 + 300);
    } else {
      await p.clock.fastForward(rep * 1000);
      await p.click('#nx');
    }
  }
  throw new Error('treino guiado não chegou ao fim');
}

// Minutos que a Agenda mostra para hoje e se ela diz "no seu ritmo"
async function minutosAgenda(opts) {
  const p = await abrir({ ...opts, aba: 'agenda' });
  try {
    const txt = await p.evaluate(() => document.getElementById('agenda').textContent);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    const m = txt.match(/Cerca de (\d+) minutos( no seu ritmo)?/);
    A.ok(m, 'Agenda sem a previsão de força de hoje');
    return { m: +m[1], ritmo: !!m[2] };
  } finally {
    await p.context().close();
  }
}

rodar({
  'treino completo com tempo plausível grava ritmo': t({}, async p => {
    await treinar(p, 40);
    const doc = (await gravados(p))[DOC];
    A.ok(doc, 'treino de hoje não foi gravado');
    A.equal(doc.type, 'treino');
    A.equal(typeof doc.ritmo, 'number', 'sem ritmo: ' + JSON.stringify(doc));
    A.ok(doc.ritmo >= 0.5 && doc.ritmo <= 2, 'ritmo fora da faixa: ' + doc.ritmo);
    console.log('  ritmo gravado (série de 40 s):', doc.ritmo);
  }),
  'treino concluído com toques seguidos grava o treino, mas não o ritmo': t({}, async p => {
    await p.click('#go');
    for (let n = 0; n < 200; n++) {
      if ((await p.textContent('#play')).includes('Como foi')) break;
      await p.clock.fastForward(1500);
      await p.click('#nx');
    }
    A.ok((await p.textContent('#play')).includes('Como foi'), 'toques não chegaram ao fim');
    const doc = (await gravados(p))[DOC];
    A.ok(doc, 'treino de toques não foi gravado');
    A.equal(doc.ritmo, undefined, 'toques seguidos gravaram ritmo: ' + doc.ritmo);
  }),
  'Sair no meio do treino não grava nada': t({}, async p => {
    await p.click('#go');
    await p.clock.fastForward(120000);
    await p.click('#quit');
    A.equal(
      await p.evaluate(() => document.getElementById('dlg').open),
      false,
      'diálogo continua aberto',
    );
    const docs = await gravados(p);
    A.deepEqual(
      Object.keys(docs).filter(k => k.startsWith('treino-')),
      [],
    );
  }),
  'com 3 treinos medidos (ritmo 1.3) a Agenda mostra mais minutos e "no seu ritmo"': async () => {
    const sem = await minutosAgenda({});
    const com = await minutosAgenda({ docs: MEDIDOS });
    A.equal(sem.ritmo, false, 'sem medidas não deveria dizer "no seu ritmo"');
    A.equal(com.ritmo, true, 'com medidas deveria dizer "no seu ritmo"');
    A.ok(com.m > sem.m, `com medidas ${com.m} min, sem ${sem.m} min`);
    console.log('  Agenda: sem medidas', sem.m, 'min; com 3 medidas de 1.3', com.m, 'min');
  },
  'o .ics usa a mesma duração corrigida da Agenda': t({ docs: MEDIDOS, aba: 'agenda' }, async p => {
    const ag = +(await p.evaluate(
      () => document.getElementById('agenda').textContent.match(/Cerca de (\d+) minutos/)[1],
    ));
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#ics')]);
    const txt = require('fs').readFileSync(await d.path(), 'utf8');
    const ev = txt.split('BEGIN:VEVENT').find(x => x.includes('DTSTART:20261223T'));
    A.ok(ev, 'sem evento de hoje no .ics');
    const dur = +ev.match(/DURATION:PT(\d+)M/)[1];
    A.equal(dur, ag, `.ics ${dur} min, Agenda ${ag} min`);
  }),
  '.ics com noite ruim usa a mesma duração da Agenda': t(
    {
      docs: {
        ...MEDIDOS,
        ['sono-' + HOJE]: { type: 'sono', date: HOJE, como: 'mal', at: ts(HOJE + 'T07:00') },
      },
      aba: 'agenda',
    },
    async p => {
      const ag = +(await p.evaluate(
        () => document.getElementById('agenda').textContent.match(/Cerca de (\d+) minutos/)[1],
      ));
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#ics')]);
      const txt = require('fs').readFileSync(await d.path(), 'utf8');
      const ev = txt.split('BEGIN:VEVENT').find(x => x.includes('DTSTART:20261223T'));
      const dur = +ev.match(/DURATION:PT(\d+)M/)[1];
      A.equal(dur, ag, `.ics ${dur} min, Agenda ${ag} min (noite ruim)`);
    },
  ),
});
