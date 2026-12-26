// O lugar único que lê e grava no aparelho, e a lista de erros que o app contorna.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL(`../gerado/nucleo/${f}.js`, import.meta.url), 'utf8');
const criar = localStorage =>
  new Function('localStorage', `${ler('erros')}${ler('guardado')}return { Erros, Guardado };`)(
    localStorage,
  );
const memoria = (inicio = {}, cabe = () => true) => {
  const m = new Map(Object.entries(inicio));
  const l = {
    m,
    getItem: k => m.get(k) ?? null,
    setItem: (k, v) => {
      if (!cabe(k, m)) throw new DOMException('cheio', 'QuotaExceededError');
      m.set(k, v);
    },
    removeItem: k => void m.delete(k),
  };
  // como no navegador, Object.keys lista o que está guardado
  return new Proxy(l, {
    ownKeys: () => [...m.keys()],
    getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
  });
};

test('lê os dados no formato que as versões antigas gravaram', () => {
  const velho = { prof: { peso: '80' }, docs: { a: { type: 'treino', date: '2026-01-02' } } };
  const { Guardado, Erros } = criar(memoria({ 'passo-prato-v1': JSON.stringify(velho) }));
  assert.deepEqual(Guardado.lerJson('passo-prato-v1', {}), velho);
  assert.deepEqual(Guardado.lerJson('nada', []), []);
  assert.equal(Guardado.ler('nada'), null);
  assert.deepEqual(Erros.lista(), []);
});

test('texto estragado vale o padrão, e o erro é anotado sem o conteúdo', () => {
  const l = memoria({ 'passo-prato-v1': '{"peso": 80kg' });
  const { Guardado, Erros } = criar(l);
  assert.deepEqual(Guardado.lerJson('passo-prato-v1', {}), {});
  Guardado.lerJson('passo-prato-v1', {});
  const [e] = Erros.lista();
  assert.equal(e.tipo, 'SyntaxError');
  assert.equal(e.vezes, 2);
  assert.ok(!l.m.get('passo-erros').includes('80kg'));
});

test('sem espaço, gravar devolve false; sem permissão, ler devolve o padrão', () => {
  const falha = () => {
    throw new DOMException('cheio', 'QuotaExceededError');
  };
  const { Guardado } = criar({ getItem: falha, setItem: falha, removeItem: falha });
  assert.equal(Guardado.gravar('a', '1'), false);
  assert.equal(Guardado.gravarJson('a', {}), false);
  assert.equal(Guardado.ler('a', '1'), '1');
  assert.deepEqual(Guardado.lerJson('a', []), []);
  Guardado.apagar('a');
});

test('guarda no máximo 50 erros, os mais novos', () => {
  const { Erros } = criar(memoria());
  for (let i = 0; i < 60; i++) Erros.anotar('lugar' + i, new Error('x'));
  assert.equal(Erros.lista().length, 50);
  assert.equal(Erros.lista().at(-1).onde, 'lugar59');
});

const copias = l => [...l.m].filter(([k]) => k.startsWith('passo-estragado-')).map(([, v]) => v);

test('dados estragados ficam guardados à parte, sem o conteúdo na lista de erros', () => {
  for (const ruim of ['{"prof": {"peso": 80kg', '[1,2]', '"texto"']) {
    const l = memoria({ 'passo-prato-v1': ruim });
    const { Guardado, Erros } = criar(l);
    // abrir duas vezes sem salvar não repete a cópia nem mexe no original
    Guardado.separarEstragado('passo-prato-v1');
    Guardado.separarEstragado('passo-prato-v1');
    assert.equal(l.m.get('passo-prato-v1'), ruim);
    Guardado.gravar('passo-prato-v1', '{"docs":{}}');
    Guardado.separarEstragado('passo-prato-v1');
    assert.deepEqual(copias(l), [ruim]);
    assert.equal(l.m.get('passo-prato-v1'), '{"docs":{}}');
    assert.equal(Erros.lista().length, 1);
    assert.ok(!l.m.get('passo-erros').includes('80kg'));
  }
});

test('dados bons ou ausentes não são mexidos; sem espaço para separar, o texto volta', () => {
  const l = memoria({ bom: '{"docs":{}}' });
  const a = criar(l);
  a.Guardado.separarEstragado('bom');
  a.Guardado.separarEstragado('nada');
  assert.deepEqual([...l.m], [['bom', '{"docs":{}}']]);

  // cabe um texto só: o original muda de chave; não cabe em outra: fica onde estava
  for (const [cabe, chaves] of [
    [k => k === 'ruim', ['ruim']],
    [(k, m) => !m.has('ruim'), ['passo-estragado-']],
  ]) {
    const cheio = memoria({ ruim: '{x' }, cabe);
    criar(cheio).Guardado.separarEstragado('ruim');
    const achadas = [...cheio.m].filter(([, v]) => v === '{x').map(([k]) => k);
    assert.equal(achadas.length, 1);
    assert.ok(achadas[0].startsWith(chaves[0]));
  }
});
