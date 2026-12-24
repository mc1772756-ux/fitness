// Desenhos do preparo ilustrado: toda receita de receitas.js e regioes.js vira SVG bem formado
// e um passo por frase. Os arquivos de public/ rodam num contexto isolado, com window e document
// de mentira, como no navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const ler = caminho => readFileSync(new URL(`../public/${caminho}`, import.meta.url), 'utf8');
const win = {};
const contexto = vm.createContext({
  window: win,
  document: { body: { insertAdjacentHTML() {} } },
});
const rodar = caminho => vm.runInContext(ler(caminho), contexto, { filename: caminho });

// mesma ordem de index.html; abrir.js só mexe no DOM e não entra aqui
for (const arq of [
  'pratos/base.js',
  'pratos/graos.js',
  'pratos/proteinas.js',
  'pratos/vegetais.js',
  'pratos/outros.js',
  'pratos/regionais.js',
  'pratos/mesa.js',
  'pratos/cozido.js',
  'pratos/montagem.js',
  'pratos/utensilios.js',
  'pratos/cenas.js',
  'pratos/passos.js',
]) {
  rodar(arq);
}
rodar('regioes.js');
rodar('receitas.js');

// FOOD e CP são lidos de app/dieta.js, para que as chaves das receitas sejam conferidas
// contra a tabela do app. juntar() monta as receitas a partir deles.
const dieta = ler('app/dieta.js');
const trecho = (inicio, fim) => {
  const a = dieta.indexOf(inicio);
  return dieta.slice(a, dieta.indexOf(fim, a) + fim.length);
};
const { FOOD, CP } = vm.runInContext(
  `(() => { ${trecho('const FOOD = {', '\n};')}\n${trecho('const CP = Object', '\n);')}\n` +
    'return { FOOD, CP }; })()',
  contexto,
);
const MENU = Array.from({ length: 30 }, () => ['', []]);
win.RECEITAS.juntar(FOOD, CP, MENU);
// [nome, kcal, prot, etiquetas, ingredientes, {ingrediente: gramas}, preparo, (regiao)]
const receitas = MENU.flatMap(([, lista]) => lista);

// Confere se as tags abrem e fecham na ordem certa e se nenhum valor saiu quebrado.
const erroSvg = svg => {
  if (!/^<svg[\s>]/.test(svg) || !svg.endsWith('</svg>')) return 'não é um svg inteiro';
  if (/undefined|NaN|Infinity/.test(svg)) return 'valor quebrado no desenho';
  const pilha = [];
  for (const [, barra, nome, fim] of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g)) {
    if (fim) continue;
    if (!barra) pilha.push(nome);
    else if (pilha.pop() !== nome) return `tag </${nome}> fora de ordem`;
  }
  return pilha.length ? `tags sem fechar: ${pilha.join(', ')}` : null;
};

// Frases do preparo, do mesmo jeito que o leitor vê: uma por ponto final.
const frases = preparo =>
  preparo
    .split(/\.\s*/)
    .map(f => f.trim())
    .filter(Boolean);

test('o arquivo de receitas e o de regiões carregam com receitas', () => {
  assert.ok(receitas.length > 100, `só ${receitas.length} receitas`);
  for (const r of receitas) assert.ok(r[6], `${r[0]} sem preparo`);
});

test('todo ingrediente das receitas tem desenho', () => {
  const faltam = new Set();
  for (const r of receitas)
    for (const k of r[4].split(' '))
      if (k !== 'azeite' && !win.Pratos.peca[k]) faltam.add(`${k} (${r[0]})`);
  assert.deepEqual([...faltam], []);
});

test('o prato de cada receita é um svg bem formado', () => {
  for (const r of receitas) {
    const svg = win.Pratos.svg(r[0], r[4]);
    assert.equal(erroSvg(svg), null, `${r[0]}: ${erroSvg(svg)}`);
  }
});

test('o preparo ilustrado tem um passo com desenho por frase', () => {
  for (const r of receitas) {
    const esperadas = frases(r[6]);
    const passos = win.Pratos.passos(r[6], r[4], r[0]);
    assert.equal(passos.length, esperadas.length, `${r[0]}: ${passos.length} passos`);
    passos.forEach((p, i) => {
      assert.equal(
        p.texto.toLowerCase(),
        esperadas[i].toLowerCase(),
        `${r[0]}, passo ${i + 1}`,
      );
      assert.equal(erroSvg(p.svg), null, `${r[0]}, passo ${i + 1}: ${erroSvg(p.svg)}`);
    });
  }
});
