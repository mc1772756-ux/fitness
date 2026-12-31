// Roda as 20 pessoas de pessoas.mjs por 1 ano e junta o que a auditoria achou.
// Uso: node tools/gerar.mjs && node tests/simulador/vinte.mjs [--pasta=/tmp/vinte]
// 200 pessoas: --lista=200. --prazo=540 para antes do limite (segundos); quem já tem resultado
// não roda de novo, então basta chamar outra vez. --so=1,2,3 roda só essas.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PESSOAS as VINTE } from './pessoas.mjs';
import { PESSOAS as DUZENTAS } from './pessoas200.mjs';

const arg = n => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const lista = arg('lista') ?? '20';
const PESSOAS = lista == '200' ? DUZENTAS : VINTE;
const pasta = arg('pasta') ?? `/tmp/simulador-${lista}`;
const fim = Date.now() + 1000 * +(arg('prazo') ?? 1e9);
const so = arg('so')?.split(',').map(Number);
mkdirSync(pasta, { recursive: true });
const UM = fileURLToPath(new URL('um-ano.mjs', import.meta.url));

const todos = so ?? PESSOAS.map((_, i) => i);
/* resultado de antes vale, menos o das pessoas pedidas em --so */
const fila = todos.filter(i => so || !existsSync(`${pasta}/${i}.json`));
const roda = i =>
  new Promise(ok => {
    const args = [UM, `--lista=${lista}`, `--pessoa=${i}`, `--semente=${i + 1}`];
    args.push(`--saida=${pasta}/${i}.json`);
    if (arg('dias')) args.push(`--dias=${arg('dias')}`);
    const limite = Math.max(1, Math.min(fim - Date.now(), 2 ** 31 - 1));
    execFile('node', args, { maxBuffer: 1 << 26, timeout: limite }, (e, _, err) =>
      ok(e ? (e.killed ? 'prazo' : err || e.message) : ''),
    );
  });
const falhas = {};
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    /* uma pessoa leva uns 4 minutos: não começa a que não vai caber */
    for (let i; fim - Date.now() > 240e3 && (i = fila.shift()) !== undefined;)
      falhas[i] = await roda(i);
  }),
);

const faltam = todos.filter(i => !existsSync(`${pasta}/${i}.json`));
const resumo = todos.filter(i => !faltam.includes(i) || (falhas[i] && falhas[i] != 'prazo'));
const linhas = resumo.map(i => {
  const p = PESSOAS[i];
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
writeFileSync(`${pasta}/resumo.json`, JSON.stringify(linhas, null, 1));
/* junta a mesma falha de várias pessoas numa linha */
const juntas = {};
for (const r of linhas) {
  if (r.parou) console.log(`PAROU ${r.i} ${r.rotulo}:`, r.parou);
  else {
    const achou = [
      ...Object.entries(r.erros).map(([k, v]) => [`ERRO ${k}: ${v.msg}`, v.vezes, '']),
      ...r.achados.map(a => [a.tipo, a.vezes, a.o]),
    ];
    for (const [tipo, vezes, o] of achou) {
      const g = (juntas[tipo] ??= { vezes: 0, quem: new Set(), ex: new Set() });
      g.vezes += vezes;
      g.quem.add(r.i);
      if (g.ex.size < 4) g.ex.add(o);
    }
  }
}
console.log(`prontas ${todos.length - faltam.length} de ${todos.length}`);
for (const [tipo, g] of Object.entries(juntas).sort((a, b) => b[1].quem.size - a[1].quem.size)) {
  console.log(
    `\n## ${tipo}: ${g.quem.size} pessoas, ${g.vezes}x (ex.: ${[...g.quem].slice(0, 8)})`,
  );
  for (const e of g.ex) console.log('  ', e);
}
/* no GitHub (--anotar): o resumo vai numa anotação, que se lê sem baixar o registro */
if (process.argv.includes('--anotar')) {
  const curto = Object.entries(juntas).map(([tipo, g]) => [tipo, g.vezes, [...g.quem], [...g.ex]]);
  const parou = linhas.filter(r => r.parou).map(r => [r.i, r.parou.slice(-300)]);
  const dado = JSON.stringify({ prontas: todos.length - faltam.length, curto, parou });
  console.log(`::notice title=simulacao::${dado.replace(/%/g, '%25').slice(0, 60000)}`);
}
for (const r of lista == '20' ? linhas : []) {
  console.log(`\n## ${r.i} ${r.rotulo}`);
  if (r.parou) console.log('PAROU:', r.parou);
  else {
    for (const [k, v] of Object.entries(r.erros)) console.log('ERRO', k, v.vezes, v.msg);
    for (const a of r.achados.slice(0, 14)) console.log(`- ${a.tipo} (${a.vezes}x) ${a.o}`);
    if (r.achados.length > 14) console.log(`... +${r.achados.length - 14}`);
  }
}
