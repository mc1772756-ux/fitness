import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL('../gerado/remedios/' + f, import.meta.url), 'utf8');
const window = {};
new Function('window', ler('lista.js') + ler('regras.js'))(window);
const { achar, analisar } = window.Encaixe;
const refeicoes = [
  { i: 0, nome: 'Café da manhã', h: '07:00' },
  { i: 1, nome: 'Almoço', h: '12:30' },
  { i: 2, nome: 'Lanche', h: '16:00' },
  { i: 3, nome: 'Jantar', h: '19:30' },
];
const ver = (...l) =>
  analisar(
    l.map(([n, h, r]) => ({ n, h, r })),
    refeicoes,
  );

test('dezenas de remédios, todos com texto e fonte oficial', () => {
  assert.ok(window.REMEDIOS.length >= 60);
  for (const r of window.REMEDIOS) {
    assert.ok(r.txt, r.nome);
    if (r.f)
      assert.match(
        r.f,
        /^https:\/\/(medlineplus\.gov|www\.(medicinesresources\.)?nhs\.uk|dailymed\.nlm\.nih\.gov)\//,
        r.nome,
      );
  }
});
test('reconhece apelido, acento e dose; o nome mais comprido vence', () => {
  assert.equal(achar('PURAN T4 50mcg').nome, 'Levotiroxina');
  assert.equal(achar('semaglutida oral').nome, 'Semaglutida em comprimido');
  assert.equal(achar('Ozempic').nome, 'Semaglutida (caneta)');
  assert.equal(achar('losartana potássica').nome, 'Losartana');
  assert.equal(achar('remédio azul'), null);
});
test('remédio em jejum adia o café, sem mexer no remédio', () => {
  const a = ver(['levotiroxina', '06:50']);
  assert.equal(a.horas[0], '07:20');
  assert.equal(a.itens[0].h, '06:50');
});
test('ferro tira leite e ovo só da refeição perto', () => {
  const a = ver(['sulfato ferroso', '12:30']);
  assert.ok(a.sem[1].comidas.includes('leite'));
  assert.equal(a.sem[0], undefined);
});
test('a organização sugerida não cria outro conflito', () => {
  const a = ver(['levotiroxina', '06:50'], ['cálcio', '08:00'], ['sulfato ferroso', '12:30']);
  const s = a.conflitos.find(c => c.texto.includes('cálcio (08:00)')).sugestao;
  const [, h] = s.match(/às (\d\d:\d\d)/);
  const depois = ver(['levotiroxina', '06:50'], ['cálcio', h], ['sulfato ferroso', '12:30']);
  assert.deepEqual(depois.conflitos, []);
});
test('remédio de risco nunca recebe sugestão de horário', () => {
  const a = ver(['glibenclamida', '10:00'], ['cálcio', '10:30']);
  for (const c of a.conflitos) if (/^glibenclamida às/.test(c.sugestao)) assert.fail(c.sugestao);
});
test('remédio desconhecido segue só o que a receita diz', () => {
  assert.equal(ver(['xyz', '07:00']).horas[0], undefined);
  assert.equal(ver(['xyz', '06:50', 'jejum']).horas[0], '07:20');
  assert.equal(ver(['xyz', '22:30', 'com']).conflitos[0].sugestao, '');
});
test('jejum é avaliado depois que o café muda de horário', () => {
  const a = ver(['levotiroxina', '07:00'], ['cálcio', '09:00']);
  assert.equal(a.horas[0], '09:00');
  assert.ok(!a.conflitos.some(c => c.texto.includes('pouco depois')));
});
test('antiácido antes ou depois da rosuvastatina pede intervalo', () => {
  assert.equal(ver(['maalox', '21:00'], ['rosuvastatina', '22:00']).conflitos.length, 1);
});
test('nomes de marca com risco de hipoglicemia são reconhecidos', () => {
  for (const n of ['Lantus', 'Amaryl', 'repaglinida']) assert.ok(achar(n).hipo, n);
});
test('omeprazol antes de comer, sem adiar o café; a caneta não mexe na refeição', () => {
  const a = ver(['omeprazol', '06:45'], ['ozempic', '08:00']);
  assert.equal(a.horas[0], undefined);
  assert.match(a.notas[0].join(), /omeprazol às 06:45, antes desta refeição/);
  assert.deepEqual(a.conflitos, []);
});
test('remédios perto da meia-noite também são comparados', () => {
  const perto = (...l) => ver(...l).conflitos.filter(c => c.texto.includes('perto demais')).length;
  assert.equal(perto(['ciprofloxacino', '00:00'], ['cálcio', '19:30']), 1);
  assert.equal(perto(['cálcio', '23:30'], ['atenolol', '00:30']), 1);
  assert.equal(perto(['ciprofloxacino', '02:00'], ['cálcio', '19:30']), 0);
});
