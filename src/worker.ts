// Recebe a foto (ou a descrição) do prato e devolve a estimativa de calorias e proteínas.
// O pedido à IA fica em instrucoes.ts.
import { livro } from './livro.ts';
import { enderecoValido, horasValidas } from './avisos.ts';
import { buildPrompt, BEBIDAS, PEDIDO_COPO } from './instrucoes.ts';
import { consumir, idValido, rede, LIVRE, OCUPADO, type Conta } from './limite.ts';
import {
  APAGADAS_POR_REDE,
  DOACOES_NO_TOTAL,
  DOACOES_POR_REDE,
  POR_APARELHO,
  POR_REDE,
} from './limite.ts';

export { buildPrompt };
export { Avisos } from './avisos.ts';

interface Env {
  AI: { run(modelo: string, entrada: unknown): Promise<unknown> };
  MODELO: string;
  VERSAO?: { id: string };
  FOTOS: {
    get(chave: string): Promise<string | null>;
    put(chave: string, valor: string, opcoes?: { expirationTtl: number }): Promise<void>;
    delete(chave: string): Promise<void>;
  };
  LIMITE?: { limit(opcoes: { key: string }): Promise<{ success: boolean }> };
  ASSETS: { fetch(request: Request): Promise<Response> };
  AVISOS: {
    idFromName(nome: string): unknown;
    get(id: unknown): { fetch(url: string, init?: RequestInit): Promise<Response> };
  };
}

interface Item {
  nome: string;
  gramas: number;
}

const MAX_BODY = 1_500_000;
const MAX_DOACAO = 900_000;
const UM_ANO = 365 * 24 * 60 * 60;
// "/9j/" é o começo de todo JPEG em base64
const JPEG = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/;
const ehJpeg = (v: unknown): v is string => typeof v === 'string' && JPEG.test(v);

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

interface Resposta {
  choices?: { message?: { content?: unknown } }[];
  response?: unknown;
}

export function parseAnswer(out: Resposta) {
  const text = out?.choices?.[0]?.message?.content ?? out?.response ?? '';
  if (typeof text === 'object') return text;
  if (typeof text !== 'string') throw new Error('resposta sem JSON');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('resposta sem JSON');
  return JSON.parse(text.slice(start, end + 1));
}

// Devolve só os campos do prato: o que mais a IA escrever não sai daqui.
function soPrato(r: any) {
  const n = (v: unknown) => Math.min(5000, Math.max(0, Number(v) || 0));
  const itens = (Array.isArray(r?.itens) ? r.itens : []).slice(0, 20).map((x: any) => ({
    nome: String(x?.nome || 'Alimento').slice(0, 80),
    gramas: n(x?.gramas),
    // só quando o alimento é contado; meia unidade vale
    ...(n(x?.unidades) && { unidades: Math.min(20, n(x?.unidades)) }),
    kcal: n(x?.kcal),
    proteina: n(x?.proteina),
  }));
  return { comida: !!r?.comida, itens, dica: String(r?.dica || '').slice(0, 300) };
}

// Do copo saem só a bebida (um nome da lista) e o volume.
function soCopo(r: any) {
  const ml = Math.min(2000, Math.max(0, Math.round(Number(r?.ml) || 0)));
  return { bebida: BEBIDAS.includes(r?.bebida) ? (r.bebida as string) : '', ml };
}

const redeDe = (request: Request) => rede(request.headers.get('cf-connecting-ip') || 'local');

// Confere origem e limite por minuto. Devolve uma resposta de erro, ou null se puder seguir.
async function barrar(request: Request, env: Env) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return json({ erro: 'origem' }, 403);
  if (env.LIMITE && !(await env.LIMITE.limit({ key: redeDe(request) })).success)
    return json({ erro: 'rate_limited' }, 429);
  return null;
}

