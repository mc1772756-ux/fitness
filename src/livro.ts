// Entrega os audiolivros pelo próprio site (a CSP não deixa o app falar com o archive.org).
// Só os itens da lista: o servidor não é um repassador de arquivos.
import { LIVROS } from './livros-ids.ts';

const ROTA = /^\/livro\/([\w-]+)\/([\w-]+_64kb\.mp3)$/;
const UM_MES = 30 * 24 * 60 * 60;

const erro = (status: number) => new Response(null, { status });

export async function livro(request: Request): Promise<Response> {
  const rota = ROTA.exec(new URL(request.url).pathname);
  if (!rota || !LIVROS.has(rota[1])) return erro(404);
  if (request.method !== 'GET') return erro(405);
  // só o pedaço vai adiante: nada de quem pediu chega ao archive.org
  const faixa = request.headers.get('range');
  let origem: Response;
  try {
    origem = await fetch(`https://archive.org/download/${rota[1]}/${rota[2]}`, {
      headers: faixa ? { range: faixa } : {},
    });
  } catch {
    return erro(502);
  }
  if (origem.status !== 200 && origem.status !== 206)
    return erro(origem.status === 404 ? 404 : 502);
  const headers = new Headers({
    'content-type': 'audio/mpeg',
    'cache-control': `public, max-age=${UM_MES}`,
    'x-content-type-options': 'nosniff',
  });
  for (const nome of ['content-length', 'content-range', 'accept-ranges']) {
    const valor = origem.headers.get(nome);
    if (valor) headers.set(nome, valor);
  }
  return new Response(origem.body, { status: origem.status, headers });
}
