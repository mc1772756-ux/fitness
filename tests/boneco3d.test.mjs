// Posa o boneco 3D em todos os exercícios, sexos e momentos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { doIndex } from './fonte.mjs';
import { readFileSync } from 'node:fs';

const ler = nome => readFileSync(new URL(`../gerado/${nome}`, import.meta.url), 'utf8');
const app = [
  'boneco/forma',
  'boneco/musculos',
  'boneco/roupa',
  'boneco/cabeca',
  'boneco/corpo',
  'figuras',
  'novos/registro',
  'novos/pernas',
  'novos/tronco',
  'mais/base',
  'mais/pernas',
  'mais/tronco',
  'mais/chao',
  'mais/cardio',
  'mais/agachar',
  'mais/passadas',
  'mais/quadril',
  'mais/panturrilha',
  'mais/peito',
  'mais/ombros',
  'mais/bracos',
  'mais/costas',
  'mais/abdomen',
  'mais/ritmo',
  'mais/mobilidade',
  'novos/bracos',
].map(n => (n === 'figuras' ? doIndex('app/figuras') : ler(`app/${n}.js`)));
const tres = ['base', 'natural', 'movimento', 'cenario', 'contato'].map(n =>
  ler(`boneco3d/${n}.js`),
);

const { EX, posar } = new Function(`
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = { matches: false }, document = {}, addEventListener = () => {}, window = {};
  const requestAnimationFrame = () => {};
  ${[...app, ...tres].join('\n;\n')}
  return { EX, posar: (ossos, sexo, id, t) => {
    corpo = sexo;
    const art = articular(id, t), c = new B3D.Esqueleto(ossos), m = new Float32Array(55 * 16);
    B3D.mov.posar(c, art, id, sexo == 'm');
    c.matrizes(m);
    return [...m, ...B3D.cenario.fazer(art, [
      { centro: [0, 0, 0], eixo: [1, 0, 0] },
      { centro: [0, 0, 0], eixo: [1, 0, 0] },
    ]).pos];
  } };
`)();

test('o esqueleto 3D posa todo exercício sem número quebrado', () => {
  for (const sexo of ['f', 'm']) {
    const { ossos } = JSON.parse(ler(`boneco3d/dados/${sexo}.json`));
    for (const id of Object.keys(EX))
      for (let tempo = 0; tempo <= 3000; tempo += 500)
        assert.ok(posar(ossos, sexo, id, tempo).every(Number.isFinite), `${id} ${sexo} ${tempo}`);
  }
});
