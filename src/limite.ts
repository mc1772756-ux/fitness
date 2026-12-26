// Limite diário de uso, guardado no mesmo espaço (KV) das fotos doadas, que já existe na conta.
// O dia vira à meia-noite UTC (21h em Brasília), junto com a cota grátis da IA.
// Nada de IP em claro: cada chave é embaralhada com um sal sorteado por dia, e tudo se apaga
// sozinho em dois dias. A contagem é aproximada: o KV não é um banco com trava.

// Usos por dia. A rede tem folga para uma casa com várias pessoas no mesmo wi-fi.
export const POR_APARELHO = 20;
export const POR_REDE = 60;
export const DOACOES_POR_REDE = 20;
export const DOACOES_NO_TOTAL = 50;
export const APAGADAS_POR_REDE = 100;

export interface Espaco {
  get(chave: string): Promise<string | null>;
  put(chave: string, valor: string, opcoes?: { expirationTtl: number }): Promise<void>;
}

export interface Conta {
  chave: string;
  maximo: number;
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// No IPv6 cada aparelho troca de endereço à vontade dentro do mesmo bloco /64:
// conta o bloco, que corresponde a uma casa.
export function rede(ip: string) {
  if (!ip.includes(':')) return ip;
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1);
  const [antes, depois] = ip.toLowerCase().split('::');
  const a = antes ? antes.split(':') : [];
  const d = depois ? depois.split(':') : [];
  const zeros = Array(Math.max(0, 8 - a.length - d.length)).fill('0');
  return [...a, ...zeros, ...d]
    .slice(0, 4)
    .map(g => g.replace(/^0+(?=.)/, ''))
    .join(':');
}

export const idValido = (id: unknown): id is string => typeof id === 'string' && ID.test(id);

async function embaralhar(sal: string, texto: string) {
  const dados = new TextEncoder().encode(`${sal}|${texto}`);
  const soma = await crypto.subtle.digest('SHA-256', dados);
  return [...new Uint8Array(soma)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const DOIS_DIAS = { expirationTtl: 2 * 24 * 60 * 60 };

async function salDoDia(kv: Espaco, dia: string) {
  const salvo = await kv.get(`sal:${dia}`);
  if (salvo) return salvo;
  const sal = crypto.randomUUID();
  await kv.put(`sal:${dia}`, sal, DOIS_DIAS);
  return sal;
}

export const LIVRE = -1;
export const OCUPADO = -2;

async function somar(kv: Espaco, grupo: string, contas: Conta[], agora: Date) {
  const dia = agora.toISOString().slice(0, 10);
  const sal = await salDoDia(kv, dia);
  const registro = `uso:${dia}:${await embaralhar(sal, grupo)}`;
  const usos: Record<string, number> = JSON.parse((await kv.get(registro)) || '{}');
  const chaves = await Promise.all(contas.map(c => embaralhar(sal, c.chave)));
  const cheia = contas.findIndex((c, i) => (usos[chaves[i]] || 0) >= c.maximo);
  if (cheia >= 0) return cheia;
  for (const chave of chaves) usos[chave] = (usos[chave] || 0) + 1;
  await kv.put(registro, JSON.stringify(usos), DOIS_DIAS);
  return LIVRE;
}

// Soma um uso em todas as contas do grupo, ou em nenhuma se alguma já chegou ao máximo.
// Devolve LIVRE (contou), a posição da primeira conta cheia, ou OCUPADO quando outro pedido
// do mesmo grupo está sendo contado agora. As contas de um grupo ficam num registro só,
// para gastar uma gravação por pedido (o plano grátis tem 1.000 por dia).
export async function consumir(kv: Espaco, grupo: string, contas: Conta[], agora = new Date()) {
  try {
    return await somar(kv, grupo, contas, agora);
  } catch (e) {
    // o KV aceita uma gravação por segundo na mesma chave: rajada não passa sem contar
    if (String((e as Error)?.message || e).includes('429')) return OCUPADO;
    throw e;
  }
}
