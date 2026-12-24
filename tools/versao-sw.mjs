// Dá ao cache do app um nome que muda quando qualquer arquivo guardado muda.
// Roda sozinho antes de publicar (wrangler.jsonc): sem isso o celular ficaria na versão antiga.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = resolve(process.argv[2] || fileURLToPath(new URL('../public', import.meta.url)));
const sw = readFileSync(`${pasta}/sw.js`, 'utf8');
const bloco = sw.match(/const FILES = \[([\s\S]*?)\];/)[1];
const arquivos = [...bloco.matchAll(/'([^']+)'/g)].map(m => m[1]);

// as malhas do 3D têm cache próprio: o nome só muda quando elas mudam
const malhas = createHash('sha256');
for (const f of readdirSync(`${pasta}/boneco3d/dados`).sort())
  malhas.update(f).update(readFileSync(`${pasta}/boneco3d/dados/${f}`));
const dados = `passo-prato-3d-${malhas.digest('hex').slice(0, 10)}`;
const comDados = sw.replace(/const DADOS = .*;/, `const DADOS = '${dados}';`);

// o próprio sw.js entra na conta, sem a linha do nome
const soma = createHash('sha256').update(comDados.replace(/const CACHE = .*;/, ''));
for (const f of arquivos) soma.update(readFileSync(`${pasta}/${f === './' ? 'index.html' : f}`));

const nome = `passo-prato-${soma.digest('hex').slice(0, 10)}`;
const novo = comDados.replace(/const CACHE = .*;/, `const CACHE = '${nome}';`);
if (novo !== sw) writeFileSync(`${pasta}/sw.js`, novo);
console.log(nome);
