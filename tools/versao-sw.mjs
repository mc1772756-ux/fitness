// Dá ao cache do app um nome que muda quando qualquer arquivo guardado muda.
// Quem chama é tools/gerar.mjs, na cópia que vai ao ar: sem isso o celular ficaria na versão antiga.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function darVersao(pasta) {
  const sw = readFileSync(`${pasta}/sw.js`, 'utf8');
  const lista = nome => {
    const bloco = sw.match(new RegExp(`const ${nome} = \\[([\\s\\S]*?)\\];`))[1];
    return [...bloco.matchAll(/'([^']+)'/g)].map(m => m[1]);
  };
  const arquivos = lista('FILES');
  const sons = lista('SONS');
  const ler = f => readFileSync(`${pasta}/${f === './' ? 'index.html' : f}`);
  const resumo = dado => createHash('sha256').update(dado).digest('hex').slice(0, 16);

  // músicas e faixas gravadas levam a soma em "v": mp3 trocado com o mesmo nome é baixado de novo
  const gravar = (arquivo, texto, antes) => texto !== antes && writeFileSync(arquivo, texto);
  const passos = `${pasta}/passos/lista.json`;
  if (existsSync(passos)) {
    const antes = readFileSync(passos, 'utf8');
    const lista = JSON.parse(antes);
    for (const f of Object.values(lista).flat()) f.v = resumo(ler(`passos/${f.arq}`));
    gravar(passos, `${JSON.stringify(lista, null, 1)}\n`, antes);
  }
  const faixas = `${pasta}/faixas/lista.js`;
  if (existsSync(faixas)) {
    const antes = readFileSync(faixas, 'utf8');
    // as três camadas de uma música têm a mesma versão
    const texto = antes.replace(/( +)arq: '([^']+)',\n(?: +v: '[^']*',\n)?/g, (_, esp, arq) => {
      const camadas = ['base', 'guitarra', 'solo'].map(c => ler(`faixas/${arq}-${c}.mp3`));
      return `${esp}arq: '${arq}',\n${esp}v: '${resumo(Buffer.concat(camadas))}',\n`;
    });
    gravar(faixas, texto, antes);
  }

  // soma de cada arquivo: o celular só baixa os que mudaram
  const linhas = [...arquivos, ...sons].map(f => `  '${f}': '${resumo(ler(f))}',\n`);
  const somas =
    '// Gerado por tools/versao-sw.mjs. Não editar.\n' + `self.SOMAS = {\n${linhas.join('')}};\n`;
  writeFileSync(`${pasta}/somas.js`, somas);

  // as malhas do 3D têm cache próprio: o nome só muda quando elas mudam
  const malhas = createHash('sha256');
  for (const f of readdirSync(`${pasta}/boneco3d/dados`).sort())
    malhas.update(f).update(readFileSync(`${pasta}/boneco3d/dados/${f}`));
  const dados = `passo-prato-3d-${malhas.digest('hex').slice(0, 10)}`;
  const comDados = sw.replace(/const DADOS = .*;/, `const DADOS = '${dados}';`);

  // o próprio sw.js entra na conta, sem a linha do nome
  const soma = createHash('sha256').update(comDados.replace(/const CACHE = .*;/, ''));
  soma.update(somas);

  const nome = `passo-prato-${soma.digest('hex').slice(0, 10)}`;
  const novo = comDados.replace(/const CACHE = .*;/, `const CACHE = '${nome}';`);
  if (novo !== sw) writeFileSync(`${pasta}/sw.js`, novo);
  return nome;
}

// para experimentar numa cópia: node tools/versao-sw.mjs <pasta>
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(darVersao(process.argv[2]));
