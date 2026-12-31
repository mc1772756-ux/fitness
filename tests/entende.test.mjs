// A IA opcional da lupa: a quebra em pedaços de palavra igual à do treino, e o que ela pode sugerir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ler = f => readFileSync(new URL(`../gerado/entende/${f}`, import.meta.url), 'utf8');
const casos = JSON.parse(readFileSync(new URL('./entende-casos.json', import.meta.url), 'utf8'));
const cfg = JSON.parse(ler('modelo-1/cfg.json'));
const janela = {};
const contexto = vm.createContext({ window: janela });
vm.runInContext(ler('palavras.js'), contexto);
vm.runInContext(ler('escolher.js'), contexto);
const quebrar = contexto.EntendePalavras(ler('modelo-1/vocab.txt'));
const { escolher, pedacos, reservada } = janela.EntendeEscolher;

test('a frase é quebrada igual ao treino da IA', () => {
  for (const [frase, ids] of casos) assert.deepEqual([...quebrar(frase)], ids, frase);
});

/* uma saída da IA com certeza `p` na função `f` e os fatos dados */
const saida = (f, p, ...fatos) => ({
  f: cfg.funcoes.map(x => (x == f ? p : 0)),
  t: cfg.fatos.map(x => (fatos.includes(x) ? 1 : 0)),
});

test('sugere quando tem certeza e o código não entendeu', () => {
  assert.equal(escolher(saida('lista_compras', 0.99), cfg, []).f, 'lista_compras');
});

test('não sugere com dúvida, em assunto de fora ou repetindo o código', () => {
  assert.equal(escolher(saida('lista_compras', cfg.certeza - 0.01), cfg, []), null);
  assert.equal(escolher(saida('nenhum', 0.99), cfg, []), null);
  assert.equal(escolher(saida('o_que_comer', 0.99), cfg, ['o_que_comer']), null);
});

test('onde o código é confiável, a IA não mexe', () => {
  for (const f of ['por_que_mudou', 'proximo_treino', 'simular_futuro', 'treino_curto'])
    assert.equal(escolher(saida('lista_compras', 0.99), cfg, [f]), null, f);
});

test('"Não é isso" pede mais certeza daquela função', () => {
  const s = saida('lista_compras', cfg.certeza + 0.05);
  assert.ok(escolher(s, cfg, []));
  assert.equal(escolher(s, cfg, [], { lista_compras: 1 }), null);
  assert.ok(escolher(s, cfg, [], { o_que_comer: 3 }));
});

test('para anotar, só aparece se souber o quê', () => {
  assert.equal(escolher(saida('anotar', 0.99), cfg, []), null);
  assert.deepEqual([...escolher(saida('anotar', 0.99, 'sono'), cfg, []).fatos], ['sono']);
});

test('doença e medida do corpo não vão para a IA', () => {
  for (const f of [
    'sou diabético, o que como',
    'estou grávida e cansada',
    'pesei 82 kg hoje',
    'minha cintura mede 90',
    'agora meço 1,70',
    'tenho alergia a camarão',
  ])
    assert.ok(reservada(f), f);
  for (const f of ['que peso usei no supino', 'comi 2 pães', 'treinar 4 vezes'])
    assert.ok(!reservada(f), f);
});

test('frase de um pedaço só não é repartida', () => {
  assert.equal(pedacos('comi arroz').length, 0);
  assert.equal(pedacos('comi arroz, dormi mal').length, 2);
});

test('os pedaços do modelo existem e cabem no limite por arquivo da Cloudflare', () => {
  for (const p of cfg.partes) {
    const n = readFileSync(new URL(`../gerado/${cfg.pasta}${p}`, import.meta.url)).length;
    assert.ok(n > 0 && n < 25 * 1024 * 1024, p);
  }
});
