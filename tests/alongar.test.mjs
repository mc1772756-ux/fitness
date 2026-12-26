import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const codigo = readFileSync(new URL('../gerado/app/guiado/alongar.js', import.meta.url), 'utf8');
const UM = ['alongapeito', 'alongacoxa', 'alongaombro'];

/* limitadas: os alongamentos que a pessoa não pode fazer */
function passos(total, limitadas = [], doidos = []) {
  const EX = {};
  for (const id of [...UM, 'alongaquad', 'alongapant']) EX[id] = { side: !UM.includes(id), s: [] };
  EX.alongaombro.side = true;
  const c = vm.createContext({
    EX,
    podeEx: id => !limitadas.includes(id),
    doeu: id => doidos.includes(id),
  });
  vm.runInContext(codigo, c);
  return JSON.parse(vm.runInContext(`JSON.stringify(passosAlongar(${total}))`, c));
}
const ids = l => l.map(p => p.id);

test('treino completo: quatro alongamentos que somam 3 minutos', () => {
  const l = passos(180);
  assert.deepEqual(ids(l), ['alongapeito', 'alongaquad', 'alongapant', 'alongacoxa']);
  assert.deepEqual(
    l.map(p => p.sec),
    [30, 30, 30, 30],
  );
});
test('treino curto: só peito e panturrilha, em 1 minuto', () => {
  assert.deepEqual(
    passos(60).map(p => [p.id, p.sec]),
    [
      ['alongapeito', 20],
      ['alongapant', 20],
    ],
  );
});
test('com limitação, troca pelo substituto sem repetir', () => {
  assert.deepEqual(ids(passos(180, ['alongapeito'])), [
    'alongaombro',
    'alongaquad',
    'alongapant',
    'alongacoxa',
  ]);
  assert.deepEqual(ids(passos(180, ['alongacoxa'])).at(-1), 'alongaombro');
});
test('sem nenhum possível, fica o alongamento leve', () => {
  assert.deepEqual(passos(180, [...UM, 'alongaquad', 'alongapant']), [
    { id: 'alongar', cool: 1, sec: 180 },
  ]);
});
test('alongamento que doeu fica de fora', () => {
  assert.ok(!ids(passos(180, [], ['alongapant'])).includes('alongapant'));
});
