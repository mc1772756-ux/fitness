// Contas da medição da foto do prato (medicao/), sem chamar a IA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { acertou, regrasDoApp, resumir, semTabela, totais } from '../medicao/contas.mjs';

const lista = f => JSON.parse(readFileSync(new URL(`../medicao/${f}`, import.meta.url), 'utf8'));

test('toda foto comum tem licença, autor e uma classe conhecida', () => {
  const fotos = lista('fotos-comuns.json');
  assert.equal(fotos.length, 36);
  for (const f of fotos) {
    assert.ok(f.licenca && f.pagina && f.url.startsWith('https://'), f.id);
    assert.equal(acertou(f.classe, [{ n: 'Pedra' }]), false);
  }
  assert.ok(acertou('beans', [{ n: 'Feijão carioca' }]));
});

test('pratos pesados têm peso, calorias e proteína', () => {
  for (const p of lista('pratos-pesados.json'))
    assert.ok(p.gramas > 0 && p.kcal > 0 && p.proteina > 0, p.id);
});

test('compara antes e depois só com os pratos lidos nos dois pedidos', () => {
  const itens = [{ nome: 'Arroz', gramas: 100, kcal: 200, proteina: 5 }];
  const antes = totais(semTabela({ itens }));
  const antesTaco = totais(regrasDoApp().Leitura.itens({ itens }, false));
  assert.equal(antesTaco.kcal, 128);
  const real = { gramas: 100, kcal: 128, proteina: 2.5 };
  const texto = resumir(
    [
      { antes: { acertou: false }, depois: { acertou: true } },
      { id: 'x', erro: 'falhou' },
    ],
    [{ real, antes, antesTaco, depois: antesTaco }, { erro: 'falhou' }],
  );
  assert.match(texto, /antigo: alimento certo em 0% de 1 /);
  assert.match(texto, /novo: alimento certo em 100% de 1 /);
  assert.match(texto, /\| Antes \| 0% \| 56% \| 100% \|/);
  assert.match(texto, /\| Depois \(tudo\) \| 0% \| 0% \| 0% \|/);
});
