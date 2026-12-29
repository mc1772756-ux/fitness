import test from 'node:test';
import assert from 'node:assert/strict';
await import('../gerado/plano/rotina.js');
const { ocupado, livre, refeicao, estimar } = globalThis.Rotina;

const aula = [{ n: 'Aula', dias: [1], de: '08:00', ate: '18:00', ida: '30' }];
const noite = [{ n: 'Plantão', dias: [1], de: '19:00', ate: '07:00' }];
const base = { wd: 1, duracao: 40, pref: '12:00', acorda: '06:00', dorme: '23:00' };

test('soma o caminho e junta horários que se cruzam', () => {
  assert.deepEqual(ocupado(aula, 1), [[450, 1110]]);
  assert.deepEqual(ocupado(aula, 2), []);
});

test('turno que vira a noite ocupa a manhã seguinte', () => {
  assert.deepEqual(ocupado(noite, 1), [[1140, 1440]]);
  assert.deepEqual(ocupado(noite, 2), [[0, 420]]);
});

test('sem compromisso no dia, o horário escolhido fica', () => {
  assert.equal(livre({ ...base, compromissos: aula, wd: 3 }).h, '12:00');
});

test('nunca cai dentro do horário ocupado', () => {
  const t = livre({ ...base, compromissos: aula });
  assert.equal(t.h, '06:45');
  assert.equal(t.mudou, true);
  assert.equal(livre({ ...base, compromissos: aula, pref: '19:00' }).h, '19:00');
  assert.equal(livre({ ...base, compromissos: aula, pref: '17:00' }).h, '18:30');
});

test('brecha curta vira treino curto; sem brecha, nada', () => {
  const cheio = [{ dias: [1], de: '06:00', ate: '21:40' }];
  assert.deepEqual(livre({ ...base, compromissos: cheio }), {
    h: '21:45',
    curto: true,
    mudou: true,
  });
  const tudo = [{ dias: [1], de: '05:00', ate: '23:30' }];
  assert.equal(livre({ ...base, compromissos: tudo }), null);
});

test('refeição por dia da semana e estimativa por tamanho', () => {
  const lista = [{ i: 1, tipo: 'fixa', dias: [1, 2] }];
  assert.equal(refeicao(lista, 1, 2).tipo, 'fixa');
  assert.equal(refeicao(lista, 1, 6), null);
  assert.deepEqual(estimar('grande', 1), [850, 40]);
  assert.deepEqual(estimar('', 0), [300, 12]);
});

const mesa = ['07:00', '12:30', '16:00', '19:30'];

test('treino não cola nas refeições e diz qual', () => {
  const pedido = { ...base, compromissos: [], refeicoes: mesa };
  assert.equal(livre({ ...pedido, pref: '18:30' }).h, '18:30');
  assert.deepEqual(livre(pedido), { h: '11:45', curto: false, mudou: true, junto: 'almoço' });
  assert.equal(livre({ ...pedido, pref: '20:00' }).h, '20:30');
  assert.equal(livre({ ...pedido, pref: '18:30', duracao: 75 }).h, '18:15');
});

test('refeição não conta quando o horário vem vazio', () => {
  assert.equal(livre({ ...base, compromissos: [], refeicoes: ['', '', '', ''] }).h, '12:00');
});

test('sem folga das refeições, vale a rotina: melhor colado que sem treino', () => {
  const cheio = [
    { dias: [1], de: '05:00', ate: '12:00' },
    { dias: [1], de: '13:00', ate: '23:30' },
  ];
  assert.equal(livre({ ...base, compromissos: cheio, refeicoes: mesa }).h, '12:00');
});

test('aula com o personal afasta o treino 3 horas', () => {
  const personal = [{ dias: [1], de: '10:00', ate: '11:00', aula: true }];
  assert.equal(livre({ ...base, compromissos: personal }).h, '14:00');
  assert.equal(livre({ ...base, compromissos: personal, pref: '18:30' }).h, '18:30');
  const noMeio = [{ dias: [1], de: '13:00', ate: '14:00', aula: true }];
  assert.equal(livre({ ...base, compromissos: noMeio, acorda: '10:00', dorme: '18:00' }), null);
});

test('a folga da aula fica disponível para o botão de treino curto', () => {
  assert.equal(globalThis.Rotina.LONGE, 180);
});
