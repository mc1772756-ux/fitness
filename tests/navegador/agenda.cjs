const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const { chromium } = require('playwright');

// Sem internet: qualquer http(s) (ex.: fontes do Google) é abortado antes de sair da máquina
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
const cores = p =>
  p.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return {
      m: document.documentElement.dataset.momento,
      f: s.getPropertyValue('--field').trim(),
      fon: s.getPropertyValue('--fon').trim(),
    };
  });
const osc = p => p.evaluate(() => window.__osc);
const txt = (p, s) => p.evaluate(q => document.querySelector(q)?.innerText ?? '', s);
const horas = p =>
  p.evaluate(() => [...document.querySelectorAll('#dia li time')].map(t => t.textContent));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lumH = h => {
  const [r, g, b] = rgb(h).map(c => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ctr = (a, b) => {
  const [x, y] = [lumH(a), lumH(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const perto = (a, b, t = 3) => rgb(a).every((v, i) => Math.abs(v - rgb(b)[i]) <= t);
// Simula window.AudioContext contando osciladores criados
function SONS() {
  window.__osc = 0;
  class F {
    constructor() {
      this.state = 'running';
      this.currentTime = 0;
      this.destination = {};
    }
    createOscillator() {
      window.__osc++;
      return {
        type: '',
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {
          return this;
        },
        start() {},
        stop() {},
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {
          return this;
        },
      };
    }
    resume() {
      return Promise.resolve();
    }
  }
  window.AudioContext = F;
}
// Sem AudioContext nenhum
function SEM() {
  for (const k of ['AudioContext', 'webkitAudioContext'])
    Object.defineProperty(window, k, { value: undefined, configurable: true, writable: true });
}
// Abre, roda o teste e fecha o contexto no fim; qualquer erro de página reprova
async function com(agora, o, fn) {
  const p = await abrir({ agora, http: true, ...o });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erro de página: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
}
const DIAS = p =>
  p.evaluate(() => [...document.querySelectorAll('#cal button[data-d]')].map(b => b.dataset.d));
const SEMANAS = p =>
  p.evaluate(() => [...document.getElementById('sem').children].map(e => e.textContent));
const MEDS = {
  'med-a': { type: 'med', date: '2026-11-01', at: ts('2026-11-01T08:00'), k: 'peso', a: 82 },
  'med-b': { type: 'med', date: '2026-12-20', at: ts('2026-12-20T08:00'), k: 'peso', a: 80.5 },
};
const DIA_PASSADO = {
  'treino-2026-12-20': treino('2026-12-20', '18:40'),
  'ref-a': {
    type: 'meal',
    date: '2026-12-20',
    at: ts('2026-12-20T12:40'),
    name: 'Almoço',
    items: [
      { n: 'Arroz', gr: 100, kcal: 128, p: 2.5, q: 1 },
      { n: 'Feijão', gr: 100, kcal: 76, p: 4.8, q: 1 },
    ],
  },
  'ref-b': {
    type: 'meal',
    date: '2026-12-20',
    at: ts('2026-12-20T07:50'),
    name: 'Café da manhã',
    items: [{ n: 'Pão francês', gr: 50, kcal: 150, p: 4, q: 1 }],
  },
  'med-a': { type: 'med', date: '2026-12-20', at: ts('2026-12-20T09:15'), k: 'peso', a: 80.5 },
  'agua-2026-12-20': { type: 'agua', date: '2026-12-20', n: 3 },
};

rodar({
  // ---------- AGENDA: calendário ----------
  '01 dezembro/2026: 31 dias, começa na terça, cada dia na coluna certa': () =>
    com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      A.equal(await txt(p, '#mesT'), 'Dezembro de 2026');
      const r = await p.evaluate(() => {
        const k = [...document.getElementById('cal').children];
        return {
          hdr: k.slice(0, 7).map(e => e.textContent),
          btns: k.filter(e => e.dataset.d).length,
          ruins: k
            .filter(
              e =>
                e.dataset.d &&
                k.indexOf(e) % 7 !== (new Date(e.dataset.d + 'T12:00:00').getDay() + 6) % 7,
            )
            .map(e => e.dataset.d),
          primeiro: k.findIndex(e => e.dataset.d),
        };
      });
      A.deepEqual(r.hdr, ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']);
      A.equal(r.btns, 31);
      A.deepEqual(r.ruins, []);
      A.equal(r.primeiro, 8);
    }),
  '02 fevereiro/2028 (bissexto): 29 dias e começa na terça': () =>
    com('2028-01-15T10:00', { aba: 'agenda' }, async p => {
      await p.click('#mesP');
      A.equal(await txt(p, '#mesT'), 'Fevereiro de 2028');
      const d = await DIAS(p);
      A.equal(d.length, 29);
      A.equal(d[28], '2028-02-29');
      A.equal(
        await p.evaluate(() =>
          [...document.getElementById('cal').children].findIndex(e => e.dataset.d),
        ),
        8,
      );
    }),
  '03 virada de ano com › e ‹: dez/2026 -> jan/2027 (31 dias, começa na sexta) -> dez -> nov/2026 (30 dias)':
    () =>
      com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
        await p.click('#mesP');
        A.equal(await txt(p, '#mesT'), 'Janeiro de 2027');
        let d = await DIAS(p);
        A.equal(d.length, 31);
        A.equal(d[0], '2027-01-01');
        A.equal(
          await p.evaluate(() =>
            [...document.getElementById('cal').children].findIndex(e => e.dataset.d),
          ),
          11,
        );
        await p.click('#mesA');
        A.equal(await txt(p, '#mesT'), 'Dezembro de 2026');
        await p.click('#mesA');
        A.equal(await txt(p, '#mesT'), 'Novembro de 2026');
        d = await DIAS(p);
        A.equal(d.length, 30);
      }),
  '04 hoje destacado e planejado x feito no calendário': () =>
    com(
      '2026-12-23T10:00',
      { aba: 'agenda', docs: { 'treino-2026-12-21': treino('2026-12-21', '18:40') } },
      async p => {
        const hoje = await p.getAttribute('#cal button[data-d="2026-12-23"]', 'aria-label');
        A.ok(/hoje/.test(hoje), hoje);
        A.ok(await p.$eval('#cal button[data-d="2026-12-23"]', b => b.classList.contains('hj')));
        A.equal(await p.$eval('#diaT', e => e.textContent), 'Hoje, quarta 23/12');
        A.ok(
          await p.$eval('#cal button[data-d="2026-12-21"] svg', s => s.classList.contains('ok')),
          'treino feito sem X',
        );
        A.ok(
          /Força feita/.test(
            await p.getAttribute('#cal button[data-d="2026-12-21"]', 'aria-label'),
          ),
        );
        A.equal(
          await p.$eval('#cal button[data-d="2026-12-28"] svg', s => s.classList.contains('ok')),
          false,
        );
        A.ok(!/feita/.test(await p.getAttribute('#cal button[data-d="2026-12-28"]', 'aria-label')));
        A.equal(
          await p.$('#cal button[data-d="2026-12-22"] svg'),
          null,
          'dia passado sem treino não deveria ter ícone',
        );
        A.equal(
          await p.$('#cal button[data-d="2026-12-27"] svg'),
          null,
          'descanso não deveria ter ícone',
        );
      },
    ),
  // ---------- AGENDA: detalhe do dia ----------
  '05 dia passado: refeições, medida, água e treino em ordem de horário': () =>
    com('2026-12-23T10:00', { aba: 'agenda', docs: DIA_PASSADO }, async p => {
      await p.click('#cal button[data-d="2026-12-20"]');
      A.equal(await txt(p, '#diaT'), 'domingo 20/12');
      A.deepEqual(await horas(p), ['07:50', '09:15', '12:40', '18:30', 'Água']);
      const t = await txt(p, '#dia');
      A.ok(/Peso: 80,5 kg/.test(t), t);
      A.ok(/Arroz, Feijão/.test(t) && /204 kcal/.test(t), t);
      A.ok(/Feito/.test(t), t);
      A.ok(/na medida/.test(t), t);
      A.ok(/3 copos/.test(t), t);
    }),
  '06 dia futuro: planejado em ordem (café, almoço, lanche, força, jantar, dormir)': () =>
    com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      await p.click('#cal button[data-d="2026-12-28"]');
      A.deepEqual(await horas(p), ['07:00', '12:30', '16:00', '18:30', '19:30', '23:00']);
      const t = await txt(p, '#dia');
      A.ok(/Cerca de \d+ minutos, treino A/.test(t), t);
      A.ok(/Hora de dormir/.test(t));
    }),
  '07 hoje: sugestão no café e sem "Feito" enquanto o treino não foi registrado': () =>
    com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      const t = await txt(p, '#dia');
      A.ok(/Sugestão:/.test(t), t);
      A.ok(!/Feito/.test(t));
      A.deepEqual(await horas(p), ['07:00', '12:30', '16:00', '18:30', '19:30', '23:00']);
    }),
  '08 dia passado com treino: detalhe mostra exercícios, minutos e resposta': () =>
    com(
      '2026-12-23T10:00',
      { aba: 'agenda', docs: { 'treino-2026-12-21': treino('2026-12-21', '18:40') } },
      async p => {
        await p.click('#cal button[data-d="2026-12-21"]');
        A.equal(await txt(p, '#diaT'), 'segunda 21/12');
        const t = await txt(p, '#dia');
        A.ok(/45 minutos/.test(t), t);
        A.ok(/Agachamento/.test(t) && /Flexão no chão/.test(t), t);
        A.ok(/Feito/.test(t));
      },
    ),
  '09 dia sem registro não inventa nada': () =>
    com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      await p.click('#cal button[data-d="2026-12-10"]');
      A.ok((await txt(p, '#dia')).includes('Nada anotado neste dia.'));
    }),
  '10 nomes de refeição com HTML são escapados (agenda e dieta)': () => {
    const docs = {
      'ref-x': {
        type: 'meal',
        date: '2026-12-23',
        at: ts('2026-12-23T13:05'),
        name: '<img src=x onerror="window.__x=1"><b>Vaca</b> & "q"',
        items: [{ n: '<i>ovo</i>', gr: 50, kcal: 70, p: 6, q: 1 }],
      },
    };
    return com('2026-12-23T10:00', { aba: 'agenda', docs }, async p => {
      await p.click('#cal button[data-d="2026-12-23"]');
      A.equal(await p.$('#dia img'), null);
      A.equal(await p.evaluate(() => window.__x), undefined);
      A.ok((await txt(p, '#dia')).includes('<img src=x'));
      await p.ir('dieta');
      A.equal(await p.$('#meals img'), null);
      A.equal(await p.evaluate(() => window.__x), undefined);
      A.ok((await txt(p, '#meals')).includes('<img src=x'));
    });
  },
  // ---------- AGENDA: semanas, evolução, perfil sem dados ----------
  '11 semanas seguidas: 3 semanas com treino (esta semana + 2 anteriores)': () =>
    com(
      '2026-12-23T10:00',
      {
        aba: 'agenda',
        docs: {
          'treino-2026-12-21': treino('2026-12-21', '18:40'),
          'treino-2026-12-14': treino('2026-12-14', '18:40'),
          'treino-2026-12-07': treino('2026-12-07', '18:40'),
        },
      },
      async p => {
        A.ok(
          (await txt(p, '#agSub')).includes('Você treinou em 3 semanas seguidas.'),
          await txt(p, '#agSub'),
        );
        const s = await SEMANAS(p);
        A.equal(s[0], 'Esta semana');
        A.equal(s[2], '1 de 6');
        A.equal(s[5], '1 de 6');
        A.equal(s[8], '1 de 6');
        A.equal(s[11], '0 de 6');
      },
    ),
  '12 últimas semanas: 6 linhas com datas corretas': () =>
    com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      const s = await SEMANAS(p);
      A.equal(s.length, 18);
      A.deepEqual(
        [s[0], s[3], s[6], s[9], s[12], s[15]],
        [
          'Esta semana',
          '14/12 a 20/12',
          '07/12 a 13/12',
          '30/11 a 06/12',
          '23/11 a 29/11',
          '16/11 a 22/11',
        ],
      );
    }),
  '13 uma única sessão: mensagem de início, não de sequência': () =>
    com(
      '2026-12-23T10:00',
      { aba: 'agenda', docs: { 'treino-2026-12-21': treino('2026-12-21', '18:40') } },
      async p => {
        A.ok(
          (await txt(p, '#agSub')).includes('1 treino anotado. Continue marcando'),
          await txt(p, '#agSub'),
        );
      },
    ),
  '14 evolução do peso: diferença desde a primeira medida, com sinal': () =>
    com('2026-12-23T10:00', { aba: 'agenda', docs: MEDS }, async p => {
      const e = await txt(p, '#evo');
      A.ok(e.includes('Peso desde 01/11'), e);
      A.ok(e.includes('−1,5 kg'), e);
    }),
  '15 perfil sem dados: agenda abre sem erro e mostra o estado vazio': () =>
    com('2026-12-23T10:00', { aba: 'agenda', prof: null }, async p => {
      A.ok((await txt(p, '#evo')).includes('Depois do primeiro treino'));
      A.equal((await DIAS(p)).length, 31);
      A.equal((await SEMANAS(p)).length, 18);
      A.ok((await txt(p, '#agSub')).includes('Seu plano já está no calendário'));
    }),
  // ---------- ARQUIVO DE CALENDÁRIO ----------
  '16 #ics: CRLF, 6 eventos (dias de treino/caminhada), RRULE, hora local, lembrete 15 min antes':
    () =>
      com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
        const [d] = await Promise.all([p.waitForEvent('download'), p.click('#ics')]);
        A.equal(d.suggestedFilename(), 'treinos.ics');
        const t = require('fs').readFileSync(await d.path(), 'utf8');
        A.ok(t.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'), t.slice(0, 60));
        A.ok(t.endsWith('END:VCALENDAR\r\n'));
        A.equal(t.replace(/\r\n/g, '').includes('\n'), false, 'há LF sem CR');
        A.equal(t.split('BEGIN:VEVENT').length - 1, 6);
        A.deepEqual(
          t.match(/DTSTART:\S+/g).map(x => x.slice(8)),
          [
            '20261223T183000',
            '20261224T183000',
            '20261225T183000',
            '20261226T183000',
            '20261228T183000',
            '20261229T183000',
          ],
        );
        A.deepEqual(
          t.match(/RRULE:\S+/g),
          ['WE', 'TH', 'FR', 'SA', 'MO', 'TU'].map(x => 'RRULE:FREQ=WEEKLY;BYDAY=' + x),
        );
        A.equal(t.split('TRIGGER:-PT15M').length - 1, 6);
        A.equal(t.split('BEGIN:VALARM').length - 1, 6);
        A.equal(t.split('ACTION:DISPLAY').length - 1, 6);
        A.ok(
          t.match(/DURATION:PT\d+M/g).every(x => +x.slice(11, -1) >= 15),
          'duração',
        );
        A.ok(!/TZID|DTSTART;/.test(t), 'não deveria ter TZID nem data sem hora');
        A.ok(/SUMMARY:Treino de força/.test(t) && /SUMMARY:Caminhada/.test(t));
      }),
  '17 #ics: não contém nenhum dado de saúde (condições, remédios, peso, lesão)': () =>
    com(
      '2026-12-23T10:00',
      {
        aba: 'agenda',
        prof: {
          doe: ['dm2', 'has'],
          rem: ['insulina', 'glp1'],
          peso: '95',
          lesao: 'Cirurgia no joelho',
          outrem: 'levotiroxina',
        },
      },
      async p => {
        const [d] = await Promise.all([p.waitForEvent('download'), p.click('#ics')]);
        const t = require('fs').readFileSync(await d.path(), 'utf8');
        A.ok(
          !/diab|press|insulin|semaglut|glic|peso|95|cirurg|joelho|levotir|remédio|DESCRIPTION:(?!Hora de se preparar)/i.test(
            t.replace(/^(UID|DTSTAMP).*$/gm, ''),
          ),
          t,
        );
      },
    ),
  '18 #ics fica visível sem window.claude e some quando window.claude existe': async () => {
    await com('2026-12-23T10:00', { aba: 'agenda' }, async p => {
      A.equal(await p.isHidden('#icsS'), false);
    });
    await com(
      '2026-12-23T10:00',
      {
        aba: 'agenda',
        claude: () => {
          window.claude = {};
        },
      },
      async p => {
        A.equal(await p.isHidden('#icsS'), true);
      },
    );
  },
  // ---------- CORES ----------
  '19 momento do dia por hora (sem treino): manhã, tarde, noite, sono': async () => {
    for (const [h, m] of [
      ['08:00', 'manha'],
      ['15:00', 'tarde'],
      ['21:00', 'noite'],
      ['23:30', 'sono'],
      ['04:00', 'sono'],
    ])
      await com('2026-12-23T' + h, { aba: 'exercicio' }, async p =>
        A.equal((await cores(p)).m, m, h),
      );
  },
  '20 treino: janela de 1 h antes até 1h30 depois (17:30 a 20:00) só em dia de treino não concluído':
    async () => {
      for (const [h, m] of [
        ['17:29', 'tarde'],
        ['17:30', 'treino'],
        ['19:59', 'treino'],
        ['20:00', 'noite'],
      ])
        await com('2026-12-23T' + h, { aba: 'exercicio' }, async p =>
          A.equal((await cores(p)).m, m, 'quarta ' + h),
        );
      await com('2026-12-27T18:00', { aba: 'exercicio' }, async p =>
        A.equal((await cores(p)).m, 'por', 'domingo é descanso'),
      );
      await com(
        '2026-12-23T18:00',
        { aba: 'exercicio', docs: { 'treino-2026-12-23': treino('2026-12-23', '18:40') } },
        async p => A.equal((await cores(p)).m, 'por', 'treino já concluído'),
      );
    },
  '21 treino às 06:00: 05:00 a 07:30 é treino, antes é sono, depois é manhã': async () => {
    const q = { hora: '06:00' };
    for (const [h, m] of [
      ['04:59', 'sono'],
      ['05:00', 'treino'],
      ['07:29', 'treino'],
      ['07:30', 'manha'],
    ])
      await com('2026-12-23T' + h, { aba: 'exercicio', prof: q }, async p =>
        A.equal((await cores(p)).m, m, h),
      );
  },
  '22 quem trabalha à noite (café 15h, almoço 20h, jantar 2h, dormir 8h): cores seguem o horário dele':
    async () => {
      const q = { hcafe: '15:00', halm: '20:00', hjan: '02:00', hdorme: '08:00' };
      for (const [h, m] of [
        ['06:30', 'noite'],
        ['10:00', 'sono'],
        ['16:00', 'manha'],
        ['21:00', 'tarde'],
        ['23:30', 'tarde'],
        ['01:30', 'noite'],
      ])
        await com('2026-12-27T' + h, { aba: 'exercicio', prof: q }, async p =>
          A.equal((await cores(p)).m, m, h),
        );
    },
  '23 cor muda sozinha com o relógio (clock.fastForward): manhã -> tarde -> treino': () =>
    com('2026-12-23T10:00', { aba: 'exercicio' }, async p => {
      const a = await cores(p);
      A.equal(a.m, 'manha');
      await p.clock.fastForward(2 * 3600e3);
      A.equal((await cores(p)).m, 'manha', '12:00 ainda é manhã');
      await p.clock.fastForward(3600e3);
      const b = await cores(p);
      A.equal(b.m, 'tarde', '13:00');
      A.notEqual(b.f, a.f);
      await p.clock.fastForward(4.5 * 3600e3);
      const c = await cores(p);
      A.equal(c.m, 'treino', '17:30');
      A.notEqual(c.f, b.f);
    }),
  '24 Perfil > Cores: escolha persiste após recarregar (viva, fria, hora)': () =>
    com('2026-12-23T10:00', { aba: 'ajustes', http: true }, async p => {
      A.equal(await p.$eval('#cor input[value=hora]', i => i.checked), true);
      await p.check('#cor input[value=viva]');
      A.equal((await cores(p)).m, 'treino', 'viva às 10h');
      await p.reload();
      A.equal(await p.$eval('#cor input[value=viva]', i => i.checked), true, 'viva não persistiu');
      A.equal((await cores(p)).m, 'treino');
      await p.check('#cor input[value=fria]');
      A.equal((await cores(p)).m, 'sono', 'fria às 10h');
      await p.reload();
      A.equal(await p.$eval('#cor input[value=fria]', i => i.checked), true, 'fria não persistiu');
      A.equal((await cores(p)).m, 'sono');
      await p.check('#cor input[value=hora]');
      await p.reload();
      A.equal((await cores(p)).m, 'manha', 'voltou a mudar com a hora');
    }),
  '25 cor sono é fria e cor de treino é vibrante': async () => {
    await com('2026-12-23T23:30', { aba: 'exercicio' }, async p => {
      const c = await cores(p);
      A.ok(rgb(c.f)[2] > rgb(c.f)[0], 'sono não é fria: ' + c.f);
    });
    await com('2026-12-23T18:30', { aba: 'exercicio' }, async p => {
      const c = await cores(p);
      A.ok(perto(c.f, '#ff4a1c'), c.f);
      A.ok(Math.max(...rgb(c.f)) - Math.min(...rgb(c.f)) >= 150, 'pouco vibrante');
    });
  },
  '26 contraste --fon sobre --field >= 4,5 em todas as meias horas do dia': () =>
    com('2026-12-23T00:00', { aba: 'exercicio' }, async p => {
      let pior = 99,
        onde = '',
        mos = new Set();
      for (let m = 0; m < 1440; m += 30) {
        const hh = String(Math.floor(m / 60)).padStart(2, '0'),
          mm = String(m % 60).padStart(2, '0');
        await p.clock.setSystemTime(new Date('2026-12-23T' + hh + ':' + mm + ':00-03:00'));
        await p.clock.fastForward(31000);
        const c = await cores(p);
        mos.add(c.m);
        const k = ctr(c.f, c.fon);
        if (k < pior) {
          pior = k;
          onde = hh + ':' + mm + ' ' + c.f + ' sobre ' + c.fon;
        }
      }
      A.ok(pior >= 4.5, 'menor contraste ' + pior.toFixed(2) + ' em ' + onde);
      A.ok(mos.size >= 5, 'momentos vistos: ' + [...mos]);
    }),
  '27 treino guiado é sempre vibrante, mesmo de noite com cor fria escolhida': () =>
    com('2026-12-23T23:30', { aba: 'exercicio', http: true }, async p => {
      await p.evaluate(() => localStorage.setItem('passo-prato-cor', 'fria'));
      await p.reload();
      A.equal((await cores(p)).m, 'sono', 'antes de treinar deveria estar fria');
      await p.click('#go');
      A.equal(await p.isVisible('#dlg'), true);
      const c = await cores(p);
      A.equal(c.m, 'treino');
      A.ok(perto(c.f, '#ff4a1c'), c.f);
    }),
  // ---------- SONS ----------
  '28 sons: botões e abas tocam (contagem de osciladores sobe)': () =>
    com('2026-12-23T10:00', { aba: 'agenda', claude: SONS }, async p => {
      let o = await osc(p);
      await p.click('#mesP');
      A.ok((await osc(p)) > o, 'botão não tocou');
      o = await osc(p);
      await p.click('nav a[href="#dieta"]');
      A.ok((await osc(p)) > o, 'aba não tocou');
      await p.click('nav a[href="#agenda"]');
      o = await osc(p);
      await p.click('#mesA');
      A.ok((await osc(p)) > o, 'botão ‹ não tocou');
    }),
  '29 sons: 3 segundos finais do cronômetro tocam (uma vez por segundo)': () =>
    com('2026-12-23T10:00', { aba: 'exercicio', claude: SONS }, async p => {
      await p.click('#go');
      A.equal(await txt(p, '#clk'), '3:00');
      const o = await osc(p);
      await p.clock.runFor(176000);
      A.equal(await txt(p, '#clk'), '0:04');
      A.equal(await osc(p), o, 'tocou antes dos 3 segundos finais');
      await p.clock.runFor(3000);
      A.equal((await osc(p)) - o, 3, 'deveria tocar 3 bipes: 3, 2 e 1');
    }),
  '30 sons: desligar em Ajustes silencia e persiste após recarregar': () =>
    com('2026-12-23T10:00', { aba: 'ajustes', claude: SONS, http: true }, async p => {
      A.equal(await p.isChecked('#somOn'), true, 'som deveria começar ligado');
      await p.uncheck('#somOn');
      const o = await osc(p);
      await p.click('#ajustes h1');
      A.equal(await osc(p), o, 'tocou com som desligado');
      await p.reload();
      A.equal(await p.isChecked('#somOn'), false, 'não persistiu');
      const o2 = await osc(p);
      await p.click('#ajustes h1');
      A.equal(await osc(p), o2, 'tocou depois de recarregar');
      A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-som')), '0');
      await p.check('#somOn');
      A.ok((await osc(p)) > o2, 'ligar deveria tocar uma confirmação');
    }),
  '31 sem AudioContext: app funciona, botões e cronômetro não quebram': () =>
    com('2026-12-23T10:00', { aba: 'agenda', claude: SEM }, async p => {
      await p.click('#mesP');
      A.equal(await txt(p, '#mesT'), 'Janeiro de 2027');
      await p.click('nav a[href="#exercicio"]');
      await p.click('#go');
      await p.clock.runFor(4000);
      A.equal(await p.isVisible('#dlg'), true);
      A.ok(/^\d:\d\d$/.test(await txt(p, '#clk')), 'cronômetro parado');
    }),
});
