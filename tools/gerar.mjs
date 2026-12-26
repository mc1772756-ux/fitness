// Gera em gerado/ o app que vai ao ar: copia public/ e tira os tipos dos arquivos .ts.
// Na publicação da Cloudflare (WORKERS_CI) ou com --junto, também junta os scripts.
// Uso: node tools/gerar.mjs [--junto] [pasta de saída]
import { constants, cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { juntar } from './juntar.mjs';
import { darVersao } from './versao-sw.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));

export function gerar(saida, { junto = false } = {}) {
  rmSync(saida, { recursive: true, force: true });
  cpSync(join(RAIZ, 'public'), saida, { recursive: true, mode: constants.COPYFILE_FICLONE });
  let tipados = 0;
  for (const f of readdirSync(saida, { recursive: true })) {
    if (!f.endsWith('.ts')) continue;
    const arquivo = join(saida, f);
    // os tipos viram espaços: as linhas continuam as mesmas do código
    if (!f.endsWith('.d.ts')) {
      const codigo = stripTypeScriptTypes(readFileSync(arquivo, 'utf8'));
      writeFileSync(arquivo.replace(/\.ts$/, '.js'), codigo);
      tipados++;
    }
    rmSync(arquivo);
  }
  if (junto) juntar(saida);
  return { tipados, versao: darVersao(saida) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // o Node avisa que tirar tipos é experimental: a versão dele fica presa em .node-version
  process.removeAllListeners('warning');
  const args = process.argv.slice(2);
  const pasta = args.find(a => !a.startsWith('--'));
  const junto = args.includes('--junto') || !!process.env.WORKERS_CI;
  console.log(gerar(resolve(pasta || join(RAIZ, 'gerado')), { junto }));
}
