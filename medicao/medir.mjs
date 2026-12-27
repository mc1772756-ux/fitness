// Compara o pedido antigo com o novo nas mesmas fotos, com o mesmo modelo do app no ar.
// Uso: CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... node medicao/medir.mjs [pasta de saída]
// São 100 chamadas, perto de 15% da cota grátis do dia. Para no primeiro aviso de cota.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPrompt } from '../src/instrucoes.ts';
import { parseAnswer } from '../src/worker.ts';
import { buildPrompt as pedidoNovo } from './pedido-novo.ts';
import { acertou, regrasDoApp, resumir, semTabela, totais } from './contas.mjs';

// quem cola o comando "curl" inteiro da Cloudflare no segredo também é entendido:
// daqui sai só o código de 32 letras e números e a chave que vem depois de "Bearer"
const colado = v => (v || '').trim();
const idColado = colado(process.env.CLOUDFLARE_ACCOUNT_ID);
const tokenColado = colado(process.env.CLOUDFLARE_API_TOKEN);
const conta = (idColado.match(/\b[0-9a-f]{32}\b/i) || [idColado])[0];
const chave = (tokenColado.match(/Bearer\s+([\w-]+)/i) || [0, tokenColado])[1].replace(/\s/g, '');
const lista = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const MODELO = config.match(/"MODELO": "([^"]+)"/)[1];
const { Leitura } = regrasDoApp();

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
  // o registro é público: nem o ID da conta nem a chave saem nele
  const aviso = JSON.stringify(corpo.errors || r.status)
    .replace(/accounts\/.*?\/ai\/run/g, 'accounts/***/ai/run')
    .slice(0, 300);
  const parar = [401, 403].includes(r.status) || /neurons|daily|allocation|quota/i.test(aviso);
  throw Object.assign(new Error(aviso), { parar });
}

const pedido = { temFoto: true, objetivo: 'saude', dieta: [] };

async function ler(item) {
  const imagem = await foto(item.url);
  const antes = await perguntar(buildPrompt(pedido), imagem);
  const depois = await perguntar(pedidoNovo(pedido), imagem);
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
  atual: Leitura.itens(r.antes, false).map(x => `${x.n} ${x.gr} g`),
  unidades: (r.depois.itens || []).filter(x => x.unidades).map(x => `${x.unidades} ${x.nome}`),
});

if (!conta || !chave) {
  console.error('Faltam CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN. Veja medicao/README.md.');
  process.exit(1);
}
// só letras, números e sinais comuns cabem num cabeçalho; o valor nunca é mostrado
const estranho = v => /[^\x21-\x7e]/.test(v);
if (estranho(conta) || estranho(chave)) {
  const qual = estranho(chave) ? 'CLOUDFLARE_API_TOKEN' : 'CLOUDFLARE_ACCOUNT_ID';
  console.log(`::error title=segredo::${qual} tem caractere inválido. Copie e salve de novo.`);
  process.exit(1);
}
// diz qual segredo está errado, sem mostrar valor nenhum
async function ativo(caminho) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/${caminho}/tokens/verify`, {
    headers: { authorization: `Bearer ${chave}` },
  });
  return (await r.json()).result?.status === 'active';
}
const idCerto = /^[0-9a-f]{32}$/i.test(conta);
const tokenCerto = (await ativo('user')) || (idCerto && (await ativo(`accounts/${conta}`)));
console.log(
  `::notice title=segredos::Account ID no formato certo: ${idCerto ? 'sim' : 'não'}. ` +
    `Token aceito pela Cloudflare: ${tokenCerto ? 'sim' : 'não'} (${chave.length} caracteres).`,
);
// foto dos 2 mistos, 3 leituras de cada pedido: mede a contagem de unidades
const mistos = readFileSync(new URL('mistos.jpg', import.meta.url)).toString('base64');
const contagem = [];
for (let i = 1; i <= 3; i++) {
  try {
    const imagem = `data:image/jpeg;base64,${mistos}`;
    for (const [nome, texto] of [
      ['atual', buildPrompt(pedido)],
      ['novo', pedidoNovo(pedido)],
    ]) {
      const r = await perguntar(texto, imagem);
      const ia = semTabela(r).map((x, n) => `${r.itens[n].unidades ?? '-'}x ${x.n} ${x.gr} g`);
      const app = Leitura.itens(r, false).map(
        x => `${x.n} ${x.un ?? '-'} un ${x.gr} g ${x.kcal} kcal ${x.p} g prot`,
      );
      contagem.push(`${nome} ${i}: IA [${ia}] app [${app}]`);
    }
  } catch (e) {
    contagem.push(`leitura ${i}: ${e.message}`);
    if (e.parar) break;
  }
}
console.log(`::notice title=mistos::${contagem.join('%0A')}`);
// os pesados primeiro: se a cota acabar, são os que mais dizem
const b = await todas(lista('pratos-pesados.json'), pesado);
const a = b.parou ? { saida: [], parou: true } : await todas(lista('fotos-comuns.json'), comum);
const texto = (resumir(a.saida, b.saida) + (a.parou ? '\n\nParou antes do fim: veja o erro.' : ''))
  .replace('Pedido antigo', 'Pedido atual')
  .replace('| Antes |', '| Atual, números da IA |')
  .replace('| Antes + tabela TACO |', '| Atual no app |')
  .replace('| Depois (tudo) |', '| Novo no app |');
// o resultado também vai como aviso do GitHub, que dá para ler pela API
const aviso = (t, s) =>
  console.log(`::notice title=${t}::${s.replace(/%/g, '%25').replace(/\n/g, '%0A')}`);
aviso('resumo', texto);
aviso(
  'detalhe',
  b.saida
    .map(
      p =>
        `${p.id}: ${p.erro || `atual [${p.atual}] novo [${p.itens}] un [${p.unidades}] real ${p.real.gramas} g`}`,
    )
    .join('\n') +
    '\n' +
    a.saida
      .filter(c => !c.erro && (!c.antes.acertou || !c.depois.acertou))
      .map(c => `${c.id} ${c.classe}: atual [${c.antes.itens}] novo [${c.depois.itens}]`)
      .join('\n'),
);
const pasta = process.argv[2] || 'medicao/saida';
mkdirSync(pasta, { recursive: true });
writeFileSync(join(pasta, 'resultado.json'), JSON.stringify([...b.saida, ...a.saida], null, 1));
writeFileSync(join(pasta, 'resumo.md'), `${texto}\n`);
console.log(texto);
if (a.parou) process.exitCode = 1;
