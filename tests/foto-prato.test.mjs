// Foto do prato: valores pela TACO, pesos de referência e aprendizado com as correções.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPrompt, PORCOES } from '../src/instrucoes.ts';

const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');
const codigo = [
  'nucleo/erros.js',
  'nucleo/guardado.js',
  'tabela/dados.js',
  'tabela/extras.js',
  'foto/casar.js',
  'foto/correcoes.js',
  'foto/unidades.js',
  'foto/leitura.js',
]
  .map(ler)
  .join('\n');

function aparelho(guardado) {
  const caixa = new Map(guardado ? [['passo-prato-gramas', guardado]] : []);
  const localStorage = {
    getItem: k => caixa.get(k) ?? null,
    setItem: (k, v) => void caixa.set(k, v),
  };
  const window = {};
  new Function('window', 'localStorage', codigo)(window, localStorage);
  return { ...window, caixa };
}
const app = aparelho();
const nome = n => app.Casar.achar(n)?.[0] ?? null;
const resposta = (n, gramas, kcal = 999, proteina = 99) => ({
  itens: [{ nome: n, gramas, kcal, proteina }],
});

test('todo alimento da lista existe na tabela e nenhum nome aponta para dois', () => {
  const visto = new Map();
  for (const [alimento, nomes] of app.Casar.NOMES) {
    assert.ok(
      app.TABELA.some(a => a[0] == alimento),
      alimento,
    );
    assert.doesNotMatch(alimento, /^(Arroz|Feijão|Lentilha|Macarrão|Batata|Carne).*\bcru/);
    for (const n of nomes.split('|')) {
      const c = app.Casar.chave(n);
      assert.ok(!visto.has(c) || visto.get(c) == alimento, `${n}: ${visto.get(c)}`);
      visto.set(c, alimento);
      assert.equal(nome(n), alimento);
    }
  }
});

test('acha o alimento com plural, acento, ordem e modo de preparo', () => {
  const casos = {
    'Arroz branco cozido': 'Arroz, tipo 1, cozido',
    'Feijões pretos': 'Feijão, preto, cozido',
    '2 ovos fritos': 'Ovo, de galinha, inteiro, frito',
    'Batatas fritas': 'Batata, inglesa, frita',
    'Peito de frango grelhado sem pele': 'Frango, peito, sem pele, grelhado',
    'Contra-filé grelhado': 'Carne, bovina, contra-filé, sem gordura, grelhado',
    'Pães franceses': 'Pão, trigo, francês',
    'Pão francês': 'Pão, trigo, francês',
    'Brócolis cozidos': 'Brócolis, cozido',
    'Tomate em rodelas': 'Tomate, com semente, cru',
  };
  for (const [n, certo] of Object.entries(casos)) assert.equal(nome(n), certo, n);
});

test('nome que não bate por inteiro fica com a estimativa da IA', () => {
  const fora = ['Bolo de banana', 'Arroz com feijão', 'Purê de batata', 'Frango com quiabo'];
  fora.push('Café com leite', 'Refrigerante zero', 'Frango frito', 'Macarrão', '', '__proto__');
  for (const n of fora) assert.equal(nome(n), null, n);
  const [x] = app.Leitura.itens(resposta('Purê de batata', 100, 110, 2), true);
  assert.deepEqual([x.gr, x.kcal, x.p], [100, 110, 2]);
});

test('calorias e proteínas vêm da TACO, não da IA', () => {
  const [x] = app.Leitura.itens(resposta('Arroz branco', 120), true);
  assert.deepEqual([x.gr, x.kcal, x.p], [120, 154, 3]);
});

test('sem gramas ou com resposta estranha, nada quebra', () => {
  const [x] = app.Leitura.itens(resposta('Arroz', 0, 150, 3), true);
  assert.deepEqual([x.gr, x.kcal, x.p], [0, 150, 3]);
  for (const r of [null, {}, { itens: 'x' }]) assert.deepEqual(app.Leitura.itens(r, true), []);
  const [y] = app.Leitura.itens({ itens: [null] }, true);
  assert.deepEqual([y.n, y.gr, y.kcal], ['Alimento', 0, 0]);
});

const salvar = (a, n, ia, final, vezes) => {
  for (let i = 0; i < vezes; i++) {
    const [x] = a.Leitura.itens(resposta(n, ia), true);
    x.q = final / x.gr;
    a.Leitura.aprender([x]);
  }
};

test('sugere os gramas depois de 3 correções para o mesmo lado', () => {
  const a = aparelho();
  salvar(a, 'Arroz', 120, 180, 2);
  assert.equal(a.Leitura.itens(resposta('Arroz branco', 120), true)[0].gr, 120);
  salvar(a, 'Arroz', 120, 180, 1);
  const [x] = a.Leitura.itens(resposta('Arroz branco', 120), true);
  assert.deepEqual([x.gr, x.ia, x.costume, x.kcal], [180, 120, true, 230]);
  // acompanha o tamanho que a IA viu, e não vale para outro alimento nem para texto
  assert.equal(a.Leitura.itens(resposta('Arroz', 60), true)[0].gr, 90);
  assert.equal(a.Leitura.itens(resposta('Feijão', 120), true)[0].gr, 120);
  assert.equal(a.Leitura.itens(resposta('Arroz', 120), false)[0].gr, 120);
});

