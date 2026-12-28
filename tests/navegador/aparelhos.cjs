// QA adversarial: aparelhos que a pessoa tem (casa, academia ou ambos), limitações, níveis, gravidez e pressão alta.
// Uso: NODE_PATH=$(npm root -g) node tests/navegador/aparelhos.cjs
// As regras esperadas são lidas do próprio index.html (nomes e peso) e escritas aqui, sem copiar a lógica do app.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert'),
  fs = require('fs'),
  path = require('path');

// ---------- Regras esperadas (oráculo) ----------
const NOME = {},
  PESO = new Set(),
  ID_DO_NOME = {};
// nomes e peso vêm do app aberto no navegador
async function lerExercicios() {
  const p = await abrir();
  const lista = await p.evaluate(() => Object.entries(EX).map(([k, e]) => [k, e.n, !!e.w]));
  await p.context().close();
  for (const [id, nome, peso] of lista) {
    NOME[id] = nome;
    ID_DO_NOME[nome] = id;
    if (peso) PESO.add(id);
  }
}
const EQA = [
  'halteres',
  'banco',
  'legpress',
  'extensora',
  'flexora',
  'puxada',
  'remadacabo',
  'esteira',
  'bike',
];
const EQC = ['halteres', 'banco', 'esteira', 'bike'];
// Exercício que exige aparelho: o item precisa estar marcado no lugar em que o treino acontece
const EXIGE = {
  legpress: ['legpress'],
  extensora: ['extensora'],
  flexora: ['flexora'],
  puxada: ['puxada'],
  remadabaixa: ['remadacabo'],
  supino: ['halteres', 'banco'],
};
const exige = (id, lugar) => {
  const n = [...(EXIGE[id] || [])];
  if (lugar == 'academia' && PESO.has(id) && !n.includes('halteres')) n.push('halteres');
  return n;
};
// Limitações e gravidez: exercícios que não podem aparecer
const PROIBIDO = (lim, doe) => {
  const s = new Set();
  if (lim.includes('joelho'))
    ['agachamento', 'goblet', 'afundo', 'extensora', 'legpress'].forEach(x => s.add(x));
  if (lim.includes('coluna')) ['goblet', 'terra', 'remada'].forEach(x => s.add(x));
  if (lim.includes('ombro'))
    ['parede', 'joelhos', 'flexao', 'prancha', 'pranchaj', 'supino', 'desenvolvimento'].forEach(x =>
      s.add(x),
    );
  if (doe.includes('gest'))
    [
      'ponte',
      'ponte1',
      'extensora',
      'flexora',
      'joelhos',
      'flexao',
      'prancha',
      'pranchaj',
      'inseto',
      'supino',
      'goblet',
      'afundo',
    ].forEach(x => s.add(x));
  return s;
};
const erros = (id, lugar, c, lim, doe) => {
  const v = [],
    eq = lugar == 'academia' ? c.eqacad : c.eqcasa;
  if (!NOME[id]) v.push(`id desconhecido ${id}`);
  for (const x of exige(id, lugar)) if (!eq.includes(x)) v.push(`${id} pede ${x} no ${lugar}`);
  if (PROIBIDO(lim, doe).has(id)) v.push(`${id} proibido por ${[...lim, ...doe].join('/') || '-'}`);
  return v;
};

// ---------- Ajustes e leitura ----------
const rnd = (() => {
  let s = 20261223;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
})();
const sorteio = l => l.filter(() => rnd() < 0.5);
const marca = async (p, nome, vals, radio = false) => {
  const info = await p.evaluate(
    n => [...document.querySelectorAll(`#f input[name="${n}"]`)].map(i => [i.value, i.checked]),
    nome,
  );
  for (const [v, ok] of info) {
    const quer = vals.includes(v);
    if (radio ? quer && !ok : quer !== ok) await p.click(`label:has(#${nome}-${v})`);
  }
};
const lerDia = p =>
  p.evaluate(() => ({
    ids: [...document.querySelectorAll('#exList details[data-ex]')].map(e => e.dataset.ex),
    trocas: [...document.querySelectorAll('#exList details[data-ex] button[data-para]')].map(b => [
      b.closest('details').dataset.ex,
      b.dataset.para,
    ]),
    titulo: document.getElementById('exTitle').textContent,
    rolagem: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  }));
