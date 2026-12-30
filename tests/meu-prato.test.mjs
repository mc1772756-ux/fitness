// Meu prato, a alergia pelos ingredientes e a lembrança do nome corrigido na foto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nucleo } from './fonte.mjs';

await import('../gerado/aparelho/backup.js');
const ler = f => readFileSync(new URL('../gerado/' + f, import.meta.url), 'utf8');

function montar() {
  const guarda = new Map();
  const localStorage = {
    getItem: k => guarda.get(k) ?? null,
    setItem: (k, v) => guarda.set(k, v),
    removeItem: k => guarda.delete(k),
  };
  const window = { FOOD: { leite: ['Leite', 61, 3.2, '1 copo', 200] } };
  const document = { addEventListener() {}, querySelectorAll: () => [] };
  const codigo = [
    nucleo(),
    ler('cardapio/alergia.js'),
    ler('tabela/dados.js'),
    ler('tabela/extras.js'),
    ler('foto/casar.js'),
    ler('meuprato/dados.js'),
    ler('foto/nomes.js'),
  ].join('\n;\n');
  new Function('window', 'document', 'localStorage', codigo)(window, document, localStorage);
  return { ...window, guarda };
}
const moqueca = {
  id: 'mp-1',
  n: 'Moqueca da vó',
  porcoes: 2,
  ing: [
    { n: 'Camarão, Rio Grande, grande, cozido', g: 200, kcal: 180, p: 38 },
    { n: 'azeite de dendê', g: 0, kcal: 0, p: 0 },
  ],
};
const alergico = (alergias, alergiaOutra) => ({ temAlergia: 'sim', alergias, alergiaOutra });

test('a porção divide a soma e avisa quando falta a conta de um ingrediente', () => {
  const { MeusPratos } = montar();
  assert.equal(MeusPratos.salvar(moqueca), '');
  assert.deepEqual(MeusPratos.porcao(moqueca), { g: 100, kcal: 90, p: 19, incompleto: true });
  assert.deepEqual(MeusPratos.alimento(moqueca), ['Moqueca da vó', 90, 19, [['porção', 100]]]);
});

test('o nome não repete prato meu nem alimento da tabela, e perde o que quebra o backup', () => {
  const { MeusPratos } = montar();
  MeusPratos.salvar(moqueca);
  assert.match(MeusPratos.salvar({ ...moqueca, id: 'mp-2', n: 'moqueca da vo' }), /já tem/);
  assert.match(MeusPratos.salvar({ ...moqueca, id: 'mp-3', n: 'Sururu, cozido' }), /da tabela/);
  assert.equal(MeusPratos.salvar({ ...moqueca, id: 'mp-4', n: 'Bolo "da" <casa>\\' }), '');
  assert.ok(MeusPratos.achar('Bolo da casa'));
});

test('a alergia lê os ingredientes, também depois de apagar o prato', () => {
  const { MeusPratos, Alergia } = montar();
  MeusPratos.salvar(moqueca);
  const comido = [{ n: 'Moqueca da vó (1 × porção)', ing: MeusPratos.ingredientes(moqueca.n) }];
  MeusPratos.apagar('mp-1');
  assert.deepEqual(Alergia.itens(alergico(['frutos']), comido), ['Camarão e frutos do mar']);
  assert.deepEqual(Alergia.itens(alergico([], 'dendê'), comido), ['dendê']);
  assert.deepEqual(Alergia.itens(alergico(['leite']), comido), []);
});

test('apagar tem como desfazer', () => {
  const { MeusPratos } = montar();
  MeusPratos.salvar(moqueca);
  const desfazer = MeusPratos.apagar('mp-1');
  assert.equal(MeusPratos.ler().length, 0);
  desfazer();
  assert.equal(MeusPratos.ler().length, 1);
});

test('o nome corrigido vale o último e é esquecido depois de 2 vezes ignorado', () => {
  const { NomesFoto } = montar();
  const lido = 'Frango com molho cremoso';
  NomesFoto.registrar([{ lido, escolhido: 'Sururu, cozido' }]);
  NomesFoto.registrar([{ lido, escolhido: 'Sururu com leite de coco' }]);
  assert.equal(NomesFoto.sugerir(lido), 'Sururu com leite de coco');
  NomesFoto.registrar([{ lido, ignorou: true }]);
  assert.ok(NomesFoto.sugerir(lido));
  NomesFoto.registrar([{ lido, ignorou: true }]);
  assert.equal(NomesFoto.sugerir(lido), null);
});

test('o backup leva os pratos e os ingredientes do diário', () => {
  const { MeusPratos, guarda } = montar();
  MeusPratos.salvar({ ...moqueca, n: 'Moqueca "da" vó' });
  const refeicao = {
    type: 'meal',
    date: '2026-12-01',
    items: [{ n: 'Moqueca da vó', kcal: 90, p: 19, ing: ['Camarão'] }],
  };
  const local = { 'passo-prato-meus-pratos': guarda.get('passo-prato-meus-pratos') };
  const { montar: copiar, ler: restaurar } = globalThis.Backup;
  const arquivo = copiar({ prof: null, docs: { r: refeicao } }, local, [], '2026-12-30');
  const r = restaurar(arquivo, { def: {}, ex: [], mk: [] });
  assert.deepEqual(r.docs.r, refeicao);
  assert.deepEqual(r.local, local);
});

test('passa de 20 ingredientes: recusa, sem cortar nenhum', () => {
  const { MeusPratos } = montar();
  const ing = Array.from({ length: 21 }, (_, i) => ({ n: 'item ' + i, g: 1, kcal: 1, p: 0 }));
  assert.match(MeusPratos.salvar({ ...moqueca, ing }), /20 ingredientes/);
  assert.equal(MeusPratos.ler().length, 0);
});

test('ingredientes de nome comum fora da tabela também contam', () => {
  const { Alergia } = montar();
  const com = (a, n) => Alergia.itens(alergico([a]), [{ n: 'x', ing: [n] }]).length;
  assert.ok(com('peixe', 'Tainha') && com('frutos', 'vôngole') && com('leite', 'provolone'));
  assert.ok(com('gluten', 'farinha de rosca') && !com('peixe', 'frango dourado no azeite'));
});

test('ingrediente não reconhecido vira dúvida, nunca silêncio', () => {
  const { Alergia } = montar();
  const p = alergico(['peixe']);
  const lista = [{ n: 'x', ing: ['tempero da feira', 'Sururu, cozido', 'atum'] }];
  assert.deepEqual(Alergia.duvidas(p, lista), ['tempero da feira']);
  assert.deepEqual(Alergia.duvidas({ temAlergia: 'nao' }, lista), []);
});
