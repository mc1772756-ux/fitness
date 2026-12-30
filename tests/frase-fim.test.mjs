// Escolhe a frase de fim: cada situação cai na frase certa e toda frase possível tem gravação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = nome => readFileSync(new URL(`../gerado/${nome}`, import.meta.url), 'utf8');
const win = {};
new Function('window', ler('voz/frase-fim.js'))(win);
const { situacao, escolher } = win.FraseFim;

// dados de um treino comum, em uma quarta à tarde, sem nada especial
const base = {
  data: '2026-12-23',
  hora: 14,
  anteriores: ['2026-12-22'],
  recorde: false,
  dormiuMal: false,
  seguidos: false,
  curto: false,
};
const com = extra => ({ ...base, ...extra });
const sempre = n => () => n;

test('primeiro treino tem frase própria', () => {
  assert.equal(situacao(com({ anteriores: [] })), 'primeiro-treino');
});

test('voltar depois de 7 dias ou mais parado', () => {
  assert.equal(situacao(com({ anteriores: ['2026-12-16'] })), 'volta-depois-de-dias-parado');
  assert.notEqual(situacao(com({ anteriores: ['2026-12-17'] })), 'volta-depois-de-dias-parado');
});

test('recorde de carga, dormir mal, sequência e treino curto', () => {
  assert.equal(situacao(com({ recorde: true })), 'recorde-de-carga');
  assert.equal(situacao(com({ dormiuMal: true })), 'dormiu-mal-e-treinou');
  assert.equal(situacao(com({ seguidos: true })), 'sequencia-de-treinos');
  assert.equal(situacao(com({ curto: true })), 'treino-curto');
});

test('Natal e ano novo têm prioridade sobre a sequência', () => {
  assert.equal(situacao(com({ data: '2026-12-24', seguidos: true })), 'natal');
  assert.equal(situacao(com({ data: '2026-12-25' })), 'natal');
  assert.equal(situacao(com({ data: '2026-12-31', anteriores: ['2026-12-29'] })), 'ano-novo');
  assert.equal(situacao(com({ data: '2027-01-01', anteriores: ['2026-12-29'] })), 'ano-novo');
});

test('a frase do dia da semana, piadas e manhã/noite entram no sorteio', () => {
  const sorteios = new Set();
  for (let i = 0; i < 100; i++) sorteios.add(situacao(com({ hora: 6 }), sempre(i / 100)));
  assert.deepEqual([...sorteios].sort(), ['cedo', 'piadas', 'quarta-feira'].sort());
  const noite = new Set();
  for (let i = 0; i < 100; i++) noite.add(situacao(com({ hora: 21 }), sempre(i / 100)));
  assert.ok(noite.has('noite'));
  assert.ok(!noite.has('cedo'));
});

test('"dormiu mal" nunca sai na primeira frase da manhã', () => {
  for (let i = 0; i < 100; i++) {
    const id = escolher(com({ dormiuMal: true, hora: 9 }), sempre(i / 100));
    assert.notEqual(id, 'dormiu-mal-e-treinou-0');
  }
});

test('toda frase que pode sair tem gravação em voz-fim.json', () => {
  const tabela = JSON.parse(ler('vozes/voz-fim.json'));
  const casos = [];
  const extras = [
    {},
    { anteriores: ['2026-12-29'] },
    { anteriores: [] },
    { anteriores: ['2026-12-16'] },
    { recorde: true },
    { dormiuMal: true },
    { dormiuMal: true, hora: 9 },
    { seguidos: true },
    { curto: true },
    { hora: 6 },
    { hora: 21 },
  ];
  for (const e of extras)
    for (const dia of ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2026-12-23'])
      for (let i = 0; i < 60; i++) casos.push(escolher(com({ data: dia, ...e }), sempre(i / 60)));
  for (const id of new Set(casos)) assert.ok(tabela[id], `sem gravação para ${id}`);
});

test('fala do fim: a mesma situação todo dia não repete gravação em 7 dias', () => {
  const tabela = JSON.parse(ler('vozes/voz-fim.json'));
  const casos = [{}, { seguidos: true }, { curto: true }, { dormiuMal: true }, { recorde: true }];
  for (const extra of casos) {
    const saiu = [];
    for (let n = 0; n < 40; n++) {
      const data = new Date(Date.UTC(2026, 0, 5) + n * 864e5).toISOString().slice(0, 10);
      const d = com({ data, anteriores: [data], ...extra });
      const id = escolher(d, Math.random, saiu.slice(-6));
      assert.ok(!saiu.slice(-6).includes(id), `${id} repetiu`);
      assert.ok(tabela[id], id);
      saiu.push(id);
    }
  }
});
