// Correções do teste de 1 ano e gosto que não é para sempre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';
import '../gerado/sono/sono-analise.js';
import '../gerado/sono/sono.js';
import '../gerado/padroes/contas.js';

const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const abrir = (perfil = {}, docs = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const p = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  app.estado({ ...p, nivel: 'int', dias: [1, 3, 5], ...perfil }, docs);
  return app;
};
const todos = () => true;

test('motivo da recusa: o principal explica antes do acompanhamento', () => {
  const { Nao } = abrir().M;
  const l = s => s.map(x => x.split(' '));
  assert.equal(Nao.motivo(l(['atum tomate', 'sardinha tomate']), todos), 'peixe');
  assert.equal(Nao.motivo(l(['atum tomate', 'atum tomate', 'peixe tomate']), todos), 'peixe');
  assert.equal(Nao.motivo(l(['atum tomate', 'atum arroz']), todos), undefined);
  assert.equal(Nao.motivo(l(['frango tomate', 'carne tomate', 'ovo tomate']), todos), 'tomate');
  assert.equal(Nao.motivo(l(['frango tomate', 'frango tomate', 'ovo tomate']), todos), undefined);
});

test('ponto facultativo não tira o trabalho sozinho', () => {
  const app = abrir();
  const c = [{ n: 'Trabalho', dias: [1, 2, 3, 4, 5] }];
  assert.equal(app.M.Especiais.compromissos(c, '2026-02-17').length, 1);
  assert.equal(app.M.Especiais.compromissos(c, '2026-04-21').length, 0);
});

test('"Hoje tem" sai em português', () => {
  const { Imprevistos } = abrir().M;
  const f = (tipo, palavra) => Imprevistos.frase({ tipo, palavra }, 'Hoje');
  assert.equal(f('viagem', 'viajar'), 'Hoje é dia de viagem');
  assert.equal(f('doente', 'gripe'), 'Hoje é dia de se cuidar');
  assert.equal(f('festa', 'aniversario'), 'Hoje tem aniversário');
});

test('padrão falso: dia da semana não vira causa', () => {
  const docs = {};
  /* domingo sempre ruim e nunca com treino na véspera */
  for (let i = 0; i < 84; i++) {
    const d = soma('2026-01-04', i);
    const wd = new Date(d + 'T12:00Z').getUTCDay();
    docs['sono-' + d] = { type: 'sono', date: d, como: wd == 0 ? 'mal' : 'bem' };
    if ([1, 3, 5].includes(wd)) docs['treino-' + d] = { type: 'treino', date: d, fb: 'bom' };
  }
  const C = globalThis.PadroesContas;
  const c = { de: '2026-01-04', ate: soma('2026-01-04', 83), meta: 0, deitar: '23:00' };
  const par = C.pares(docs, c)[2];
  assert.equal(par.semana, 0);
  assert.equal(C.vale(par), false);
});

test('gosto marcado: pergunta depois de 4 meses e solta sem resposta', () => {
  const app = abrir({ food: { atum: -1, peixe: -1 }, fora: ['pranchaj'], temAlergia: 'sim' });
  const { Validade } = app.M;
  const d = new Date();
  const dois = n => String(n).padStart(2, '0');
  const hoje = `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  Validade.atualizar(hoje);
  assert.equal(Validade.recado(hoje), null);
  const desde = { 'nao:peixe': soma(hoje, -121), 'fora:pranchaj': hoje };
  app.M.Memoria.gravar({ desde });
  const r = Validade.recado(hoje);
  assert.match(r.t, /não gosta de peixe\. Ainda vale/);
  Validade.perguntou('nao:peixe', soma(hoje, -30));
  Validade.atualizar(hoje);
  assert.equal(app.pf().food.atum, undefined);
  assert.equal(app.pf().food.peixe, undefined);
  assert.deepEqual([...app.pf().fora], ['pranchaj']);
});

test('data marcada: o "Obrigado" de um mês antes não cala o dia', () => {
  const app = abrir();
  const { Contos, VoltaPergunta, Datas } = app.M;
  const d = new Date();
  const dois = n => String(n).padStart(2, '0');
  const hoje = `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const quando = Datas.soma(hoje, 25);
  Contos.guardar({ a: 'data', txt: 'formatura', quando });
  VoltaPergunta.conto(hoje).b[0].faz();
  assert.equal(app.M.Memoria.recusado(VoltaPergunta.conto(hoje)?.id), false);
  const chave = 'conto:' + Contos.lista()[0].chave;
  assert.equal(app.M.Memoria.ler().nao[chave], Datas.soma(quando, -1));
});
