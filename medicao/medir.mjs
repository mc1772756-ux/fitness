// Compara o pedido antigo com o novo nas mesmas fotos, com o mesmo modelo do app no ar.
// Uso: CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... node medicao/medir.mjs [pasta de saída]
// São 100 chamadas, perto de 15% da cota grátis do dia. Para no primeiro aviso de cota.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPrompt } from '../src/instrucoes.ts';
import { parseAnswer } from '../src/worker.ts';
import { pedidoAntigo } from './pedido-antigo.mjs';
import { acertou, regrasDoApp, resumir, semTabela, totais } from './contas.mjs';

const { CLOUDFLARE_ACCOUNT_ID: conta, CLOUDFLARE_API_TOKEN: chave } = process.env;
const lista = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const MODELO = config.match(/"MODELO": "([^"]+)"/)[1];
const { Leitura } = regrasDoApp();
// um segredo colado errado iria parar no relatório, que qualquer pessoa pode baixar
if (!/^[0-9a-f]{32}$/.test(conta ?? '') || !/^[\w-]{20,}$/.test(chave ?? '')) {
  console.error('CLOUDFLARE_ACCOUNT_ID ou CLOUDFLARE_API_TOKEN com formato errado.');
  process.exit(1);
}

async function foto(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'medicao-de-fotos/1.0' } });
  if (!r.ok) throw new Error(`foto: ${r.status}`);
  const tipo = r.headers.get('content-type').split(';')[0];
  return `data:${tipo};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
}

// igual ao src/worker.ts
async function perguntar(texto, imagem) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${conta}/ai/run/${MODELO}`;
  const content = [
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: imagem } },
  ];
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content }],
      max_completion_tokens: 1200,
      temperature: 0.2,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });
  const corpo = await r.json();
  if (r.ok) return parseAnswer(corpo.result);
  const aviso = JSON.stringify(corpo.errors || r.status).slice(0, 300);
  const parar = [401, 403].includes(r.status) || /neurons|daily|allocation|quota/i.test(aviso);
  throw Object.assign(new Error(aviso), { parar });
}

const pedido = { temFoto: true, objetivo: 'saude', dieta: [] };

async function ler(item) {
  const imagem = await foto(item.url);
  const antes = await perguntar(pedidoAntigo(pedido), imagem);
  const depois = await perguntar(buildPrompt(pedido), imagem);
  return { antes, depois };
}

async function todas(itens, montar) {
  const saida = [];
  for (const item of itens) {
    try {
      saida.push({ id: item.id, ...montar(item, await ler(item)) });
    } catch (e) {
      console.error(item.id, e.message);
      saida.push({ id: item.id, erro: e.message });
      if (e.parar) return { saida, parou: true };
    }
  }
  return { saida, parou: false };
}

const comum = (item, r) => {
  const nomes = resposta => {
    const itens = semTabela(resposta);
    return { acertou: acertou(item.classe, itens), itens: itens.map(x => x.n) };
  };
  return { classe: item.classe, antes: nomes(r.antes), depois: nomes(r.depois) };
};

const pesado = (item, r) => ({
  real: { gramas: item.gramas, kcal: item.kcal, proteina: item.proteina },
  antes: totais(semTabela(r.antes)),
  antesTaco: totais(Leitura.itens(r.antes, false)),
  depois: totais(Leitura.itens(r.depois, false)),
  itens: Leitura.itens(r.depois, false).map(x => `${x.n} ${x.gr} g`),
});

if (!conta || !chave) {
  console.error('Faltam CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN. Veja medicao/README.md.');
  process.exit(1);
}
// os pesados primeiro: se a cota acabar, são os que mais dizem
const b = await todas(lista('pratos-pesados.json'), pesado);
const a = b.parou ? { saida: [], parou: true } : await todas(lista('fotos-comuns.json'), comum);
const texto = resumir(a.saida, b.saida) + (a.parou ? '\n\nParou antes do fim: veja o erro.' : '');
const pasta = process.argv[2] || 'medicao/saida';
mkdirSync(pasta, { recursive: true });
writeFileSync(join(pasta, 'resultado.json'), JSON.stringify([...b.saida, ...a.saida], null, 1));
writeFileSync(join(pasta, 'resumo.md'), `${texto}\n`);
console.log(texto);
if (a.parou) process.exitCode = 1;
