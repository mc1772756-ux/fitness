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
      /^(tabela\/(dados|extras)|fala\/interpretar|memoria\/(datas|imprevistos|perguntas)|voz\/conversa)\.js$/,
    ponte: `Object.assign(globalThis.__app, { ler: (t, d) => window.FraseLivre.ler(t, d) });`,
  });
  const ler = t => app.ler(t, new Date('2026-01-05T12:00:00'));
  for (const t of ['meu peito ta doendo', 'to com tontua', 'comi pao e quero me matar'])
    assert.ok(['mal', 'crise'].includes(ler(t).trava), t);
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
