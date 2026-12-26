// Confere os tipos do código do app, sem mudar nada: só lista o que o TypeScript estranhar.
// Uso: npm run tipos:app. Ainda há muitos avisos sem erro real, por isso não roda no envio.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));

// os mesmos arquivos e a mesma ordem do index.html, sem as bibliotecas de terceiros
const html = readFileSync(`${PUBLIC}index.html`, 'utf8');
const arquivos = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)]
  .map(m => m[1])
  .filter(f => !f.includes('vendor'))
  .map(f => PUBLIC + f);

const programa = ts.createProgram(arquivos, {
  allowJs: true,
  checkJs: true,
  noEmit: true,
  strict: false,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ES2022,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  types: [],
});
const avisos = ts.getPreEmitDiagnostics(programa);
const formato = {
  getCurrentDirectory: () => process.cwd(),
  getCanonicalFileName: f => f,
  getNewLine: () => '\n',
};
process.stdout.write(ts.formatDiagnostics(avisos, formato));
console.log(`${avisos.length} avisos em ${arquivos.length} arquivos`);