// Aplica uma configuração pelo formulário real e salva
const aplicar = async (p, c) => {
  await p.ir('perfil');
  await p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
  await marca(p, 'local', ['ambos'], true);
  await marca(p, 'eqcasa', c.eqcasa);
  await marca(p, 'eqacad', c.eqacad);
  await marca(p, 'lim', c.lim);
  await marca(p, 'doe', c.doe);
  await marca(p, 'nivel', [c.nivel], true);
  await marca(p, 'acad', c.acad);
  await marca(p, 'dias', ['1', '3', '5']);
  await marca(p, 'local', [c.local], true);
  if (await p.evaluate(() => !document.getElementById('okBox').hidden)) await marca(p, 'ok', ['1']);
  await p.click('#f button[type=submit]');
  await p
    .waitForFunction(() => location.hash == '#exercicio', null, { timeout: 4000 })
    .catch(async () => {
      const e = await p.evaluate(() => document.getElementById('fErr').textContent);
      throw new Error('formulário recusou ' + JSON.stringify(c) + ': ' + e);
    });
};
// Confere uma tela de dias (1 = A, 3 = B, 5 = A) contra o oráculo
const conferir = async (p, c) => {
  const f = [];
  for (const d of [1, 3, 5]) {
    await p.click(`[data-wd="${d}"]`);
    const r = await lerDia(p);
    const lugar = c.local == 'ambos' ? (c.acad.includes(String(d)) ? 'academia' : 'casa') : c.local;
    const tag = `[${JSON.stringify(c)} dia ${d} ${lugar}]`;
    if (!r.rolagem) f.push(tag + ' rolagem lateral');
    if (r.ids.length < 3) f.push(tag + ' lista curta: ' + r.ids.join(','));
    if (new Set(r.ids).size !== r.ids.length) f.push(tag + ' repetido: ' + r.ids.join(','));
    for (const id of r.ids) f.push(...erros(id, lugar, c, c.lim, c.doe).map(x => tag + ' ' + x));
    for (const [ex, para] of r.trocas) {
      f.push(...erros(para, lugar, c, c.lim, c.doe).map(x => tag + ' troca de ' + ex + ': ' + x));
    }
  }
  return f;
};

// ---------- Matriz ----------
const ACAD_SETS = [
  [],
  ...EQA.map(x => [x]),
  EQA.slice(),
  ...EQA.map(x => EQA.filter(y => y != x)),
  ...Array.from({ length: 12 }, () => sorteio(EQA)),
];
const LIM = [[], ['joelho'], ['coluna'], ['ombro'], ['joelho', 'coluna', 'ombro']],
  NIV = ['ini', 'int', 'adv'],
  DOE = [[], ['gest'], ['has']];
const configs = [];
ACAD_SETS.forEach((eq, i) =>
  configs.push({
    local: 'academia',
    eqacad: eq,
    eqcasa: [],
    lim: LIM[i % 5],
    nivel: NIV[(i >> 2) % 3],
    doe: DOE[i % 3],
    acad: [],
  }),
);
for (const eq of [[], EQA.slice()])
  for (const l of LIM)
    for (const n of NIV)
      for (const d of DOE)
        configs.push({
          local: 'academia',
          eqacad: eq,
          eqcasa: [],
          lim: l,
          nivel: n,
          doe: d,
          acad: [],
        });
const CASA_SETS = [
  [],
  ['halteres'],
  ['banco'],
  ['esteira'],
  ['bike'],
  EQC.slice(),
  ['halteres', 'banco'],
];
CASA_SETS.forEach((eq, i) =>
  configs.push({
    local: 'casa',
    eqcasa: eq,
    eqacad: [],
    lim: LIM[i % 5],
    nivel: NIV[i % 3],
    doe: DOE[i % 3],
    acad: [],
  }),
);
for (const l of LIM)
  for (const n of NIV)
    configs.push({
      local: 'casa',
      eqcasa: EQC.slice(),
      eqacad: [],
      lim: l,
      nivel: n,
      doe: [],
      acad: [],
    });
for (let i = 0; i < 8; i++)
  configs.push({
    local: 'ambos',
    eqcasa: sorteio(EQC),
    eqacad: sorteio(EQA),
    lim: LIM[i % 5],
    nivel: NIV[i % 3],
    doe: DOE[i % 3],
    acad: sorteio(['1', '3', '5']),
  });

const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};

// Lê os aparelhos guardados (persistência) e compara com as marcações da tela
const marcados = p =>
  p.evaluate(() => ({
    casa: [...document.querySelectorAll('#f input[name=eqcasa]')]
      .filter(i => i.checked)
      .map(i => i.value),
    acad: [...document.querySelectorAll('#f input[name=eqacad]')]
      .filter(i => i.checked)
      .map(i => i.value),
  }));