// Conta o uso do dia e devolve como em consumir(). Se o armazenamento falhar, deixa passar:
// o limite por minuto e a cota da própria IA continuam valendo.
async function contar(env: Env, grupo: string, contas: Conta[]) {
  try {
    return await consumir(env.FOTOS, grupo, contas);
  } catch (e) {
    console.error('falha no limite diário:', String((e as Error)?.message || e).slice(0, 300));
    return LIVRE;
  }
}

type Corpo = { body: Record<string, any>; erro?: never } | { body?: never; erro: Response };

async function lerCorpo(request: Request, maximo = MAX_BODY): Promise<Corpo> {
  const grande = () => ({ erro: json({ erro: 'grande' }, 413) });
  // recusa pelo tamanho anunciado, antes de ler
  if (Number(request.headers.get('content-length')) > maximo) return grande();
  const raw = await request.text();
  if (raw.length > maximo) return grande();
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object') return { body };
  } catch {
    // cai no erro abaixo
  }
  return { erro: json({ erro: 'invalido' }, 400) };
}

const lista = (v: unknown): Item[] =>
  (Array.isArray(v) ? v : []).slice(0, 30).map(x => ({
    nome: String(x?.nome || '').slice(0, 80),
    gramas: Math.min(5000, Math.max(0, Math.round(Number(x?.gramas) || 0))),
  }));

// Guarda a foto corrigida para treino, só quando a pessoa marcou a permissão.
// Não grava IP, nome nem dados de saúde. O código é criado no aparelho e serve para apagar.
async function guardarFoto(request: Request, env: Env) {
  if (request.method !== 'POST') return json({ erro: 'metodo' }, 405);
  const barrado = await barrar(request, env);
  if (barrado) return barrado;
  const { body, erro } = await lerCorpo(request, MAX_DOACAO);
  if (erro) return erro;
  if (body.permissao !== true) return json({ erro: 'permissao' }, 403);
  const itens = lista(body.itens);
  if (!idValido(body.id) || !ehJpeg(body.imagem) || !itens.length)
    return json({ erro: 'invalido' }, 400);
  if (await env.FOTOS.get(`foto:${body.id}`)) return json({ erro: 'repetida' }, 409);
  const lotado = await contar(env, 'doar', [
    { chave: `doar:${redeDe(request)}`, maximo: DOACOES_POR_REDE },
    { chave: 'doar:total', maximo: DOACOES_NO_TOTAL },
  ]);
  if (lotado === OCUPADO) return json({ erro: 'rate_limited' }, 429);
  if (lotado !== LIVRE) return json({ erro: 'limite_dia' }, 429);
  const registro = {
    data: new Date().toISOString().slice(0, 10),
    imagem: body.imagem,
    itens,
    sugestao: lista(body.sugestao),
  };
  await env.FOTOS.put(`foto:${body.id}`, JSON.stringify(registro), { expirationTtl: UM_ANO });
  return json({ ok: true }, 201);
}

async function apagarFoto(request: Request, env: Env, id: string) {
  if (request.method !== 'DELETE') return json({ erro: 'metodo' }, 405);
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return json({ erro: 'origem' }, 403);
  if (!idValido(id)) return json({ erro: 'invalido' }, 400);
  // O plano grátis tem poucas exclusões por dia: uma rede só não pode gastar todas.
  const conta = { chave: `apagar:${redeDe(request)}`, maximo: APAGADAS_POR_REDE };
  const usado = await contar(env, conta.chave, [conta]);
  if (usado !== LIVRE) return json({ erro: 'limite_dia' }, 429);
  await env.FOTOS.delete(`foto:${id}`);
  return json({ ok: true });
}

