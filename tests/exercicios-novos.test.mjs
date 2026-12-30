// Exercícios extras: dados completos, desenho sem número quebrado e famílias coerentes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { doIndex } from './fonte.mjs';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL(`../gerado/app/${f}`, import.meta.url), 'utf8');
const codigo = [
  'boneco/forma',
  'boneco/musculos',
  'boneco/roupa',
  'boneco/cabeca',
  'boneco/corpo',
  'figuras',
  'novos/registro',
  'novos/pernas',
  'novos/bracos',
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
]
  .map(f => (f === 'figuras' ? doIndex('app/figuras') : ler(`${f}.js`)))
  .map(c => c.split('/* girar: arrastar')[0])
  .join('\n');
const { EX, INFO, FAMILIAS, draw } = new Function(
  `const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),
   still={matches:true},requestAnimationFrame=()=>{},addEventListener=()=>{};
   ${codigo}; return { EX, INFO, FAMILIAS, draw };`,
)();

test('124 exercícios novos, 150 no app, cada um com todos os dados', () => {
  assert.equal(Object.keys(INFO).length, 124);
  assert.equal(Object.keys(EX).length, 150);
  for (const [id, info] of Object.entries(INFO)) {
    const e = EX[id];
    assert.ok(e.n && e.m && e.e && e.l && e.s.length >= 3, id);
    assert.ok(info.nivel >= 1 && info.musc && info.eq && info.evitar, id);
  }
});

test('desenha em várias vistas sem número quebrado', () => {
  for (const id of Object.keys(INFO))
    for (const giro of [0, 30, 90, 180, 270])
      for (const t of [0, 400, 750, 1500, 2300])
        assert.doesNotMatch(draw(id, t, giro), /NaN|undefined|Infinity/, `${id} ${giro} ${t}`);
});

test('todo exercício novo está numa família', () => {
  const todos = FAMILIAS.flat();
  for (const id of Object.keys(INFO)) assert.ok(todos.includes(id), id);
  for (const id of todos) assert.ok(EX[id], id);
});