test('aceitar mantém o costume; voltar ao valor da IA desfaz', () => {
  const a = aparelho();
  salvar(a, 'Arroz', 120, 180, 6);
  assert.equal(a.Leitura.itens(resposta('Arroz', 120), true)[0].gr, 180);
  salvar(a, 'Arroz', 120, 120, 3);
  assert.equal(a.Leitura.itens(resposta('Arroz', 120), true)[0].gr, 120);
});

test('correções para lados opostos não viram costume, e exagero tem limite', () => {
  const a = aparelho();
  salvar(a, 'Arroz', 100, 150, 2);
  salvar(a, 'Arroz', 100, 60, 2);
  assert.equal(a.Leitura.itens(resposta('Arroz', 100), true)[0].gr, 100);
  salvar(a, 'Bife', 100, 900, 5);
  assert.equal(a.Leitura.itens(resposta('Bife', 100), true)[0].gr, 200);
});

test('alimento fora da tabela também aprende e ajusta as calorias', () => {
  const a = aparelho();
  salvar(a, 'Purê de batata', 100, 200, 3);
  const [x] = a.Leitura.itens(resposta('Purê de batata', 100, 110, 2), true);
  assert.deepEqual([x.gr, x.kcal, x.p], [200, 220, 4]);
});

test('guarda pouco, e dado estragado no aparelho é ignorado', () => {
  const a = aparelho();
  salvar(a, 'Arroz', 100, 150, 9);
  for (let i = 0; i < 250; i++) salvar(a, `comida${i}`, 100, 150, 1);
  const guardado = JSON.parse(a.caixa.get('passo-prato-gramas'));
  assert.equal(Object.keys(guardado).length, 200);
  assert.ok(Object.values(guardado).every(v => v.length <= 5));
  for (const ruim of ['{', '[]', 'null', '{"Arroz, tipo 1, cozido":[[0,1],"x",[1e9,2]]}']) {
    const b = aparelho(ruim);
    assert.equal(b.Leitura.itens(resposta('Arroz', 100), true)[0].gr, 100);
  }
});

test('os pesos citados para a IA são os da tabela do app', () => {
  for (const { nome: n, medida, gramas } of PORCOES) {
    const achado = app.Casar.achar(n);
    if (!achado) {
      // prato montado (misto quente): o peso é o de app/foto/unidades
      assert.equal(app.Unidades.achar(n)?.peso, gramas, n);
      continue;
    }
    const linha = app.TABELA.find(a => a[0] == achado[0]);
    assert.equal(linha[3].find(m => m[0] == medida)?.[1], gramas, `${n}, ${medida}`);
  }
  assert.match(buildPrompt({ temFoto: true }), /Arroz branco, 1 escumadeira: 85 g/);
});

const misto = (gramas, unidades) => ({
  itens: [{ nome: 'Misto quente', gramas, unidades, kcal: 380, proteina: 12 }],
});

test('2 mistos quentes: peso, calorias e proteína contam as duas unidades', () => {
  const [x] = app.Leitura.itens(misto(150, 2), true);
  assert.deepEqual([x.n, x.un, x.gr, x.kcal, x.p], ['Misto quente', 2, 250, 646, 36.1]);
});

test('sem a contagem da IA, o misto vale ao menos uma unidade inteira', () => {
  const [x] = app.Leitura.itens(misto(100), true);
  assert.deepEqual([x.un, x.gr], [1, 125]);
});

test('unidades: vale para pão e ovo, respeita peso maior e não mexe em arroz', () => {
  const um = (n, gramas, unidades) =>
    app.Leitura.itens({ itens: [{ nome: n, gramas, unidades }] }, true)[0];
  assert.equal(um('Pão francês', 50, 3).gr, 150);
  assert.equal(um('Ovos fritos', 60, 2).gr, 100);
  assert.equal(um('Pão de queijo', 160, 4).gr, 160);
  assert.equal(um('Banana', 30, 0.5).gr, 38);
  assert.deepEqual([um('Arroz', 100).gr, um('Arroz', 100).un], [100, undefined]);
});

test('fora da tabela, a contagem aparece mas os valores são os da IA', () => {
  const [x] = app.Leitura.itens(
    { itens: [{ nome: 'Esfirra', gramas: 160, unidades: 2, kcal: 400, proteina: 14 }] },
    true,
  );
  assert.deepEqual([x.un, x.gr, x.kcal, x.p], [2, 160, 400, 14]);
});
