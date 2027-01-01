import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ler = f => readFileSync(new URL(`../gerado/${f}`, import.meta.url), 'utf8');

function carregar(arquivo, extra = {}) {
  const ctx = { window: {}, document: { getElementById: () => null }, ...extra };
  vm.createContext(ctx);
  vm.runInContext(ler(arquivo), ctx);
  return ctx.window;
}

test('anilhas: peso total vira barra e anilhas de cada lado', () => {
  const { Anilhas } = carregar('app/anilhas.js');
  assert.equal(Anilhas.texto(40, 20), 'Barra de 20 + 10 de cada lado');
  assert.equal(Anilhas.texto(75, 20), 'Barra de 20 + 25 + 2,5 de cada lado');
  assert.equal(Anilhas.texto(20, 20), 'Só a barra de 20 kg');
  assert.equal(Anilhas.texto(41, 20), 'Dá 40 kg: barra de 20 + 10 de cada lado');
  assert.equal(Anilhas.texto(100, 0), '25 + 25 kg de cada lado');
  assert.match(Anilhas.texto(12, 20), /Menos que a barra/);
});

test('comi fora: anota na refeição da hora, sem carne para vegetariano', () => {
  const feitas = [];
  let carne = true;
  const janela = {
    Fora: {
      pode: () => carne,
      valores: ing => ({ kcal: 'contra' in ing ? 700 : 600, p: 20 }),
    },
  };
  const { ComiFora } = carregar('fora/comi.js', {
    window: janela,
    ready: () => true,
    pf: () => ({}),
    MENU: [['Café da manhã'], ['Almoço'], ['Lanche'], ['Jantar']],
    addMeal: (nome, itens) => feitas.push([nome, itens[0].kcal]),
  });
  assert.deepEqual([7, 12, 16, 21].map(ComiFora.daHora), [0, 1, 2, 3]);
  ComiFora.anotar();
  carne = false;
  ComiFora.anotar();
  assert.deepEqual(
    feitas.map(f => f[1]),
    [700, 600],
  );
});
