import test from 'node:test';
import assert from 'node:assert/strict';

for (const f of ['objetivos/corrida', 'objetivos/forca', 'plano/foco']) {
  await import(`../gerado/${f}.js`);
}
const F = globalThis.Foco;
const P = Object.fromEntries(globalThis.ObjPlanos.map(p => [p.id, p]));
const perfil = (x = {}, care = {}) => ({
  idade: '30',
  peso: '80',
  altura: '175',
  obj: 'saude',
  doe: [],
  rem: [],
  lim: [],
  ...x,
  care: { d: {}, ...care },
});
const comPrograma = (id, mais = {}) => ({
  objetivo: { ativo: id, planos: { [id]: { passo: 0 } }, ...mais },
});

test('sem nada preenchido, nada muda', () => {
  const p = F.aplicar(perfil(), {});
  assert.deepEqual([p.obj, p.ritmoFinal, p.areas, p.programa], ['saude', 'normal', [], '']);
  assert.equal(F.series(p), 0);
  assert.equal(F.minutos(p), 0);
});

test('ritmo puxado só para quem não informou problema', () => {
  assert.equal(F.aplicar(perfil({ ritmo: 'puxado' }), {}).ritmoFinal, 'puxado');
  const casos = [
    { idade: '65' },
    { idade: '16' },
    { doe: ['has'] },
    { rem: ['betab'] },
    { lim: ['joelho'] },
    { peso: '130' },
    { pend: true },
  ];
  for (const c of casos) {
    assert.equal(F.aplicar(perfil({ ritmo: 'puxado', ...c }), {}).ritmoFinal, 'normal');
  }
});

test('barriga ativa leva a dieta para emagrecer, respeitando as travas', () => {
  const docs = comPrograma('barriga');
  assert.equal(F.aplicar(perfil(), docs).obj, 'emagrecer');
  assert.deepEqual(F.aplicar(perfil(), docs).areas, ['a']);
  assert.equal(F.aplicar(perfil({ peso: '50' }), docs).obj, 'saude');
  assert.equal(F.aplicar(perfil({}, { d: { ta: 1 } }), docs).obj, 'saude');
});

test('pós-parto e lesão deixam o treino leve; alerta desliga a ligação', () => {
  assert.equal(F.aplicar(perfil({ ritmo: 'puxado' }), comPrograma('lesao')).ritmoFinal, 'leve');
  const p = F.aplicar(perfil({ obj: 'emagrecer' }), comPrograma('posparto'));
  assert.equal(p.obj, 'saude');
  assert.equal(F.ativo(comPrograma('barriga', { alerta: true })), null);
});

test('foco acrescenta só exercício permitido e não repete área já treinada', () => {
  const HL = { agachamento: 'tg', remada: 'cb', puxada: 'cb', prancha: 'a' };
  const r = F.reforcar(['agachamento'], ['c', 'g'], id => id !== 'remada', HL);
  assert.deepEqual(r, ['agachamento', 'puxada']);
});

test('próximas datas respeitam o descanso e os dias de força', () => {
  // 24/12/2026 é quinta. Força: segunda, quarta e sexta.
  const c = F.proximas(P.corrida, { passo: 0 }, '2026-12-24', [1, 3, 5], 3);
  assert.deepEqual(c, ['2026-12-24', '2026-12-26', '2026-12-29']);
  const b = F.proximas(P.barra, { passo: 0, ult: '2026-12-23' }, '2026-12-24', [1, 3, 5], 2);
  assert.deepEqual(b, ['2026-12-25', '2026-12-28']);
  assert.deepEqual(F.proximas(P.barra, { passo: 36 }, '2026-12-24', [1, 3, 5]), []);
  assert.equal(F.proximas(P.corrida, { passo: 0 }, '2026-12-24', [0, 1, 2, 3, 4, 5, 6]).length, 6);
});

test('doença do coração ou insulina: o programa não muda o objetivo da dieta', () => {
  const docs = comPrograma('barriga');
  for (const care of [{ d: { cardio: 1 } }, { d: { dm1: 1 } }, { noDef: true }, { block: true }]) {
    const p = F.aplicar(perfil({ obj: 'saude' }, care), docs);
    assert.equal(p.obj, 'saude');
  }
});

test('sedentário não ganha ritmo puxado', () => {
  for (const hist of ['nunca', '6m']) {
    const p = F.aplicar(perfil({ ritmo: 'puxado', hist }), {});
    assert.equal(p.ritmoFinal, 'normal');
  }
});
