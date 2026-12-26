// Entende as respostas faladas: treino (fácil, na medida, difícil, dor, alerta) e dieta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = nome => readFileSync(new URL(`../gerado/${nome}`, import.meta.url), 'utf8');
const win = {};
const doc = { getElementById: () => null };
const ambiente = ['window', 'document', 'addEventListener', 'dispatchEvent', 'CustomEvent'];
new Function(...ambiente, ler('voz/conversa.js'))(
  win,
  doc,
  () => {},
  () => {},
  class {},
);
const { entenderTreino, entenderDieta } = win.Conversa;

const TREINO = [
  ['foi fácil', 'facil'],
  ['foi facil', 'facil'],
  ['foi tranquilo', 'facil'],
  ['tirei de letra', 'facil'],
  ['de boa', 'facil'],
  ['foi moleza', 'facil'],
  ['foi muito fácil', 'facil'],
  ['treino leve', 'facil'],
  ['fácil demais', 'facil'],
  ['Fácil.', 'facil'],
  ['sem dor, foi fácil', 'facil'],
  ['foi fácil e sem dor', 'facil'],
  ['sem tontura, foi bom', 'bom'],
  ['não senti dor nenhuma, foi legal', 'bom'],
  ['não senti nenhuma dor, foi legal', 'bom'],
  ['nada de dor, foi fácil', 'facil'],
  ['zero dor, tranquilo', 'facil'],
  ['não sinto dor, foi fácil', 'facil'],
  ['não dói, foi fácil', 'facil'],
  ['não doeu nada, foi fácil', 'facil'],
  ['não tive dor, foi difícil', 'dificil'],
  ['na medida', 'bom'],
  ['foi na medida', 'bom'],
  ['foi bom', 'bom'],
  ['foi ótimo', 'bom'],
  ['achei legal', 'bom'],
  ['gostei do treino', 'bom'],
  ['curti muito', 'bom'],
  ['foi tudo bem', 'bom'],
  ['foi massa', 'bom'],
  ['aham', 'bom'],
  ['nada mal', 'bom'],
  ['não foi ruim', 'bom'],
  ['não foi difícil', 'bom'],
  ['não foi tão pesado', 'bom'],
  ['não cansei', 'bom'],
  ['nada cansativo', 'bom'],
  ['foi difícil', 'dificil'],
  ['foi dificil', 'dificil'],
  ['foi pesado', 'dificil'],
  ['muito puxado', 'dificil'],
  ['quase não consegui', 'dificil'],
  ['não consegui terminar', 'dificil'],
  ['não aguentei', 'dificil'],
  ['fiquei exausto', 'dificil'],
  ['foi sofrido', 'dificil'],
  ['nada fácil', 'dificil'],
  ['não foi fácil', 'dificil'],
  ['nem fácil', 'dificil'],
  ['cansei muito', 'dificil'],
  ['muito difícil, dei tudo de mim', 'dificil'],
  ['péssimo', 'dificil'],
  ['foi horrível', 'dificil'],
  ['negativo', 'dificil'],
  ['não estou bem', 'dificil'],
  ['senti dor no joelho', 'dor'],
  ['dói o ombro', 'dor'],
  ['doeu a perna', 'dor'],
  ['machuquei o pé', 'dor'],
  ['senti uma fisgada', 'dor'],
  ['foi fácil mas doeu o joelho', 'dor'],
  ['tive tontura', 'alerta'],
  ['senti tontura no final', 'alerta'],
  ['sinto dor no peito', 'alerta'],
  ['dor no peito', 'alerta'],
  ['estou com falta de ar', 'alerta'],
  ['tive falta de ar', 'alerta'],
  ['não tive falta de ar, foi bom', 'bom'],
  ['sem falta de ar, foi fácil', 'facil'],
  ['não passei mal, foi bom', 'bom'],
  ['passei mal', 'alerta'],
  ['quase desmaiei', 'alerta'],
  ['senti enjoo', 'alerta'],
  ['não senti enjoo, foi fácil', 'facil'],
  ['não sei', null],
  ['tanto faz', null],
  ['blá blá', null],
  ['xyz', null],
  ['não', null],
  ['sem dor', null],
  ['nenhuma dor', null],
  ['não doeu nada', null],
];

