// Limite diário de uso, guardado no D1. O dia vira à meia-noite UTC (21h em Brasília),
// junto com a cota grátis da IA.
// Nada de IP em claro: cada chave é embaralhada com um sal sorteado por dia, e o sal e as
// contagens dos dias anteriores são apagados no primeiro uso do dia seguinte.
// Usos por dia. A rede tem folga para uma casa com várias pessoas no mesmo wi-fi.
export const POR_APARELHO = 20;
export const POR_REDE = 60;
export const DOACOES_POR_REDE = 20;
export const DOACOES_NO_TOTAL = 50;
export const APAGADAS_POR_REDE = 100;

interface Comando {
  bind(...valores: unknown[]): Comando;
}

export interface Banco {
  prepare(sql: string): Comando;
  batch(comandos: Comando[]): Promise<{ results?: any[] }[]>;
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

async function salDoDia(db: Banco, dia: string) {
  const sql = (s: string) => db.prepare(s).bind(dia);
  const res = await db.batch([
    db.prepare(
      'CREATE TABLE IF NOT EXISTS uso (dia TEXT, chave TEXT, n INTEGER, ' +
        'PRIMARY KEY (dia, chave)) WITHOUT ROWID',
    ),
    db.prepare('CREATE TABLE IF NOT EXISTS sal (dia TEXT PRIMARY KEY, valor TEXT) WITHOUT ROWID'),
    sql('DELETE FROM uso WHERE dia < ?1'),
    sql('DELETE FROM sal WHERE dia < ?1'),
    sql('INSERT OR IGNORE INTO sal VALUES (?1, lower(hex(randomblob(16))))'),
    sql('SELECT valor FROM sal WHERE dia = ?1'),
  ]);
  return String(res[res.length - 1].results?.[0]?.valor);
}

// Soma um uso em todas as contas, ou em nenhuma se alguma já chegou ao máximo.
// Devolve a posição da primeira conta cheia, ou -1 se o uso foi contado.
export async function consumir(db: Banco, contas: Conta[], agora = new Date()) {
  const dia = agora.toISOString().slice(0, 10);
  const sal = await salDoDia(db, dia);
  const chaves = await Promise.all(contas.map(c => embaralhar(sal, c.chave)));
  const linhas = contas.map(() => 'SELECT ? AS chave, ? AS maximo').join(' UNION ALL ');
  const valores = contas.flatMap((c, i) => [chaves[i], c.maximo]);
  // Uma instrução só: dois pedidos ao mesmo tempo não passam juntos do máximo.
  const somar = db
    .prepare(
      `WITH c AS (${linhas}) INSERT INTO uso (dia, chave, n) ` +
        `SELECT ?, chave, 1 FROM c WHERE NOT EXISTS ` +
        `(SELECT 1 FROM uso u JOIN c x ON u.chave = x.chave WHERE u.dia = ? AND u.n >= x.maximo) ` +
        `ON CONFLICT (dia, chave) DO UPDATE SET n = n + 1 RETURNING chave`,
    )
    .bind(...valores, dia, dia);
  const ver = db.prepare('SELECT chave, n FROM uso WHERE dia = ?').bind(dia);
  const [somou, uso] = await db.batch([somar, ver]);
  if (somou.results?.length) return -1;
  const n = new Map((uso.results || []).map(l => [l.chave, l.n]));
  return Math.max(
    0,
    contas.findIndex((c, i) => (n.get(chaves[i]) || 0) >= c.maximo),
  );
}
