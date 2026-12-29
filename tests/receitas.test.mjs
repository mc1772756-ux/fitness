// O texto do preparo combina com as quantidades, e a lista de compras com o peso cru.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
const receitas = app.MENU.flatMap(([, lista]) => lista).filter(x => x[6] && x[5]);
const erradas = f => Array.from(receitas.filter(f), x => `${x[0]}: ${x[6]}`);

test('receita com dois ovos ou mais não fala em um ovo só', () => {
  assert.ok(receitas.length >= 400);
  assert.deepEqual(
    erradas(x => x[5].ovo >= 100 && /\bo ovo\b/i.test(x[6])),
    [],
  );
  assert.deepEqual(
    erradas(x => x[5].ovo === 50 && /\bos ovos\b/i.test(x[6])),
    [],
  );
});

test('lombo, linguiça e hambúrguer avisam para cozinhar bem', () => {
  const bem = /por dentro|pressão|\basse\b|já assado|louro|cozinh/i;
  assert.deepEqual(
    erradas(
      x => (x[5].porco || x[5].linguica || /^Hambúrguer.*carne/.test(x[0])) && !bem.test(x[6]),
    ),
    [],
  );
});

test('legume junto com água leva tempo de cozimento', () => {
  assert.deepEqual(
    erradas(x => /um pouco de água\.(?! (Cozinhe|Tampe|Regue))/i.test(x[6])),
    [],
  );
});

test('a lista de compras traz carne e feijão pelo peso cru', () => {
  const lista = nome => {
    const x = receitas.find(r => r[0] === nome);
    const dia = [{ x, f: x[4].split(' ') }];
    return Object.fromEntries(app.compras([dia], [{ f: 1, extras: [] }]));
  };
  const frango = lista('Arroz, feijão e frango grelhado');
  assert.equal(frango['Frango grelhado'], '170 g (cru)');
  assert.equal(frango['Feijão'], '40 g (cru)');
  const coxa = lista('Arroz, feijão e coxa de frango');
  assert.equal(coxa['Frango (coxa sem pele)'], '260 g (cru, com osso)');
  assert.equal(lista('Feijoada de legumes')['Feijão preto'], '80 g (cru)');
});

test('ovo cozido na air fryer está no cardápio, com tempo e sem panela no fogo', () => {
  const ovo = receitas.find(x => x[0] === 'Ovo cozido na air fryer');
  assert.ok(ovo);
  assert.match(ovo[6], /na air fryer a 130 °C por 15 minutos/);
});
