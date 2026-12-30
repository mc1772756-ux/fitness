// Junta os scripts e os estilos do index.html em poucos arquivos, para o app abrir mais rápido.
// Quem chama é tools/gerar.mjs, na publicação; no repositório os arquivos continuam separados.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

const SCRIPT = /[ \t]*<script src="([^"]+)"><\/script>\n/g;
const ESTILO = /[ \t]*<link rel="stylesheet" href="([^"]+)" \/>\n/g;
// o primeiro script põe o tema antes de a tela aparecer: fica fora
const SOZINHOS = ['app/aparencia.js'];
// a tela de baixar o app fecha um grupo próprio, para aparecer sem esperar o resto
const FECHA = 'chegada/baixar-tela.js';
// músicas e lista de audiolivros: grupo do fim, baixado com prioridade baixa
const DEPOIS = /^(musicas\/|livros\/acervo\.js$)/;

// separa a lista em grupos seguidos; quem usa o próprio endereço (currentScript) fica sozinho
export function grupos(arquivos, ler) {
  const saida = [];
  let aberto = null;
  for (const f of arquivos) {
    if (SOZINHOS.includes(f) || /\bcurrentScript\b/.test(ler(f))) {
      saida.push([f]);
      aberto = null;
    } else {
      if (aberto && DEPOIS.test(f) && !DEPOIS.test(aberto[0])) aberto = null;
      if (aberto) aberto.push(f);
      else saida.push((aberto = [f]));
      if (f === FECHA) aberto = null;
    }
  }
  return saida;
}

// os endereços de url(...) são relativos à pasta de cada estilo
const acertarUrls = (css, f) =>
  css.replace(/url\((['"]?)(?!data:|https?:|\/|#)([^'")]+)\1\)/g, (_, a, alvo) => {
    return `url(${a}${posix.join('..', posix.dirname(f), alvo)}${a})`;
  });

export function juntar(pasta) {
  const ler = f => readFileSync(join(pasta, f), 'utf8');
  let html = ler('index.html');
  let sw = ler('sw.js');
  mkdirSync(join(pasta, 'junto'), { recursive: true });

  // grava o grupo com a soma no nome e troca os separados pelo junto na lista do sw.js
  const gravar = (grupo, texto, tipo) => {
    const soma = createHash('sha256').update(texto).digest('hex').slice(0, 10);
    const nome = `junto/${soma}.${tipo}`;
    writeFileSync(join(pasta, nome), texto);
    grupo.forEach((f, i) => {
      const linha = `  '${f}',\n`;
      if (!sw.includes(linha)) throw new Error(`${f} não está na lista FILES do sw.js`);
      sw = sw.replace(linha, i ? '' : `  '${nome}',\n`);
    });
    return nome;
  };

  const scripts = [...html.matchAll(SCRIPT)].map(m => m[1]);
  const tags = grupos(scripts, ler).map(grupo => {
    if (SOZINHOS.includes(grupo[0])) return `    <script src="${grupo[0]}"></script>\n`;
    const nome = grupo.length > 1 ? gravar(grupo, grupo.map(ler).join('\n;\n'), 'js') : grupo[0];
    const baixa = DEPOIS.test(grupo[0]) ? ' fetchpriority="low"' : '';
    return `    <script defer${baixa} src="${nome}"></script>\n`;
  });
  html = trocar(html, SCRIPT, tags.join(''));

  const estilos = [...html.matchAll(ESTILO)].map(m => m[1]);
  const css = estilos.map(f => acertarUrls(ler(f), f)).join('\n');
  const folha = gravar(estilos, css, 'css');
  html = trocar(html, ESTILO, `    <link rel="stylesheet" href="${folha}" />\n`);

  writeFileSync(join(pasta, 'index.html'), html);
  writeFileSync(join(pasta, 'sw.js'), sw);
  return { scripts: tags.length, antes: scripts.length + estilos.length };
}

// põe o texto novo no lugar do primeiro e tira os outros
function trocar(html, padrao, novo) {
  let primeiro = true;
  return html.replace(padrao, () => {
    const texto = primeiro ? novo : '';
    primeiro = false;
    return texto;
  });
}
