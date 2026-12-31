// Desenhos do preparo ilustrado: toda receita de receitas.js e regioes.js vira SVG bem formado
// e um passo por frase. Os arquivos de public/ rodam num contexto isolado, com window e document
// de mentira, como no navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { doIndex } from './fonte.mjs';

const ler = caminho => readFileSync(new URL(`../gerado/${caminho}`, import.meta.url), 'utf8');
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
  'pratos/estados.js',
  'pratos/mesa.js',
  'pratos/cozido.js',
  'pratos/montagem.js',
  'pratos/utensilios.js',
  'pratos/cenas.js',
  'pratos/passos.js',
]) {
  rodar(arq);
}
rodar('cardapio/regioes.js');
rodar('cardapio/receitas.js');
rodar('cardapio/receitas-mais.js');
rodar('cardapio/receitas-air.js');
rodar('cardapio/receitas-cafe.js');
rodar('cardapio/receitas-almoco.js');
rodar('cardapio/receitas-lanche.js');
rodar('cardapio/receitas-jantar.js');
rodar('cardapio/regioes-mais.js');

// FOOD e CP são lidos de app/dieta/, para que as chaves das receitas sejam conferidas
// contra a tabela do app. juntar() monta as receitas a partir deles.
const dieta = doIndex('app/dieta');
const trecho = (inicio, fim) => {
  const a = dieta.indexOf(inicio);
  return dieta.slice(a, dieta.indexOf(fim, a) + fim.length);
};
const { FOOD, CP } = vm.runInContext(
  `(() => { ${trecho('const FOOD', '\n};')}\n${trecho('const CP', '\n);')}\n` +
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
      assert.equal(p.texto.toLowerCase(), esperadas[i].toLowerCase(), `${r[0]}, passo ${i + 1}`);
      assert.equal(erroSvg(p.svg), null, `${r[0]}, passo ${i + 1}: ${erroSvg(p.svg)}`);
    });
  }
});

/* como o preparo chama cada ingrediente */
const CHAMADO = {
  integral: /arroz integral|arroz/,
  preto: /feijão/,
  fradinho: /fradinho/,
  grao: /grão/,
  doce: /batata-doce/,
  mandioca: /mandioca|macaxeira/,
  cara: /cará/,
  paof: /pão|sanduíche/,
  pao: /pão|sanduíche/,
  coxa: /frango|coxa|galinha/,
  frango: /frango|galinha/,
  carne: /carne|bife/,
  moida: /carne/,
  musculo: /carne|músculo/,
  porco: /lombo|porco/,
  peixe: /peixe/,
  pintado: /pintado/,
  mussarela: /mussarela|queijo/,
  milho: /milho|pipoca/,
  polenta: /polenta|fubá/,
  macarrao: /macarrão|massa/,
  salada: /salada/,
  castanha: /castanha/,
};
const semAcento = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

test('nenhum prato tem nome repetido', () => {
  const nomes = receitas.map(r => semAcento(r[0]));
  assert.deepEqual(
    nomes.filter((n, i) => nomes.indexOf(n) !== i),
    [],
  );
});

test('o preparo das receitas novas cita todos os ingredientes', () => {
  const antes = win.RECEITAS.novas;
  assert.ok(antes.length >= 535, `só ${antes.length} receitas novas`);
  const faltam = [];
  for (const nome of antes) {
    const r = receitas.find(x => x[0] === nome);
    for (const k of r[4].split(' ')) {
      const re = CHAMADO[k] || new RegExp(FOOD[k][0].toLowerCase().split(/[ (]/)[0]);
      if (k !== 'azeite' && !re.test(r[6].toLowerCase())) faltam.push(`${nome}: ${k}`);
    }
  }
  assert.deepEqual(faltam, []);
});

test('o que a legenda cita aparece no desenho do passo', () => {
  const faltam = [];
  for (const r of receitas)
    for (const p of win.Pratos.passos(r[6], r[4], r[0])) {
      const t = p.texto.toLowerCase();
      for (const k of r[4].split(' ')) {
        const re = CHAMADO[k] || new RegExp(FOOD[k][0].toLowerCase().split(/[ (]/)[0]);
        if (k !== 'azeite' && re.test(t) && !p.mostra.includes(k))
          faltam.push(`${r[0]} | ${k} | ${p.texto}`);
      }
    }
  assert.deepEqual(faltam, []);
});

test('ovo na air fryer: cesto, depois água sem fogo, depois o prato', () => {
  const texto =
    'Asse os ovos na air fryer por 15 minutos. Deixe na água gelada por 5 minutos. Sirva.';
  const [assar, esfriar] = win.Pratos.passos(texto, 'ovo', 'Ovo cozido na air fryer');
  assert.ok(assar.svg.includes('rx="28"'), 'sem o cesto da air fryer');
  assert.ok(!esfriar.svg.includes('rx="28"'));
});
