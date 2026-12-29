// Início: a escolha do destaque (uma coisa só, a próxima do dia).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const window = {};
new Function(
  'window',
  readFileSync(new URL('../gerado/inicio/proximo.js', import.meta.url), 'utf8'),
)(window);
const refeicoes = [
  ['07:30', true],
  ['12:30', true],
  ['16:00', true],
  ['20:00', true],
].map(([hora, faz]) => ({ hora, faz, anotada: false }));
const escolher = e =>
  window.Proximo.escolher({
    semPerfil: false,
    perguntaSono: false,
    agora: 600,
    treino: '18:30',
    refeicoes,
    ...e,
  });

test('sem perfil vem antes de tudo; depois a pergunta do sono', () => {
  assert.equal(escolher({ semPerfil: true, perguntaSono: true }).tipo, 'perfil');
  assert.equal(escolher({ perguntaSono: true }).tipo, 'sono');
});

test('treino ou refeição: o que vier antes', () => {
  assert.deepEqual(escolher({}), { tipo: 'refeicao', refeicao: 1, hora: '12:30' });
  assert.deepEqual(escolher({ treino: '11:00' }), { tipo: 'treino', hora: '11:00' });
});

test('refeição anotada, que não faz ou passada há mais de 90 minutos é pulada', () => {
  const r = refeicoes.map((x, i) => ({ ...x, anotada: i == 1, faz: i != 2 }));
  assert.equal(escolher({ refeicoes: r }).tipo, 'treino');
  assert.equal(escolher({ agora: 14 * 60 + 1, treino: null }).refeicao, 2);
});

test('nada faltando: por hoje é só', () => {
  assert.equal(escolher({ agora: 23 * 60, treino: null }).tipo, 'fim');
});
