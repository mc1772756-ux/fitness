// Roda as 20 pessoas de pessoas.mjs por 1 ano e junta o que a auditoria achou.
// Uso: node tools/gerar.mjs && node tests/simulador/vinte.mjs [--pasta=/tmp/vinte]
import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PESSOAS } from './pessoas.mjs';

const pasta = process.argv.find(a => a.startsWith('--pasta='))?.slice(8) ?? '/tmp/vinte';
mkdirSync(pasta, { recursive: true });
const UM = fileURLToPath(new URL('um-ano.mjs', import.meta.url));

const fila = PESSOAS.map((_, i) => i);
const roda = i =>
  new Promise(ok => {
    const args = [UM, `--pessoa=${i}`, `--semente=${i + 1}`, `--saida=${pasta}/${i}.json`];
    execFile('node', args, { maxBuffer: 1 << 26 }, (e, _, err) => ok(e ? err || e.message : ''));
  });
const falhas = {};
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    for (let i; (i = fila.shift()) !== undefined;) falhas[i] = await roda(i);
  }),
);

const resumo = PESSOAS.map((p, i) => {
  if (falhas[i]) return { i, rotulo: p.rotulo, parou: falhas[i].slice(-1500) };
  const r = JSON.parse(readFileSync(`${pasta}/${i}.json`, 'utf8'));
  return {
    i,
    rotulo: p.rotulo,
    erros: r.erros,
    achados: r.auditoria,
    conta: r.conta,
    retrato: r.retrato,
  };
});
writeFileSync(`${pasta}/resumo.json`, JSON.stringify(resumo, null, 1));
for (const r of resumo) {
  console.log(`\n## ${r.i} ${r.rotulo}`);
  if (r.parou) console.log('PAROU:', r.parou);
  else {
    for (const [k, v] of Object.entries(r.erros)) console.log('ERRO', k, v.vezes, v.msg);
    for (const a of r.achados.slice(0, 14)) console.log(`- ${a.tipo} (${a.vezes}x) ${a.o}`);
    if (r.achados.length > 14) console.log(`... +${r.achados.length - 14}`);
  }
}
