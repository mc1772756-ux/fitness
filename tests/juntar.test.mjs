// A publicação junta os scripts e estilos (tools/juntar.mjs): confere o resultado numa cópia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { grupos, juntar } from '../tools/juntar.mjs';

const PUBLIC = fileURLToPath(new URL('../gerado/', import.meta.url));

test('quem usa o próprio endereço não é juntado, e a ordem não muda', () => {
  const codigo = { a: '', b: '', c: 'document.currentScript.src', d: '' };
  assert.deepEqual(
    grupos(['a', 'b', 'c', 'd'], f => codigo[f]),
    [['a', 'b'], ['c'], ['d']],
  );
});

test('a tela de baixar fecha o seu grupo e as músicas ficam no fim', () => {
  const lista = ['x', 'chegada/baixar-tela.js', 'y', 'musicas/pop.js', 'livros/acervo.js'];
  assert.deepEqual(
    grupos(lista, () => ''),
    [['x', 'chegada/baixar-tela.js'], ['y'], ['musicas/pop.js', 'livros/acervo.js']],
  );
});

test('a página juntada só cita arquivos que existem e estão no service worker', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'junto-'));
  try {
    cpSync(PUBLIC, pasta, { recursive: true });
    const { scripts, antes } = juntar(pasta);
    assert.ok(scripts < 8 && antes > 100);
    const ler = f => readFileSync(join(pasta, f), 'utf8');
    const usados = [...ler('index.html').matchAll(/(?:src|href)="([^"#:]+\.(?:js|css))"/g)];
    for (const [, f] of usados) {
      assert.ok(existsSync(join(pasta, f)), f);
      assert.ok(ler('sw.js').includes(`'${f}',`), f);
    }
    // os endereços dentro do CSS continuam apontando para arquivos de verdade
    const folha = usados.find(m => m[1].endsWith('.css'))[1];
    for (const [, , alvo] of ler(folha).matchAll(/url\((['"]?)([^'")]+)\1\)/g))
      if (!alvo.startsWith('data:')) assert.ok(existsSync(join(pasta, 'junto', alvo)), alvo);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});
