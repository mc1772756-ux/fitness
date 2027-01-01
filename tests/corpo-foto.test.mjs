import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.window = globalThis.window || {};
await import('../gerado/corpo-foto/contas.js');
await import('../gerado/corpo-foto/silhueta.js');
await import('../gerado/corpo-foto/fita.js');
const { CorpoContas: C, CorpoSilhueta: S, CorpoFita: F } = globalThis.window;
const cfg = JSON.parse(
  readFileSync(new URL('../public/corpo-foto/modelo-1/config.json', import.meta.url)),
);
const care = { d: {}, m: {} };
const p = {
  sexo: 'm',
  idade: '30',
  peso: '75',
  altura: '175',
  doe: [],
  lim: [],
  nums: 'sim',
  care,
};

test('o esperado para um homem de 175 cm e 75 kg é plausível', () => {
  const e = Object.fromEntries(cfg.medidas.map((m, i) => [m, C.esperado(cfg, p)[i]]));
  assert.ok(e.waist > 75 && e.waist < 100, String(e.waist));
  assert.ok(e.bicep > 25 && e.bicep < 37, String(e.bicep));
});

test('falta e forte: fita vence a foto, cintura nunca entra, braço só com fita', () => {
  const e = C.esperado(cfg, p);
  const cm = (m, k) => e[cfg.medidas.indexOf(m)] * k;
  const foto = Object.fromEntries(cfg.medidas.map(m => [m, { cm: cm(m, 0.9), fita: false }]));
  const s = C.situacao(cfg, p, { sim: [], nao: [], foto });
  assert.ok(s.falta.includes('calf') && s.falta.includes('chest'));
  assert.ok(!s.falta.includes('waist') && !s.falta.includes('bicep'));
  const f = C.situacao(cfg, p, { sim: [], nao: [], foto, fita: { calf: cm('calf', 1.1) } });
  assert.ok(f.forte.includes('calf'));
});

test('não aparece para menor, gestante, transtorno ou sem números', () => {
  assert.equal(C.esconder(p), false);
  for (const x of [{ idade: '16' }, { nums: 'nao' }, { doe: ['gest'] }, { care: { d: { ta: 1 } } }])
    assert.equal(C.esconder({ ...p, ...x }), true, JSON.stringify(x));
  assert.equal(C.podeOferecer({ ...p, lim: ['joelho'] }, 'calf'), false);
});

test('recorte ocupa a altura toda e fica no meio', () => {
  const m = new Float32Array(100 * 200);
  for (let y = 20; y < 180; y++) for (let x = 40; x < 60; x++) m[y * 100 + x] = 1;
  const s = S.recortar(m, 100, 200);
  assert.equal(s.length, 256 * 160);
  assert.equal(s[0 * 160 + 80], 1);
  assert.equal(s[255 * 160 + 80], 1);
  assert.equal(s[128 * 160 + 10], 0);
  assert.equal(S.recortar(new Float32Array(100), 10, 10), null);
});

test('fita: guarda os lados, usa a média e mostra a diferença', () => {
  const caixa = {
    querySelectorAll: () =>
      [
        ['calf-e', '36'],
        ['calf-d', '38,5'],
        ['waist', '84'],
      ].map(([cf, value]) => ({ dataset: { cf }, value })),
  };
  const r = F.colher(caixa, { sim: [], nao: [] });
  assert.equal(r.fita.calf, 37.3);
  assert.equal(r.fita.waist, 84);
  assert.deepEqual(F.diferencas({ lados: r.lados }), [{ m: 'calf', cm: 2.5, menor: 'esquerdo' }]);
});
