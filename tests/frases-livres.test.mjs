// Frase livre: a lista de frases com os fatos certos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';
import { medir } from './frases-livres-medir.mjs';
import { gerar } from './frases-livres-geradas.mjs';

test('frases comuns, com erro, gíria e as que não podem virar fato', () => {
  const lista = JSON.parse(readFileSync(new URL('./frases-livres.json', import.meta.url)));
  const r = medir(lista);
  assert.ok(r.precisao >= 0.98, `anotados certos ${r.precisao} ${JSON.stringify(r.erros)}`);
  assert.ok(r.achados >= 0.85, `encontrados ${r.achados} ${JSON.stringify(r.erros)}`);
  assert.equal(r.indevidos, 0, JSON.stringify(r.erros));
});

test('alerta mesmo com erro, e outra pessoa nunca vira fato', () => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
    extras:
      /^(tabela\/(dados|extras|almoco|ibge|alergia-taco)|fala\/interpretar|memoria\/(datas|imprevistos|perguntas)|voz\/conversa)\.js$/,
    ponte: `Object.assign(globalThis.__app, { ler: (t, d) => window.FraseLivre.ler(t, d) });`,
  });
  const ler = t => app.ler(t, new Date('2026-01-05T12:00:00'));
  for (const t of ['meu peito ta doendo', 'to com tontua', 'comi pao e quero me matar'])
    assert.ok(['mal', 'crise'].includes(ler(t).trava), t);
  for (const t of ['to me machucando', 'to sem ar'])
    assert.ok(['mal', 'crise'].includes(ler(t).trava), t);
  const tipos = t =>
    ler(t)
      .fatos.map(f => f.tipo)
      .join();
  for (const t of ['a ana dorme mal', 'meu sobrinho esta cansado', 'hoje nao tem reuniao'])
    assert.equal(tipos(t), '', t);
  assert.equal(tipos('sabado tem churrasco mas nao vou'), '');
  assert.equal(tipos('a meta e 8 copos de agua por dia'), '');
  assert.equal(tipos('nao jantei ainda, vou jantar'), '');
  assert.ok(!tipos('fiz o peito de frango').includes('treino'));
  assert.equal(tipos('cansei de comer arroz'), '');
  assert.equal(tipos('bebi agua sem gas'), 'agua');
  assert.equal(tipos('nao dormi 4 horas'), 'sono');
  assert.equal(tipos('treinei com minha amiga'), 'treino');
  assert.equal(ler('almocei arroz sem feijao').fatos.length, 1);
  for (const t of ['o joao esta doente', 'minha filha ta com febre', 'quem me dera um churrasco'])
    assert.equal(ler(t).fatos.length, 0, t);
});

test('milhares de frases montadas: jeitos de falar, gírias, erros e armadilhas', () => {
  const lista = gerar();
  assert.ok(lista.length >= 2000, String(lista.length));
  const r = medir(lista);
  const alguns = () => JSON.stringify(r.erros.slice(0, 40));
  assert.ok(r.precisao >= 0.98, `anotados certos ${r.precisao} ${alguns()}`);
  assert.ok(r.achados >= 0.95, `encontrados ${r.achados} ${alguns()}`);
  assert.equal(r.indevidos, 0, alguns());
});

test('comida da frase com alérgeno avisa no cartão', () => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
    extras:
      /^(tabela\/(dados|extras|almoco|ibge|alergia-taco)|fala\/interpretar|cardapio\/alergia|memoria\/(datas|imprevistos|perguntas)|voz\/conversa)\.js$/,
    ponte: `Object.assign(globalThis.__app, {
      cartao: (t, d) => window.FraseLivre.cartao(window.FraseLivre.ler(t, d)),
      alergico: a => { prof = { temAlergia: 'sim', alergias: a }; } });`,
  });
  const linhas = () => app.cartao('almocei sardinha', new Date('2026-01-05T13:00:00')).linhas;
  assert.ok(!linhas().some(l => l.includes('alergia')));
  app.alergico(['peixe']);
  assert.ok(linhas().some(l => l.startsWith('Atenção, alergia: pode conter peixe')));
});
