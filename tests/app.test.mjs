// Testa as funções puras do index.html (entre @evolucao e @fim).
import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoDoApp } from './fonte.mjs';

const html = codigoDoApp();
const codigo = [...html.matchAll(/\/\* @evolucao[\s\S]*?\/\* @fim \*\//g)]
  .map(m => m[0])
  .join('\n');
const { evoluir, momento, corDe, contraste, legivel, oklab } = new Function(
  `${codigo}; return { evoluir, momento, corDe, contraste, legivel, oklab };`,
)();

const treinos = (...lista) =>
  lista.map(([date, fb, extra], i) => ({ date, fb, at: i + 1, ids: ['agachamento'], ...extra }));
const degrau = (lista, opcoes = {}) =>
  evoluir(lista, { hoje: lista.at(-1).date, ...opcoes }).agachamento.st;

test('dois treinos fáceis seguidos sobem um degrau', () => {
  assert.equal(degrau(treinos(['2026-01-05', 'facil'])), 0);
  assert.equal(degrau(treinos(['2026-01-05', 'facil'], ['2026-01-07', 'facil'])), 1);
});

test('quem tem doença, remédio ou limitação precisa de quatro', () => {
  const f = n =>
    treinos(
      ...Array.from({ length: n }, (_, i) => [
        `2026-01-${String(5 + i).padStart(2, '0')}`,
        'facil',
      ]),
    );
  assert.equal(degrau(f(3), { lento: true }), 0);
  assert.equal(degrau(f(4), { lento: true }), 1);
});

test('o degrau para no 4', () => {
  assert.equal(
    degrau(
      treinos(
        ...Array.from({ length: 20 }, (_, i) => [
          `2026-01-${String(1 + i).padStart(2, '0')}`,
          'facil',
        ]),
      ),
    ),
    4,
  );
});

test('treino na medida zera a sequência', () => {
  assert.equal(
    degrau(treinos(['2026-01-05', 'facil'], ['2026-01-07', 'bom'], ['2026-01-09', 'facil'])),
    0,
  );
});

test('difícil desce um degrau já no próximo, nunca abaixo de zero', () => {
  const sobe = [
    ['2026-01-01', 'facil'],
    ['2026-01-02', 'facil'],
  ];
  assert.equal(degrau(treinos(...sobe, ['2026-01-03', 'dificil'])), 0);
  const r = evoluir(treinos(['2026-01-03', 'dificil']), { hoje: '2026-01-03' });
  assert.deepEqual([r.agachamento.st, r.agachamento.al], [0, true]);
});

test('difícil em um exercício alivia só ele; falta de fôlego não muda a dificuldade', () => {
  const ids = ['agachamento', 'ponte'];
  const um = [{ date: '2026-01-05', fb: 'dificil', dif: ['ponte'], ids, at: 1 }];
  const r = evoluir(um, { hoje: '2026-01-05' });
  assert.deepEqual([r.ponte.al, !!r.agachamento.al], [true, false]);
  const ar = [{ date: '2026-01-05', fb: 'dificil', falta: 'folego', ids, at: 1 }];
  assert.ok(!evoluir(ar, { hoje: '2026-01-05' }).ponte.al);
});

test('dor desce dois degraus só no exercício que doeu', () => {
  const ids = ['agachamento', 'ponte'];
  const lista = [1, 2, 3, 4].map(d => ({ date: `2026-01-0${d}`, fb: 'facil', ids, at: d }));
  lista.push({ date: '2026-01-05', fb: 'dor', dor: ['agachamento'], ids, at: 5 });
  const r = evoluir(lista, { hoje: '2026-01-05' });
  assert.deepEqual(
    [r.agachamento.st, r.agachamento.dor, r.ponte.st, r.ponte.dor],
    [0, true, 2, false],
  );
});

test('parar 10 dias desce um degrau e 21 dias recomeça', () => {
  const lista = treinos(...[1, 2, 3, 4].map(d => [`2026-01-0${d}`, 'facil']));
  assert.equal(evoluir(lista, { hoje: '2026-01-13' }).agachamento.st, 2);
  assert.equal(evoluir(lista, { hoje: '2026-01-14' }).agachamento.st, 1);
  assert.equal(evoluir(lista, { hoje: '2026-01-25' }).agachamento.st, 0);
});

test('aumentar o peso recomeça as repetições', () => {
  const lista = treinos(['2026-01-01', 'facil'], ['2026-01-02', 'facil']);
  assert.equal(
    evoluir(lista, { hoje: '2026-01-02', zera: { agachamento: 2 } }).agachamento,
    undefined,
  );
});

test('registros antigos, sem exercícios ou resposta, não mudam nada', () => {
  assert.deepEqual(evoluir([{ date: '2026-01-01', at: 1 }], { hoje: '2026-01-02' }), {});
  assert.equal(degrau(treinos(['2026-01-01'], ['2026-01-02'])), 0);
});

const h = t => {
  const [a, b] = t.split(':').map(Number);
  return a * 60 + b;
};
test('o momento segue a hora, com treino em primeiro lugar', () => {
  const o = { treino: h('18:30') };
  for (const [t, m] of [
    ['06:00', 'sono'],
    ['06:29', 'sono'],
    ['06:30', 'nascer'],
    ['07:29', 'nascer'],
    ['07:30', 'manha'],
    ['08:00', 'manha'],
    ['15:00', 'tarde'],
    ['17:30', 'treino'],
    ['19:59', 'treino'],
    ['20:30', 'noite'],
    ['22:00', 'sono'],
    ['02:00', 'sono'],
  ])
    assert.equal(momento(h(t), o), m, t);
  assert.equal(momento(h('17:29')), 'tarde');
  assert.equal(momento(h('17:30')), 'por');
  assert.equal(momento(h('18:29')), 'por');
  assert.equal(momento(h('18:30')), 'noite');
  assert.equal(momento(h('05:45'), { treino: h('06:00') }), 'treino');
});

test('quem dorme de dia tem cores frias de dia', () => {
  const o = { dorme: h('08:00'), cafe: h('15:00'), almoco: h('19:00'), jantar: h('01:00') };
  assert.equal(momento(h('11:00'), o), 'sono');
  assert.equal(momento(h('16:00'), o), 'manha');
  assert.equal(momento(h('07:30'), o), 'sono');
});

test('nascer e pôr do sol com horários fora do comum', () => {
  const tarde = { cafe: h('11:30'), almoco: h('14:00'), jantar: h('20:00') };
  assert.equal(momento(h('11:00'), tarde), 'nascer');
  assert.equal(momento(h('12:30'), tarde), 'manha');
  /* jantar cedo: o pôr do sol nunca entra na manhã */
  const cedo = { almoco: h('12:30'), jantar: h('13:45') };
  assert.equal(momento(h('12:00'), cedo), 'manha');
  assert.equal(momento(h('12:40'), cedo), 'por');
  assert.equal(momento(h('12:45'), cedo), 'noite');
  /* quem dorme de dia: o nascer segue o café da pessoa */
  const dia = { dorme: h('08:00'), cafe: h('15:00'), almoco: h('19:00'), jantar: h('01:00') };
  assert.equal(momento(h('15:00'), dia), 'nascer');
  assert.equal(momento(h('23:30'), dia), 'por');
  assert.equal(momento(h('07:30'), dia), 'sono');
});

test('em qualquer minuto do dia o texto tem contraste para ler', () => {
  for (let t = 0; t < 1440; t++) {
    const c = corDe(t, { treino: h('18:30') });
    assert.match(c, /^#[0-9a-f]{6}$/);
    assert.ok(Math.max(contraste(c, '#0d0f14'), contraste(c, '#ffffff')) >= 4.3, `${t} ${c}`);
    assert.ok(contraste(legivel(c, '#ffffff'), '#ffffff') >= 4.5, `${t} claro`);
    assert.ok(contraste(legivel(c, '#0c1118'), '#0c1118') >= 4.5, `${t} escuro`);
  }
});

test('a cor muda aos poucos', () => {
  const dif = (a, b) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i]));
  for (let t = 0; t < 1440; t++) assert.ok(dif(corDe(t), corDe(t + 1)) < 0.03, String(t));
});
