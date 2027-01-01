// Passo da semana: saúde, ritmo, contagem e cardápio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './simulador/app.mjs';

const app = carregar(undefined, {
  ponte: `Object.assign(__app, {
    Passo: window.Passo,
    pfDe(p, d = {}) { prof = p; docs = d; return pf(); },
    set(d) { docs = d; },
  });`,
  extras: /^(cardapio\/passo\.js|remedios\/|recomeco\/regras)/,
});
const P = app.Passo;
const BASE = {
  ...app.DEF,
  idade: 35,
  peso: 70,
  altura: 170,
  sexo: 'f',
  saude: 'nao',
  alergias: [],
  temAlergia: 'nao',
};
const limpo = x => JSON.parse(JSON.stringify(x));
const pode = (x, docs = {}) => limpo(P.permitidos(app.pfDe({ ...BASE, ...x }, docs), docs));
const TODOS = ['fruta', 'verdura', 'feijao', 'integral', 'bebida', 'lanche'];
const SOMA = ['fruta', 'verdura', 'feijao'];

test('cada linha da tabela de saúde', () => {
  assert.deepEqual(pode({}), TODOS);
  for (const doe of ['ta', 'renal', 'outra']) assert.deepEqual(pode({ doe: [doe] }), [], doe);
  assert.deepEqual(pode({ pendente: 1 }), []);
  for (const x of [{ rem: ['insulina'] }, { rem: ['sulf'] }, { doe: ['dm1'] }])
    assert.deepEqual(pode(x), ['verdura']);
  assert.deepEqual(pode({ doe: ['dm2'] }), TODOS);
  assert.deepEqual(pode({ doe: ['gest'] }), SOMA);
  assert.deepEqual(pode({ idade: 16 }), SOMA);
  assert.deepEqual(pode({ peso: 50 }), ['fruta', 'feijao']);
  assert.deepEqual(pode({ rem: ['glp1'], gi: ['enjoo'] }), []);
  assert.deepEqual(pode({ rem: ['glp1'] }), TODOS);
  const semVerdura = TODOS.filter(i => i != 'verdura');
  assert.deepEqual(pode({ outrem: 'Marevan' }), semVerdura);
  const docs = { remedios: { type: 'remedios', lista: [{ n: 'Varfarina', h: '20:00' }] } };
  assert.deepEqual(pode({}, docs), semVerdura);
});

test('vale a regra mais restrita', () => {
  assert.deepEqual(pode({ doe: ['gest'], rem: ['insulina'] }), ['verdura']);
  assert.deepEqual(pode({ peso: 50, rem: ['insulina'] }), []);
});

test('alergia ou "não como" tira o passo sem 2 alimentos possíveis', () => {
  assert.ok(!pode({ evitar: 'pão' }).includes('integral'));
  assert.ok(!pode({ evitar: 'fruta' }).includes('fruta'));
  assert.ok(pode({ evitar: 'banana' }).includes('fruta'));
});

const refeicao = (date, name, ...nomes) => ({
  type: 'meal',
  date,
  name,
  items: nomes.map(n => ({ n, kcal: 100, p: 3 })),
});
const INI = '2026-03-02';
const dia = n => new Date(Date.parse(INI) + n * 864e5).toISOString().slice(0, 10);
const comeu = (id, nome, ref = 'Almoço', nivel = 1) =>
  P.feitoEm(id, nivel, { m: refeicao(INI, ref, ...[].concat(nome)) }, INI);

test('conta pelo que foi anotado', () => {
  assert.ok(comeu('fruta', 'Mamão'));
  assert.ok(comeu('fruta', 'Uma banana e uma laranja', 'Lanche', 2));
  assert.ok(!comeu('fruta', 'Suco de laranja'));
  assert.ok(!comeu('verdura', 'Bolo de cenoura'));
  assert.ok(!comeu('verdura', 'Batata cozida'));
  assert.ok(comeu('verdura', 'Salada de alface'));
  assert.ok(!comeu('verdura', 'Salada de alface', 'Café da manhã'));
  assert.ok(!comeu('verdura', 'Salada de alface', 'Almoço', 2));
  assert.ok(comeu('feijao', 'Arroz, feijão, ovo frito e salada'));
  assert.ok(comeu('integral', 'Arroz integral, feijão, ovo frito e salada'));
  assert.ok(!comeu('integral', 'Arroz, feijão, ovo frito e salada'));
  assert.ok(!comeu('bebida', 'Água'));
});