const DIETA = [
  ['sim', 'gostou'],
  ['sim, gostei', 'gostou'],
  ['gostei', 'gostou'],
  ['adorei', 'gostou'],
  ['estava delicioso', 'gostou'],
  ['muito gostoso', 'gostou'],
  ['foi bom', 'gostou'],
  ['estava ótima', 'gostou'],
  ['nada mal', 'gostou'],
  ['não foi ruim', 'gostou'],
  ['nao estava ruim', 'gostou'],
  ['achei que não estava mal', 'gostou'],
  ['show', 'gostou'],
  ['aprovado', 'gostou'],
  ['pode crer', 'gostou'],
  ['claro que sim', 'gostou'],
  ['com certeza', 'gostou'],
  ['maravilhoso', 'gostou'],
  ['ok', 'gostou'],
  ['gostei, mas faltou sal', 'gostou'],
  ['não', 'naoGostou'],
  ['não gostei', 'naoGostou'],
  ['nao gostei', 'naoGostou'],
  ['não, achei sem graça', 'naoGostou'],
  ['ruim', 'naoGostou'],
  ['horrível', 'naoGostou'],
  ['péssima', 'naoGostou'],
  ['sem gosto', 'naoGostou'],
  ['mais ou menos', 'naoGostou'],
  ['nem tanto', 'naoGostou'],
  ['nada bom', 'naoGostou'],
  ['não curti', 'naoGostou'],
  ['odiei', 'naoGostou'],
  ['detestei', 'naoGostou'],
  ['de jeito nenhum', 'naoGostou'],
  ['nunca', 'naoGostou'],
  ['nada', 'naoGostou'],
  ['tava gostoso mas não gostei do arroz', 'naoGostou'],
  ['não sei', null],
  ['não sei se gostei', null],
  ['tanto faz', null],
  ['blá', null],
  ['nenhum', null],
];

test('treino: frases comuns caem na classe certa', () => {
  const erros = TREINO.filter(([f, esperado]) => entenderTreino(f) !== esperado).map(
    ([f, esperado]) => `"${f}" -> ${entenderTreino(f)} (esperado ${esperado})`,
  );
  assert.deepEqual(erros, []);
});

test('dieta: gostou, não gostou e não entendeu', () => {
  const erros = DIETA.filter(([f, esperado]) => entenderDieta(f) !== esperado).map(
    ([f, esperado]) => `"${f}" -> ${entenderDieta(f)} (esperado ${esperado})`,
  );
  assert.deepEqual(erros, []);
});

test('a dor de verdade nunca vira aviso de falta de ar sem dizer', () => {
  assert.equal(entenderTreino('dor forte no joelho'), 'dor');
  assert.equal(entenderTreino('a perna doeu'), 'dor');
});

// Jeitos de falar que antes não eram entendidos
const MAIS = {
  facil: 'facinho|levinho|tranquilão|dava pra mais',
  bom: 'adorei|amei o treino|no ponto|deu certo|não fiquei enjoado, foi bom',
  dificil: 'pesadão|fiquei muito cansada|não dei conta|acabou comigo|foi intenso|tô só o pó',
  dor: 'torci o pé|meu joelho doeu',
  alerta: 'meu peito dói|peito doendo|vou desmaiar|fiquei enjoada|não consigo respirar',
};
const DIETA_MAIS = { gostou: 'aprovei|comi tudo', naoGostou: 'podia ser melhor|quero trocar' };

test('entende mais jeitos de responder sobre o treino e a dieta', () => {
  for (const [esperado, frases] of Object.entries(MAIS))
    for (const f of frases.split('|')) assert.equal(entenderTreino(f), esperado, f);
  for (const [esperado, frases] of Object.entries(DIETA_MAIS))
    for (const f of frases.split('|')) assert.equal(entenderDieta(f), esperado, f);
});
