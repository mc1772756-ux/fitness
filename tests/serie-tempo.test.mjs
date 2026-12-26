import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { nucleo } from './fonte.mjs';

const codigo =
  nucleo() + readFileSync(new URL('../gerado/app/serie-tempo.js', import.meta.url), 'utf8');

function carregar() {
  const guardado = {};
  const contexto = {
    window: {},
    Date,
    localStorage: {
      getItem: k => guardado[k] ?? null,
      setItem: (k, v) => (guardado[k] = v),
    },
  };
  vm.runInNewContext(codigo, contexto);
  return contexto.window.SerieTempo;
}

test('sem medida são 3 s por repetição, e dois lados contam em dobro', () => {
  const t = carregar();
  assert.equal(t.prever('x', 10, 1), 30);
  assert.equal(t.prever('x', 10, 2), 60);
});

test('usa a mediana do tempo real e descarta valores absurdos', () => {
  const t = carregar();
  for (const seg of [20, 22, 40]) t.anotar('x', seg, 10, 1);
  t.anotar('x', 3, 10, 1); // toque para pular
  t.anotar('x', 900, 10, 1); // celular esquecido
  assert.equal(t.prever('x', 10, 1), 22);
  assert.equal(t.prever('x', 10, 2), 44);
});

test('série por tempo com lado: preparo, um lado, troca e o outro', () => {
  const t = carregar();
  const fases = t.fases({ sec: 30, lados: 2, preparar: true });
  assert.deepEqual(
    Array.from(fases, f => f.preparo || f.lado),
    ['Prepare-se', 1, 'Troque de lado', 2],
  );
  assert.equal(fases.at(-1).ultima, true);
});

test('quem parou no segundo lado volta direto para ele', () => {
  const t = carregar();
  const fases = t.fases({ sec: 30, lados: 2, preparar: true, falta: 12, lado: 2 });
  assert.deepEqual(
    Array.from(fases, f => f.seg),
    [t.PREPARO, 12],
  );
});

test('por repetição há só o preparo; descanso não tem preparo', () => {
  const t = carregar();
  assert.equal(t.fases({ sec: 0, lados: 2, preparar: true }).length, 1);
  assert.equal(t.fases({ sec: 60, lados: 1, preparar: false }).length, 1);
});
