// O treino que chega por QR ou link é dado de fora: tudo é conferido antes de usar.
import test from 'node:test';
import assert from 'node:assert';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { nucleo } from './fonte.mjs';

const gerado = f => readFileSync(new URL(`../gerado/${f}`, import.meta.url), 'utf8');
const ctx = vm.createContext({
  location: { origin: 'https://exemplo', pathname: '/' },
  EX: { ponte: { n: 'Ponte' }, prancha: { n: 'Prancha', time: 1 }, marcha: { n: 'Marcha' } },
  CARDIO: ['marcha'],
});
ctx.window = ctx;
vm.runInContext(nucleo() + gerado('compartilhar/codigo.js'), ctx);
const C = ctx.CodigoTreino;
const ler = t => JSON.parse(JSON.stringify(C.ler(t)));

test('o que é escrito volta igual, também dentro de um link', () => {
  const itens = [
    { id: 'ponte', sets: 3, reps: 12, sec: 30 },
    { id: 'prancha', sets: 2, reps: 10, sec: 45 },
  ];
  const codigo = C.escrever('Glúteos; e, mais.', itens);
  for (const t of [
    codigo,
    C.link(codigo),
    `Olha: ${C.link(codigo)} 👍`,
    encodeURIComponent(codigo),
  ])
    assert.deepEqual(ler(t), { nome: 'Glúteos; e, mais.', itens, ignorados: 0 });
});

test('o código não leva nada além de nome, exercício e quantidade', () => {
  const codigo = C.escrever('', [{ id: 'ponte', sets: 3, reps: 12, sec: 30, kg: 40 }]);
  assert.equal(codigo, '1;;ponte.3.12');
});

test('exercício desconhecido, fora dos limites ou repetido é ignorado', () => {
  const r = ler('1;;ponte.3.12,voar.3.12,marcha.3.12,ponte.2.10,prancha.9.30,constructor.3.12');
  assert.deepEqual(
    r.itens.map(x => x.id),
    ['ponte'],
  );
  assert.equal(r.ignorados, 5);
});

test('texto estragado ou hostil não vira treino', () => {
  const ruins = ['', 'oi', '2;;ponte.3.12', '1;;voar.1.1', '1;%;ponte.3.12', '1;;ponte.3.999'];
  ruins.push('1;;' + Array(21).fill('ponte.3.12').join(), 'x'.repeat(3000));
  for (const t of ruins) assert.equal(C.ler(t), null, t.slice(0, 40));
});

test('o nome perde o que mexeria na tela', () => {
  assert.equal(C.ler('1;%3Cb%3Eoi%60;ponte.3.12').nome, 'boi');
  assert.equal(C.limparNome('a'.repeat(80)).length, 30);
});
