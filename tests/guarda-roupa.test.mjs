import test from 'node:test';
import assert from 'node:assert/strict';
await import('../gerado/jogo/guarda-roupa.js');
const { ITENS, PARTES, liberados, proximo, novos, vestido } = globalThis.Guarda;

test('sem treinos nada é liberado', () => {
  assert.equal(liberados(0).length, 0);
  assert.equal(proximo(0)[0], 'faixa');
});
test('itens em ordem, sem id repetido e com parte conhecida', () => {
  const partes = PARTES.map(p => p[0]);
  assert.equal(new Set(ITENS.map(i => i[0])).size, ITENS.length);
  ITENS.forEach((i, k) => {
    assert.ok(partes.includes(i[1]), i[0]);
    assert.ok(!k || i[3] > ITENS[k - 1][3], i[0]);
  });
});
for (const i of ITENS) {
  test(`${i[2]} libera no treino ${i[3]}`, () => {
    assert.ok(!liberados(i[3] - 1).includes(i));
    assert.ok(liberados(i[3]).includes(i));
    assert.deepEqual(novos(i[3] - 1, i[3]), [i]);
  });
}
test('não veste o que está trancado, nem item na parte errada', () => {
  assert.deepEqual(vestido({ cabeca: 'bone', roupa: 'faixa', tenis: 'x' }, 5), {});
  assert.equal(vestido({ cabeca: 'bone' }, 12).cabeca[0], 'bone');
});
test('tudo liberado: não há próximo', () => {
  assert.equal(proximo(40), null);
  assert.equal(novos(40, 41).length, 0);
});
