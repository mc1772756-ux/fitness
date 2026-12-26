// "Começar por voz": o que começa, o que cancela e o que manda descansar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const win = {};
const codigo = readFileSync(new URL('../gerado/voz/comecar.js', import.meta.url), 'utf8');
new Function('window', 'document', 'addEventListener', codigo)(
  win,
  { getElementById: () => null },
  () => {},
);

const FRASES = {
  comecar: 'começar|pode começar|bora|vamos lá|pode ir|manda ver',
  cancelar: 'não|cancela|parar|sair|depois',
  alerta: 'tô com dor|tontura|meu joelho doendo|fiquei enjoado',
};

test('entende os jeitos de começar, cancelar e avisar que está mal', () => {
  for (const [esperado, frases] of Object.entries(FRASES))
    for (const f of frases.split('|')) assert.equal(win.Comecar.entender(f), esperado, f);
  assert.equal(win.Comecar.entender('a música é muito boa'), null);
});
