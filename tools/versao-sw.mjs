// Dá ao cache do app um nome que muda quando qualquer arquivo guardado muda.
// Roda sozinho antes de publicar (wrangler.jsonc): sem isso o celular ficaria na versão antiga.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const pasta = resolve(process.argv[2] || new URL('../public', import.meta.url).pathname);
const sw = readFileSync(`${pasta}/sw.js`, 'utf8');
const bloco = sw.match(/const FILES = \[([\s\S]*?)\];/)[1];
const arquivos = [...bloco.matchAll(/'([^']+)'/g)].map(m => m[1]);

// o próprio sw.js entra na conta, sem a linha do nome
const soma = createHash('sha256').update(sw.replace(/const CACHE = .*;/, ''));
for (const f of arquivos) soma.update(readFileSync(`${pasta}/${f === './' ? 'index.html' : f}`));
// as malhas do 3D não estão na lista, mas uma mudança nelas também é versão nova
for (const f of readdirSync(`${pasta}/boneco3d/dados`).sort())
  soma.update(readFileSync(`${pasta}/boneco3d/dados/${f}`));

const nome = `passo-prato-${soma.digest('hex').slice(0, 10)}`;
const novo = sw.replace(/const CACHE = .*;/, `const CACHE = '${nome}';`);
if (novo !== sw) writeFileSync(`${pasta}/sw.js`, novo);
console.log(nome);
