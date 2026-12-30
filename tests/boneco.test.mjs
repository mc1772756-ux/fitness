// Desenha o boneco com músculos em todos os exercícios, sexos, vistas e momentos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { doIndex } from './fonte.mjs';
import { readFileSync, existsSync } from 'node:fs';

const ler = nome => readFileSync(new URL(`../gerado/app/${nome}.js`, import.meta.url), 'utf8');
const nomes = ['forma', 'musculos', 'roupa', 'cabeca', 'corpo'].map(n => `boneco/${n}`);
const extras = ['novos/registro', 'novos/pernas', 'novos/tronco', 'novos/bracos'].filter(n =>
  existsSync(new URL(`../gerado/app/${n}.js`, import.meta.url)),
);
const codigo = [...nomes, 'figuras', ...extras]
  .map(n => (n === 'figuras' ? doIndex('app/figuras') : ler(n)))
  .join('\n;\n');

const { EX, desenhar } = new Function(`
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = { matches: true }, document = {}, addEventListener = () => {};
  const requestAnimationFrame = () => {};
  ${codigo}
  return { EX, desenhar: (sexo, ...a) => { corpo = sexo; return draw(...a); } };
`)();

test('todo exercício é desenhado sem número quebrado', () => {
  for (const id of Object.keys(EX))
    for (const sexo of ['f', 'm'])
      for (const giro of [0, 30, 60, 90, 120, 180, 270, 359])
        for (let tempo = 0; tempo <= 6000; tempo += 250)
          assert.doesNotMatch(
            desenhar(sexo, id, tempo, giro),
            /NaN|undefined|Infinity/,
            `${id} ${sexo} ${giro} ${tempo}`,
          );
});

test('o ciclo da caminhada e da marcha fecha sem salto', () => {
  for (const [id, ciclo] of [
    ['caminhada', 1520],
    ['marcha', 1920],
  ])
    assert.equal(desenhar('m', id, 0, 30), desenhar('m', id, ciclo, 30), id);
});

test('desenhar continua leve', () => {
  const ids = Object.keys(EX);
  const inicio = performance.now();
  for (let i = 0; i < 600; i++) desenhar('f', ids[i % ids.length], i * 40, 30);
  const media = (performance.now() - inicio) / 600;
  console.log(`média por quadro: ${media.toFixed(2)} ms`);
  assert.ok(media < 6, `${media} ms`);
});
