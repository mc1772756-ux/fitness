// Foto do copo: pedido de hoje x pedido com o Guaraná Jesus, com o modelo do app no ar.
// Só para este teste, nesta branch. Perto de 22 chamadas.
import { readFileSync } from 'node:fs';
import { PEDIDO_COPO } from '../src/instrucoes.ts';
import { parseAnswer } from '../src/worker.ts';

// quem cola o comando "curl" no segredo também é entendido
const id = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
const token = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
const conta = (id.match(/\b[0-9a-f]{32}\b/i) || [id])[0];
const chave = (token.match(/Bearer\s+([\w-]+)/i) || [0, token])[1].replace(/\s/g, '');
const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const MODELO = config.match(/"MODELO": "([^"]+)"/)[1];

const novo = PEDIDO_COPO.replace(
  'copo comum 250, lata 350, garrafa pequena 500.',
  'copo comum 250, garrafinha 250, lata 350, garrafa 500 ou 600.',
).replace('Refrigerante guaraná; ', 'Refrigerante guaraná; Guaraná Jesus; ');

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
  if (!r.ok) throw new Error(`IA: ${r.status}`);
  let x;
  try {
    x = parseAnswer((await r.json()).result);
  } catch {
    return 'resposta ilegível';
  }
  return `${x.bebida || '-'} ${x.ml} ml`;
}

const dataUrl = buf => `data:image/jpeg;base64,${buf.toString('base64')}`;
const agente = { headers: { 'user-agent': 'medicao-de-fotos/1.0' } };

// outras bebidas do Wikimedia Commons, para ver se o nome novo atrapalha as demais
// a foto principal do artigo da Wikipédia
async function artigo(nome) {
  const [lingua, titulo] = nome.split(':');
  const base = `https://${lingua}.wikipedia.org/api/rest_v1/page/summary/`;
  const r = await fetch(base + encodeURIComponent(titulo), agente);
  if (!r.ok) throw new Error(`busca: ${r.status}`);
  const url = (await r.json()).thumbnail?.source;
  if (!url) return null;
  await new Promise(ok => setTimeout(ok, 3000));
  const f = await fetch(url, agente);
  if (!f.ok) throw new Error(`foto: ${f.status}`);
  return { titulo: nome, imagem: dataUrl(Buffer.from(await f.arrayBuffer())) };
}

const linhas = [`novo difere do atual: ${novo !== PEDIDO_COPO && novo.includes('Jesus')}`];
const comparar = async (nome, imagem, vezes) => {
  for (let i = 0; i < vezes; i++)
    linhas.push(
      `${nome}: atual [${await perguntar(PEDIDO_COPO, imagem)}] ` +
        `novo [${await perguntar(novo, imagem)}]`,
    );
};
try {
  for (const busca of [
    'pt:Guaraná_Antarctica',
    'pt:Kuat',
    'en:Guaraná_Antarctica',
    'en:Coca-Cola',
    'en:Fanta',
    'en:Orange_juice',
    'en:Milk',
    'en:Strawberry_juice',
  ]) {
    try {
      const f = await artigo(busca);
      if (f) await comparar(f.titulo, f.imagem, 1);
      else linhas.push(`${busca}: sem foto`);
    } catch (e) {
      linhas.push(`${busca}: ${e.message.slice(0, 40)}`);
    }
  }
} catch (e) {
  linhas.push(e.message);
  process.exitCode = 1;
}
console.log(`::notice title=copo::${linhas.join('%0A')}`);
