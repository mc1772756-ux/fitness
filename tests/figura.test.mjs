// Desenha todos os bonecos 3D, sem navegador: ambos os sexos, várias vistas e momentos da animação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoDoApp } from './fonte.mjs';

const html = codigoDoApp();
// o boneco (app/boneco) vem antes das figuras, como no index.html
const boneco = html.slice(html.indexOf('/* ---------- Boneco: geometria'));
const codigo = boneco.slice(0, boneco.indexOf('const mid = id =>'));
const { EX, HL, desenhar } = new Function(
  `const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));${codigo};
   return { EX, HL, desenhar: (sexo, ...a) => { corpo = sexo; return draw(...a); } };`,
)();

test('todo exercício é desenhado em qualquer vista, sem número quebrado', () => {
  for (const id of Object.keys(EX))
    for (const sexo of ['f', 'm'])
      for (const giro of [0, 30, 90, 180, 270, 359])
        for (const tempo of [0, 400, 750, 1500, 2300]) {
          const svg = desenhar(sexo, id, tempo, giro);
          assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${id} ${sexo} ${giro} ${tempo}`);
        }
});

test('girar muda o desenho e o sexo muda o boneco', () => {
  for (const id of Object.keys(EX)) {
    assert.notEqual(desenhar('f', id, 0, 30), desenhar('f', id, 0, 90), id);
    assert.notEqual(desenhar('f', id, 0, 30), desenhar('m', id, 0, 30), id);
  }
});

test('o músculo trabalhado aparece na vista padrão', () => {
  for (const id of Object.keys(HL)) assert.match(desenhar('f', id, 0, 30), /var\(--musc\)/, id);
});