const testes = {
  '01 matriz: toda combinação de aparelhos, limitações, níveis e gravidez/pressão alta respeita o oráculo e nunca fica vazia':
    async () => {
      const p = await abrir({ prof: { sexo: 'f' } });
      const falhas = [];
      try {
        await p.evaluate(() =>
          document.querySelectorAll('#f details').forEach(d => (d.open = true)),
        );
        for (const c of configs) {
          await aplicar(p, c);
          falhas.push(...(await conferir(p, c)));
        }
        A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
        A.deepEqual(falhas.slice(0, 6), [], `${falhas.length} falhas, primeiras:`);
      } finally {
        await p.context().close();
      }
    },
  '02 lugar: em ambos, trocar o lugar do dia muda a lista para o que existe lá': async () => {
    const c = {
      local: 'ambos',
      eqcasa: ['halteres', 'banco'],
      eqacad: EQA.slice(),
      lim: [],
      nivel: 'int',
      doe: [],
      acad: ['1'],
    };
    const p = await abrir({ prof: {} });
    try {
      await aplicar(p, c);
      await p.click('[data-wd="1"]');
      A.equal(await p.isChecked('input[name=lugar][value=academia]'), true);
      A.ok((await lerDia(p)).ids.includes('legpress'), 'academia sem leg press');
      await p.click('label:has(input[name=lugar][value=casa])');
      const r = await lerDia(p);
      A.ok(
        !r.ids.includes('legpress') && !r.ids.includes('puxada'),
        'casa trouxe aparelho de academia: ' + r.ids,
      );
      for (const id of r.ids) A.deepEqual(erros(id, 'casa', c, [], []), [], id);
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  },
  '03 troca pelos botões respeita o aparelho e a limitação, e a lista continua válida':
    async () => {
      for (const c of [
        {
          local: 'academia',
          eqacad: EQA.slice(),
          eqcasa: [],
          lim: [],
          nivel: 'ini',
          doe: [],
          acad: [],
        },
        {
          local: 'academia',
          eqacad: EQA.slice(),
          eqcasa: [],
          lim: ['joelho'],
          nivel: 'int',
          doe: [],
          acad: [],
        },
        { local: 'casa', eqcasa: [], eqacad: [], lim: ['coluna'], nivel: 'adv', doe: [], acad: [] },
      ]) {
        const p = await abrir({ prof: {} });
        try {
          await aplicar(p, c);
          await p.click('[data-wd="1"]');
          A.ok((await lerDia(p)).trocas.length, 'nenhuma troca oferecida ' + JSON.stringify(c));
          for (let k = 0; k < 3; k++) {
            const r = await lerDia(p);
            if (!r.trocas.length) break;
            const [ex, para] = r.trocas[0],
              lugar = c.local;
            A.deepEqual(
              erros(para, lugar, c, c.lim, c.doe),
              [],
              'troca oferecida inválida: ' + para,
            );
            if ((await p.getAttribute(`details[data-ex="${ex}"]`, 'open')) === null)
              await p.click(`details[data-ex="${ex}"] summary`);
            await p.trocar();
            await p.click(`details[data-ex="${ex}"] button[data-para="${para}"]`);
            const depois = await lerDia(p);
            A.ok(depois.ids.includes(para), `troca para ${para} não apareceu: ${depois.ids}`);
            for (const id of depois.ids)
              A.deepEqual(erros(id, lugar, c, c.lim, c.doe), [], 'depois da troca: ' + id);
          }
          A.deepEqual(p.erros, []);
        } finally {
          await p.context().close();
        }
      }
    },
  '04 treino guiado: nenhum passo usa aparelho não marcado, e a troca no meio do treino só oferece o possível':
    async () => {
      const casos = [
        {
          local: 'academia',
          eqacad: ['halteres', 'banco', 'puxada'],
          eqcasa: [],
          lim: [],
          nivel: 'int',
          doe: [],
          acad: ['3'],
        },
        {
          local: 'academia',
          eqacad: [],
          eqcasa: [],
          lim: ['joelho'],
          nivel: 'ini',
          doe: [],
          acad: ['3'],
        },
        {
          local: 'casa',
          eqcasa: ['halteres'],
          eqacad: [],
          lim: ['ombro'],
          nivel: 'int',
          doe: [],
          acad: [],
        },
        {
          local: 'academia',
          eqacad: EQA.slice(),
          eqcasa: [],
          lim: ['coluna'],
          nivel: 'adv',
          doe: [],
          acad: ['3'],
        },
      ];
      for (const c of casos) {
        const p = await abrir({ prof: {} });
        try {
          await aplicar(p, c);
          await p.click('[data-wd="3"]');
          const lugar = c.local == 'casa' ? 'casa' : 'academia';
          await p.click('#go');
          let n = 0,
            trocou = false,
            vistos = [];
          while (
            n < 90 &&
            !(await p.evaluate(() => document.getElementById('play').textContent)).includes(
              'Como foi',
            )
          ) {
            const h = await p.evaluate(() => document.querySelector('#play h2')?.textContent || '');
            const id = ID_DO_NOME[h];
            if (id) {
              vistos.push(id);
              A.deepEqual(
                erros(id, lugar, c, c.lim, c.doe),
                [],
                'passo no treino guiado: ' + id + ' ' + JSON.stringify(c),
              );
            }
            const desc = await p.evaluate(
              () => document.querySelector('#play .in p')?.textContent || '',
            );
            if (!trocou && /Série 1 de/.test(desc) && (await p.locator('#tr').count())) {
              trocou = true;
              await p.click('#tr');
              const ops = await p.evaluate(() =>
                [...document.querySelectorAll('#play [data-x]')].map(b => [
                  b.dataset.x,
                  b.textContent,
                ]),
              );
              for (const [x] of ops)
                A.deepEqual(erros(x, lugar, c, c.lim, c.doe), [], 'troca no treino oferece ' + x);
              if (ops.length) {
                await p.click(`#play [data-x="${ops[0][0]}"]`);
                const novo = await p.evaluate(
                  () => document.querySelector('#play h2')?.textContent,
                );
                A.equal(novo, NOME[ops[0][0]], 'troca no treino não trocou');
                A.deepEqual(erros(ops[0][0], lugar, c, c.lim, c.doe), []);
              } else {
                await p.click('#volta');
              }
              continue;
            }
            await p.click('#nx');
            n++;
          }
          A.ok(vistos.length >= 5, 'poucos exercícios no treino: ' + vistos.join(','));
          A.deepEqual(p.erros, []);
        } finally {
          await p.context().close();
        }
      }
    },
  '05 formulário salva e recarrega as marcações de aparelhos (casa, academia e ambos)':
    async () => {
      const p = await abrir({
        http: true,
        aba: 'perfil',
        prof: { local: 'ambos', eqcasa: ['banco'], eqacad: ['legpress'] },
      });
      try {
        await p.evaluate(() =>
          document.querySelectorAll('#f details').forEach(d => (d.open = true)),
        );
        A.equal(await p.isChecked('#eqacad-legpress'), true, 'não carregou legpress');
        A.equal(await p.isChecked('#eqcasa-banco'), true, 'não carregou banco');
        await marca(p, 'eqacad', ['halteres', 'extensora', 'flexora']);
        await marca(p, 'eqcasa', ['bike']);
        await p.click('#f button[type=submit]');
        await p.waitForTimeout(80);
        const d = await p.dados();
        A.deepEqual(
          [...d.prof.eqacad].sort(),
          ['extensora', 'flexora', 'halteres'],
          'eqacad salvo',
        );
        A.deepEqual(d.prof.eqcasa, ['bike'], 'eqcasa salvo');
        await p.reload();
        await p.waitForTimeout(250);
        await p.ir('perfil');
        await p.evaluate(() =>
          document.querySelectorAll('#f details').forEach(d => (d.open = true)),
        );
        const m = await marcados(p);
        A.deepEqual(
          [...m.acad].sort(),
          ['extensora', 'flexora', 'halteres'],
          'recarregou acad: ' + m.acad,
        );
        A.deepEqual(m.casa, ['bike'], 'recarregou casa');
        await marca(p, 'eqacad', []);
        await p.click('#f button[type=submit]');
        await p.waitForTimeout(80);
        A.deepEqual((await p.dados()).prof.eqacad, [], 'nenhum aparelho não salvou vazio');
        await p.ir('perfil');
        await p.evaluate(() =>
          document.querySelectorAll('#f details').forEach(d => (d.open = true)),
        );
        await marca(p, 'local', ['casa'], true);
        A.equal(await p.isVisible('#eqcBox'), true, 'casa não mostra aparelhos de casa');
        A.equal(await p.isVisible('#eqaBox'), false, 'casa mostra aparelhos da academia');
        await marca(p, 'local', ['academia'], true);
        A.equal(await p.isVisible('#eqaBox'), true, 'academia não mostra aparelhos');
        A.equal(await p.isVisible('#eqcBox'), false, 'academia mostra aparelhos de casa');
        A.deepEqual(p.erros, []);
      } finally {
        await p.context().close();
      }
    },
  '06 perfil e treino em 320px sem rolagem lateral, com os aparelhos visíveis': async () => {
    const p = await abrir({ largura: 320, aba: 'perfil', prof: { local: 'ambos' } });
    try {
      await p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
      for (const loc of ['ambos', 'casa', 'academia']) {
        await marca(p, 'local', [loc], true);
        A.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
          true,
          'perfil com rolagem lateral em ' + loc,
        );
      }
      await p.ir('exercicio');
      await p.click('[data-wd="1"]');
      A.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
        true,
        'treino com rolagem lateral',
      );
      A.deepEqual(p.erros, []);
    } finally {
      await p.context().close();
    }
  },
  '07 caminhada: o texto do plano só cita esteira e bicicleta que o lugar tem': async () => {
    for (const [c, ok, nao] of [
      [{ local: 'casa', eqcasa: ['esteira'], eqacad: ['bike'] }, /na esteira/, /bicicleta/],
      [{ local: 'academia', eqcasa: ['bike'], eqacad: [] }, null, /esteira|bicicleta/],
      [{ local: 'ambos', eqcasa: ['esteira'], eqacad: [] }, /na esteira/, null],
    ]) {
      const p = await abrir({ prof: { ...c, local: c.local, eqcasa: c.eqcasa, eqacad: c.eqacad } });
      try {
        const txt = await p.evaluate(() => document.getElementById('facts').textContent);
        if (ok) A.match(txt, ok, JSON.stringify(c));
        if (nao)
          A.doesNotMatch(txt, nao, 'citou aparelho que o lugar não tem: ' + JSON.stringify(c));
      } finally {
        await p.context().close();
      }
    }
  },
  '08 pressão alta e gravidez: nada proibido aparece no treino, com todo o equipamento':
    async () => {
      for (const doe of [['has'], ['gest']]) {
        const p = await abrir({
          prof: { sexo: 'f', doe, ok: ['1'], local: 'academia', eqacad: EQA.slice(), lim: [] },
        });
        try {
          await p.click('[data-wd="3"]');
          const r = await lerDia(p);
          for (const id of r.ids)
            A.deepEqual(
              erros(id, 'academia', { eqacad: EQA, eqcasa: [] }, [], doe),
              [],
              doe + ': ' + id,
            );
          A.ok(r.ids.length >= 3, doe + ' lista curta');
        } finally {
          await p.context().close();
        }
      }
    },
  '09 treino B na academia usa a cadeira extensora ou a flexora que a pessoa marcou': async () => {
    const dia3 = async eq => {
      const p = await abrir({ prof: {} });
      try {
        await aplicar(p, {
          local: 'academia',
          eqacad: eq,
          eqcasa: [],
          lim: [],
          nivel: 'int',
          doe: [],
          acad: ['3'],
        });
        await p.click('[data-wd="3"]');
        return (await lerDia(p)).ids;
      } finally {
        await p.context().close();
      }
    };
    const todos = await dia3(EQA.slice());
    A.ok(todos.includes('extensora'), 'com extensora marcada, B sem extensora: ' + todos);
    A.ok(!todos.includes('afundo'), 'B perdeu o exercício de perna ' + todos);
    const so = await dia3(['flexora', 'halteres', 'banco']);
    A.ok(so.includes('flexora'), 'sem extensora, B não trouxe a flexora: ' + so);
    const sem = await dia3(['banco']);
    A.ok(
      !sem.includes('flexora') && !sem.includes('extensora'),
      'usou aparelho não marcado: ' + sem,
    );
  },
  '10 joelho: a regra de limitação também barra o leg press, nunca só a lista de treino':
    async () => {
      const p = await abrir({ prof: { lim: ['joelho'] } });
      try {
        const r = await p.evaluate(() =>
          ['legpress', 'extensora', 'agachamento', 'ponte'].map(id => [id, podeEx(id)]),
        );
        A.deepEqual(
          r.filter(([, ok]) => ok).map(([id]) => id),
          ['ponte'],
          'podeEx com joelho: ' + JSON.stringify(r),
        );
        A.deepEqual(p.erros, []);
      } finally {
        await p.context().close();
      }
    },
};
lerExercicios().then(() => rodar(testes));