/* uma semana com `feitos` dias de fruta e `anotados` dias com alguma refeição */
function semana(feitos, { meta = 4, como, anotados = 7, hist, extra = {} } = {}) {
  const docs = { passo: { id: 'fruta', nivel: 1, meta, ini: INI, como, hist }, ...extra };
  for (let n = 0; n < anotados; n++)
    docs['m' + n] = refeicao(dia(n), 'Lanche', n < feitos ? 'Banana' : 'Pão francês');
  return P.resultado(docs, P.andamento(docs, dia(7)));
}

test('cada linha do ritmo', () => {
  assert.equal(semana(4, { como: 'facil' }).meta, 5);
  assert.equal(semana(4, { como: 'deu' }).meta, 5);
  assert.equal(semana(4).meta, 5);
  assert.equal(semana(5, { meta: 5 }).meta, 5);
  assert.equal(semana(4, { como: 'dificil' }).meta, 4);
  assert.equal(semana(2).meta, 4);
  assert.equal(semana(1).meta, 3);
  assert.equal(semana(0, { meta: 2 }).meta, 2);
  const h = (meta, feitos) => [{ id: 'fruta', nivel: 1, meta, feitos }];
  assert.ok(semana(1, { hist: h(4, 1) }).naoEncaixou);
  assert.ok(semana(5, { meta: 5, hist: h(5, 5) }).firme);
});

test('semana sem registro, de viagem ou parada não baixa nem sobe', () => {
  assert.deepEqual(limpo(semana(0, { anotados: 2 })), { conta: false, meta: 4 });
  const extra = { e: { type: 'evento', date: dia(2), ate: dia(3), tipo: 'viagem' } };
  assert.deepEqual(limpo(semana(1, { extra })), { conta: false, meta: 4 });
  const docs = { passo: { id: 'fruta', meta: 4, ini: INI } };
  assert.equal(P.resultado(docs, P.andamento(docs, dia(25))).meta, 3);
});

test('integral troca o arroz com o mesmo peso', () => {
  const x = app.MENU[1][1].find(y => y[0] == 'Arroz, feijão, ovo frito e salada');
  const y = P.integral(x);
  assert.equal(y[0], 'Arroz integral, feijão, ovo frito e salada');
  assert.ok(y[1] < x[1] && x[1] - y[1] < 10);
  assert.ok(y[4].includes('integral'));
  assert.equal(P.versao(y[0], 1)[0], y[0]);
  assert.equal(x[4], 'arroz feijao ovof salada', 'o MENU não muda');
});

const PERFIS = [
  {},
  { sexo: 'm', peso: 85, altura: 178, obj: 'emagrecer' },
  { dieta: ['v'] },
  { orc: 90 },
  { doe: ['gest'] },
  { doe: ['has'], idade: 62, gasto: 'eco' },
];
test('sem passo, o cardápio é o mesmo; com passo, cumpre a meta em 6 perfis', () => {
  app.relogio(Date.parse(INI + 'T12:00:00'));
  for (const [n, x] of PERFIS.entries()) {
    const p = { ...BASE, ...x };
    app.pfDe(p, {});
    const sem = app.semana();
    for (const id of ['fruta', 'integral']) {
      if (!pode(x).includes(id)) continue;
      app.pfDe(p, {});
      const meta = id == 'fruta' ? 5 : 3;
      app.set({ passo: { id, nivel: 1, meta, ini: INI } });
      const com = app.semana();
      const nomes = d => d.map(o => o?.x[0]).filter(Boolean);
      const dias = com.dias.filter(d =>
        nomes(d).some(m => P.feitoEm(id, 1, { m: refeicao(INI, 'Almoço', m) }, INI)),
      );
      if (p.orc)
        assert.ok(
          /* orçamento apertado demais para o cardápio: o passo custa no máximo 3% a mais */
          com.total <= Math.max(p.orc, sem.total) * 1.03,
          'orçamento ' + com.total + ' ' + sem.total,
        );
      for (const o of com.dias.flat()) {
        if (!o) continue;
        for (const t of p.dieta) assert.ok(o.x[3].includes(t), o.x[0]);
      }
    }
    app.pfDe(p, { passo: { fora: true, id: 'fruta', meta: 5, ini: INI } });
    assert.deepEqual(
      limpo(app.semana().dias.map(d => d.map(o => o?.x[0]))),
      limpo(sem.dias.map(d => d.map(o => o?.x[0]))),
      'perfil ' + n,
    );
  }
});