async function analisar(request: Request, env: Env) {
  if (request.method !== 'POST') return json({ erro: 'metodo' }, 405);
  const barrado = await barrar(request, env);
  if (barrado) return barrado;
  const { body, erro } = await lerCorpo(request);
  if (erro) return erro;
  const imagem = body.imagem || null;
  const texto = String(body.texto || '').slice(0, 500);
  if (imagem && !ehJpeg(imagem)) return json({ erro: 'invalido' }, 400);
  // foto do copo: mesmo caminho e mesmo limite diário da foto do prato
  const copo = body.modo === 'copo';
  if (!imagem && (copo || texto.length < 3)) return json({ erro: 'invalido' }, 400);

  // Só pedido válido conta. Sem código do aparelho, todos da rede dividem uma conta só.
  const casa = redeDe(request);
  const aparelho = idValido(body.aparelho) ? body.aparelho : `sem:${casa}`;
  const estourou = await contar(env, `prato:${casa}`, [
    { chave: `prato:aparelho:${aparelho}`, maximo: POR_APARELHO },
    { chave: `prato:rede:${casa}`, maximo: POR_REDE },
  ]);
  if (estourou === OCUPADO) return json({ erro: 'rate_limited' }, 429);
  if (estourou !== LIVRE) return json({ erro: ['limite_dia', 'limite_rede'][estourou] }, 429);

  const content: unknown[] = [
    { type: 'text', text: copo ? PEDIDO_COPO : buildPrompt({ ...body, temFoto: !!imagem, texto }) },
  ];
  if (imagem) content.push({ type: 'image_url', image_url: { url: imagem } });

  try {
    const out = await env.AI.run(env.MODELO, {
      messages: [{ role: 'user', content }],
      max_completion_tokens: 1200,
      temperature: 0.2,
      chat_template_kwargs: { enable_thinking: false },
    });
    const lido = parseAnswer(out as Resposta);
    return json(copo ? soCopo(lido) : soPrato(lido));
  } catch (e) {
    const msg = String((e as Error)?.message || e);
    console.error('falha na análise:', msg.slice(0, 300));
    if (/neurons|daily|allocation|quota/i.test(msg)) return json({ erro: 'cota' }, 503);
    return json({ erro: 'falha' }, 502);
  }
}

// Todos os aparelhos ficam num objeto só.
const agendaDeAvisos = (env: Env) => env.AVISOS.get(env.AVISOS.idFromName('todos'));

async function avisos(request: Request, env: Env, caminho: string) {
  if (caminho === '/api/avisos/chave') {
    if (request.method !== 'GET') return json({ erro: 'metodo' }, 405);
    const res = await agendaDeAvisos(env).fetch('https://avisos/chave');
    return json(await res.json());
  }
  if (request.method !== 'POST') return json({ erro: 'metodo' }, 405);
  const barrado = await barrar(request, env);
  if (barrado) return barrado;
  const { body, erro } = await lerCorpo(request, 4000);
  if (erro) return erro;
  const horas = horasValidas(body.horas);
  if (!enderecoValido(body.endpoint) || !horas) return json({ erro: 'invalido' }, 400);
  const res = await agendaDeAvisos(env).fetch('https://avisos/guardar', {
    method: 'POST',
    body: JSON.stringify({
      endpoint: body.endpoint,
      horas,
      contato: new URL(request.url).origin,
    }),
  });
  return res.ok ? json({ ok: true }) : json({ erro: 'cheio' }, 503);
}

// Muda a cada publicação; o app compara para avisar que há versão nova.
function versao(env: Env) {
  const res = json({ v: env.VERSAO?.id || '' });
  res.headers.set('cache-control', 'no-store');
  return res;
}

export default {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/prato') return analisar(request, env);
    if (pathname === '/api/versao') return versao(env);
    if (pathname.startsWith('/livro/')) return livro(request);
    try {
      if (pathname === '/api/avisos' || pathname === '/api/avisos/chave')
        return await avisos(request, env, pathname);
      if (pathname === '/api/foto') return await guardarFoto(request, env);
      if (pathname.startsWith('/api/foto/'))
        return await apagarFoto(request, env, pathname.slice(10));
    } catch (e) {
      console.error('falha no armazenamento:', String((e as Error)?.message || e).slice(0, 300));
      return json({ erro: 'falha' }, 503);
    }
    if (pathname.startsWith('/api/')) return json({ erro: 'rota' }, 404);
    return env.ASSETS.fetch(request);
  },
};
