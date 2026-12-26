// Lembretes de água e sono perto da meia-noite: horários sempre válidos (HHMMSS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { nucleo } from './fonte.mjs';

const codigo =
  nucleo() + readFileSync(new URL('../gerado/aparelho/lembretes.js', import.meta.url), 'utf8');
const janela = {};
vm.runInNewContext(codigo, {
  window: janela,
  document: { getElementById: () => null },
  localStorage: { getItem: () => JSON.stringify({ agua: true, sono: true }), setItem() {} },
});
const L = janela.Lembretes;
const VALIDO = /^([01]\d|2[0-3])[0-5]\d00$/;

for (const [cafe, dorme] of [
  ['07:00', '23:00'],
  ['07:00', '00:15'],
  ['07:00', '02:00'],
  ['20:00', '03:00'],
  ['23:30', '00:30'],
  ['06:00', '23:59'],
]) {
  test(`café ${cafe}, dorme ${dorme}: horários válidos`, () => {
    const linhas = L.eventos(
      { hcafe: cafe, hdorme: dorme, care: {} },
      '20261226',
      '20261226T000000Z',
    );
    const horas = linhas.filter(l => l.startsWith('DTSTART')).map(l => l.split('T').pop());
    assert.ok(horas.length >= 1);
    for (const h of horas) assert.match(h, VALIDO);
  });
}

test('dormir às 00:15: aviso de sono às 23:45', () => {
  const linhas = L.eventos({ hcafe: '07:00', hdorme: '00:15', care: {} }, '20261226', 'x');
  assert.ok(linhas.includes('DTSTART:20261226T234500'));
});

test('dormir às 03:00: aviso de sono às 02:30; água às 21:30 e 00:00 com café às 20:00', () => {
  const linhas = L.eventos({ hcafe: '20:00', hdorme: '03:00', care: {} }, '20261226', 'x');
  const horas = linhas.filter(l => l.startsWith('DTSTART')).map(l => l.split('T').pop());
  assert.ok(horas.includes('023000'));
  assert.deepEqual([...L.horariosDeAgua({ hcafe: '20:00', hdorme: '03:00' })], [1290, 1440]);
});
