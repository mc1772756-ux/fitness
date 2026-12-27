// Modo cozinha: quais passos são de espera, quanto tempo pedem e como o contador escreve.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const win = {};
vm.runInContext(
  readFileSync(new URL('../gerado/pratos/cozinha.js', import.meta.url), 'utf8'),
  vm.createContext({ window: win }),
);
const { minutos, espera, relogio } = win.Cozinha;

test('o tempo sai da própria receita', () => {
  assert.equal(minutos('Cozinhe os ovos por 10 minutos'), 10);
  assert.equal(minutos('Congele por 3 horas'), 180);
  assert.equal(minutos('Grelhe por 4 minutos de cada lado'), 4);
  assert.equal(minutos('Sirva na hora'), 0);
});

test('só os passos de espera têm contador', () => {
  for (const t of ['Cozinhe o arroz', 'Asse até dourar', 'Deixe na geladeira'])
    assert.ok(espera(t), t);
  for (const t of ['Fatie o queijo', 'Refogue o frango já cozido', 'Sirva na hora', 'Amasse'])
    assert.ok(!espera(t), t);
});

test('relógio em minutos e em horas', () => {
  assert.equal(relogio(0), '0:00');
  assert.equal(relogio(605), '10:05');
  assert.equal(relogio(10800), '3:00:00');
});
