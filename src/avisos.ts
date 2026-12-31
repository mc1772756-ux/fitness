// Notificações: guarda só o endereço de aviso do aparelho e os horários, num Durable Object.
// Na hora marcada manda um aviso vazio; o texto é escolhido no aparelho (public/sw.js).
// A chave de envio (VAPID) nasce aqui e nunca sai: não há segredo para configurar.

// Só servidores de aviso conhecidos: o endereço vem de fora.
const SERVIDORES = [
  /^fcm\.googleapis\.com$/,
  /\.push\.apple\.com$/,
  /\.push\.services\.mozilla\.com$/,
  /\.notify\.windows\.com$/,
];
export const MAX_HORAS = 120;
export const MAX_APARELHOS = 5000;
const DIAS_A_FRENTE = 16 * 864e5;
// o plano grátis deixa 50 pedidos para fora por vez
const POR_VEZ = 40;
const ATRASO_MAXIMO = 20 * 60_000;

export function enderecoValido(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 600) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && SERVIDORES.some(r => r.test(u.hostname));
  } catch {
    return false;
  }
}

export function horasValidas(v: unknown, agora = Date.now()): number[] | null {
  if (!Array.isArray(v) || v.length > MAX_HORAS) return null;
  const horas = v.filter(
    h => Number.isInteger(h) && h > agora - 60_000 && h < agora + DIAS_A_FRENTE,
  ) as number[];
  return [...new Set(horas)].sort((a, b) => a - b);
}

const b64 = (dados: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(dados)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const texto64 = (t: string) => b64(new TextEncoder().encode(t));

export interface Chaves {
  publica: string;
  privada: JsonWebKey;
}

export async function novasChaves(): Promise<Chaves> {
  const par = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair;
  return {
    publica: b64((await crypto.subtle.exportKey('raw', par.publicKey)) as ArrayBuffer),
    privada: (await crypto.subtle.exportKey('jwk', par.privateKey)) as JsonWebKey,
  };
}

export async function autorizacao(chaves: Chaves, endpoint: string, contato: string) {
  const corpo = {
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: contato,
  };
  const cabeca = texto64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const base = `${cabeca}.${texto64(JSON.stringify(corpo))}`;
  const chave = await crypto.subtle.importKey(
    'jwk',
    chaves.privada,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const assinatura = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    chave,
    new TextEncoder().encode(base),
  );
  return `vapid t=${base}.${b64(assinatura)}, k=${chaves.publica}`;
}

interface Banco {
  exec(sql: string, ...valores: unknown[]): { toArray(): Record<string, any>[] };
}
interface Estado {
  storage: {
    sql: Banco;
    setAlarm(quando: number): Promise<void>;
    deleteAlarm(): Promise<void>;
  };
}

export class Avisos {
  estado: Estado;
  sql: Banco;

  constructor(estado: Estado) {
    this.estado = estado;
    this.sql = estado.storage.sql;
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS aparelho (endpoint TEXT PRIMARY KEY, horas TEXT, prox INTEGER)',
    );
    this.sql.exec('CREATE INDEX IF NOT EXISTS por_hora ON aparelho (prox)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS conf (nome TEXT PRIMARY KEY, valor TEXT)');
  }

  async chaves(): Promise<Chaves> {
    const salva = () => this.sql.exec("SELECT valor FROM conf WHERE nome = 'vapid'").toArray()[0];
    if (!salva()) {
      const novas = await novasChaves();
      this.sql.exec("INSERT OR IGNORE INTO conf VALUES ('vapid', ?)", JSON.stringify(novas));
    }
    return JSON.parse(salva().valor);
  }

  async acordar() {
    const [r] = this.sql.exec('SELECT MIN(prox) AS prox FROM aparelho').toArray();
    if (r?.prox == null) return this.estado.storage.deleteAlarm();
    await this.estado.storage.setAlarm(Math.max(Number(r.prox), Date.now() + 1000));
  }

  async guardar(endpoint: string, horas: number[], contato: string) {
    if (!horas.length) {
      this.sql.exec('DELETE FROM aparelho WHERE endpoint = ?', endpoint);
    } else {
      const tem = this.sql.exec('SELECT 1 FROM aparelho WHERE endpoint = ?', endpoint).toArray();
      const [n] = this.sql.exec('SELECT COUNT(*) AS n FROM aparelho').toArray();
      if (!tem.length && Number(n.n) >= MAX_APARELHOS) return false;
      this.sql.exec(
        'INSERT OR REPLACE INTO aparelho VALUES (?, ?, ?)',
        endpoint,
        JSON.stringify(horas),
        horas[0],
      );
      this.sql.exec("INSERT OR REPLACE INTO conf VALUES ('contato', ?)", contato);
    }
    await this.acordar();
    return true;
  }

  async fetch(request: Request) {
    if (request.method === 'GET') return Response.json({ chave: (await this.chaves()).publica });
    const { endpoint, horas, contato } = (await request.json()) as any;
    return new Response(null, {
      status: (await this.guardar(endpoint, horas, contato)) ? 204 : 503,
    });
  }

  // devolve false quando o aparelho não existe mais
  async avisar(chaves: Chaves, endpoint: string, contato: string) {
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: {
          authorization: await autorizacao(chaves, endpoint, contato),
          ttl: '1800',
          urgency: 'normal',
          'content-length': '0',
        },
      });
      if (r.status === 404 || r.status === 410) return false;
      if (!r.ok) console.error('aviso recusado:', r.status, new URL(endpoint).hostname);
    } catch (e) {
      console.error('falha no aviso:', String((e as Error)?.message || e).slice(0, 200));
    }
    return true;
  }

  async alarm() {
    const agora = Date.now();
    const vez = this.sql
      .exec(
        'SELECT endpoint, horas FROM aparelho WHERE prox <= ? ORDER BY prox LIMIT ?',
        agora,
        POR_VEZ,
      )
      .toArray();
    if (vez.length) {
      const chaves = await this.chaves();
      const [c] = this.sql.exec("SELECT valor FROM conf WHERE nome = 'contato'").toArray();
      await Promise.all(
        vez.map(async ({ endpoint, horas }) => {
          const todas: number[] = JSON.parse(horas);
          const resto = todas.filter(h => h > agora);
          // muito atrasado não serve mais
          const naHora = todas.some(h => h <= agora && h > agora - ATRASO_MAXIMO);
          const existe = !naHora || (await this.avisar(chaves, endpoint, c.valor));
          if (existe && resto.length)
            this.sql.exec(
              'UPDATE aparelho SET horas = ?, prox = ? WHERE endpoint = ?',
              JSON.stringify(resto),
              resto[0],
              endpoint,
            );
          else this.sql.exec('DELETE FROM aparelho WHERE endpoint = ?', endpoint);
        }),
      );
    }
    await this.acordar();
  }
}