/* o que vai para o prato no dia: porção e reforços contam */
const comidoNoDia = s =>
  s.dias.reduce((t, d, n) => {
    const { f, extras } = s.planos[n];
    const pratos = d.reduce((a, o, i) => a + (o ? o.x[1] * f[i] : 0), 0);
    return t + pratos + extras.reduce((a, o) => a + o.x[1], 0);
  }, 0) / 7;

/* um dia só varia demais: vale a média de várias semanas */
test('o passo não infla as calorias da semana, em 6 perfis', () => {
  for (const [n, x] of PERFIS.entries()) {
    const p = { ...BASE, ...x };
    for (const id of ['fruta', 'integral']) {
      if (!pode(x).includes(id)) continue;
      const razoes = [0, 10, 20, 30, 40].map(d => {
        const ini = dia(d);
        app.relogio(Date.parse(ini + 'T12:00:00'));
        app.pfDe(p, {});
        const sem = comidoNoDia(app.semana());
        app.pfDe(p, {});
        app.set({ passo: { id, nivel: 1, meta: id == 'fruta' ? 5 : 3, ini } });
        return comidoNoDia(app.semana()) / sem;
      });
      const media = razoes.reduce((a, b) => a + b, 0) / razoes.length;
      /* gestante não tem meta de calorias: a porção não desconta a fruta a mais */
      assert.ok(media <= (p.doe?.includes('gest') ? 1.08 : 1.065), `perfil ${n} ${id}: ${media}`);
    }
  }
});

test('a compra fixa não muda no meio da semana', () => {
  app.relogio(Date.parse(INI + 'T12:00:00'));
  app.pfDe(BASE, {});
  app.virarSemana();
  app.relogio(Date.parse(dia(1) + 'T12:00:00'));
  const antes = app.virarSemana().dias.map(d => d.map(o => o?.x[0]));
  app.set({ passo: { id: 'fruta', nivel: 1, meta: 5, ini: dia(1) } });
  assert.deepEqual(limpo(app.virarSemana().dias.map(d => d.map(o => o?.x[0]))), limpo(antes));
});

test('desligar o passo não tira da semana o integral já comprado', () => {
  app.relogio(Date.parse(INI + 'T12:00:00'));
  app.pfDe(BASE, { passo: { id: 'integral', nivel: 1, meta: 3, ini: INI } });
  app.guardar('passo-prato-compra', '');
  app.virarSemana();
  app.relogio(Date.parse(dia(1) + 'T12:00:00'));
  const nomes = () => limpo(app.virarSemana().dias.map(d => d.map(o => o?.x[0])));
  const antes = nomes();
  assert.ok(antes.flat().some(n => n?.startsWith('Arroz integral') || /arroz integral/.test(n)));
  app.set({ passo: { fora: true, id: 'integral', meta: 3, ini: INI } });
  assert.deepEqual(nomes(), antes);
});

test('voltar da pausa mantém o que estava marcado', () => {
  const passo = { id: 'bebida', meta: 3, ini: INI, pausado: dia(2), ajustes: { [INI]: true } };
  const volta = limpo(P.retomar({ passo }, dia(5)));
  assert.equal(volta.ini, dia(3));
  assert.deepEqual(volta.ajustes, { [dia(3)]: true });
});

test('o backup confere todos os valores do passo', async () => {
  globalThis.window ??= globalThis;
  await import('../gerado/aparelho/backup.js');
  const volta = passo => {
    const docs = { passo: { type: 'passo', ...passo } };
    const r = window.Backup.ler(window.Backup.montar({ prof: null, docs }, {}, [], INI), {});
    return r.docs?.passo;
  };
  const bom = {
    id: 'fruta',
    nivel: 2,
    meta: 5,
    ini: INI,
    como: 'deu',
    fora: false,
    guardado: true,
    pausado: INI,
    ajustes: { [INI]: true },
    firmes: { feijao: 1 },
    reoferta: ['fruta'],
    hist: [{ id: 'fruta', nivel: 1, meta: 4, feitos: 4 }],
  };
  assert.deepEqual(volta(bom), { type: 'passo', ...bom });
  const ruins = {
    id: 'x',
    nivel: 3,
    meta: 99,
    ini: 'ontem',
    como: 'x',
    fora: 'sim',
    guardado: 1,
    pausado: true,
    ajustes: { [INI]: 'x' },
    firmes: { x: 1 },
    reoferta: ['x'],
    hist: [{}],
  };
  for (const [k, v] of Object.entries(ruins)) assert.equal(volta({ ...bom, [k]: v }), undefined, k);
});
