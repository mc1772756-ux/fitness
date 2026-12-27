// O dia ajustado ao horário de acordar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const codigo = readFileSync(new URL('../gerado/app/acordar.js', import.meta.url), 'utf8');
const emMin = h => +h.slice(0, 2) * 60 + +h.slice(3);
const ctx = vm.createContext({ emMin });
vm.runInContext(codigo, ctx);
const ajustar = vm.runInContext('ajustarHorarios', ctx);
const P = {
  hacorda: '07:00',
  hcafe: '07:30',
  halm: '12:30',
  hlan: '16:00',
  hjan: '19:30',
  hdorme: '23:00',
  hora: '08:00',
};

test('sem resposta, nada muda', () => {
  assert.deepEqual({ ...ajustar(P) }, P);
});

test('acordar mais tarde atrasa café, treino da manhã e almoço colado', () => {
  const r = ajustar(P, '10:00');
  assert.deepEqual([r.hcafe, r.hora, r.halm, r.hlan, r.hjan], [
    '10:30',
    '11:00',
    '13:00',
    '16:00',
    '19:30',
  ]);
});

test('acordar mais cedo adianta café e treino, sem mexer no resto', () => {
  const r = ajustar(P, '05:30');
  assert.deepEqual([r.hcafe, r.hora, r.halm], ['06:00', '06:30', '12:30']);
});

test('treino da tarde só muda se cair antes de levantar', () => {
  assert.equal(ajustar({ ...P, hora: '18:00' }, '10:00').hora, '18:00');
  assert.equal(ajustar({ ...P, hora: '13:00' }, '13:00').hora, '14:00');
});

test('acordar de amanhã muda a hora de dormir de hoje, também perto da meia-noite', () => {
  assert.equal(ajustar(P, undefined, '05:30').hdorme, '21:30');
  assert.equal(ajustar(P, undefined, '09:00').hdorme, '01:00');
});

test('o backup aceita a resposta e recusa hora inválida', async () => {
  await import('../gerado/aparelho/backup.js');
  const ler = h =>
    globalThis.Backup.ler(
      JSON.stringify({
        app: 'passo-e-prato',
        versao: 1,
        docs: { 'acordar-2026-12-27': { type: 'acordar', date: '2026-12-27', h } },
      }),
      {},
    );
  assert.equal(ler('09:30').docs['acordar-2026-12-27'].h, '09:30');
  assert.ok(ler('99:99').erro);
});
