// Separa o resultado de tools/corpos_perfis.py em um arquivo por corpo, que o app baixa só
// quando precisa. Trocar um boneco: gerar de novo e rodar isto.
// Uso: node tools/corpos-separar.mjs corpos.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const destino = new URL('../public/boneco3d/dados/', import.meta.url);
const corpos = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const [chave, corpo] of Object.entries(corpos))
  writeFileSync(fileURLToPath(new URL(`perfil-${chave}.json`, destino)), JSON.stringify(corpo));
console.log(`${Object.keys(corpos).length} corpos gravados`);
