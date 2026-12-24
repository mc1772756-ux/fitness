// Manutenção: o código do app fica em linhas curtas (ver .prettierrc; `npm run formatar` conserta).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const LIMITE = 120;

function arquivos(pasta) {
  return readdirSync(pasta).flatMap(nome => {
    const caminho = join(pasta, nome);
    if (nome.startsWith('vendor-')) return [];
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.(js|mjs|ts|css)$/.test(nome) ? [caminho] : [];
  });
}

test(`nenhuma linha do app passa de ${LIMITE} colunas`, () => {
  const longas = ['public', 'src'].flatMap(p =>
    arquivos(join(RAIZ, p)).flatMap(arq =>
      readFileSync(arq, 'utf8')
        .split('\n')
        .flatMap((l, i) => (l.length > LIMITE ? [`${relative(RAIZ, arq)}:${i + 1}`] : [])),
    ),
  );
  assert.deepEqual(longas, []);
});
