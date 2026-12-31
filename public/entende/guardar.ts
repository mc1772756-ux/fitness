// O download opcional da IA: fica num cache à parte, que a troca de versão do app não apaga.
(() => {
  const CACHE = 'passo-prato-entende';
  const PASTA = 'entende/modelo-1/';
  const CHAVE = 'passo-prato-entende';

  let cfg: CfgEntende | null = null;
  async function ler() {
    cfg ||= (await (await fetch(PASTA + 'cfg.json')).json()) as CfgEntende;
    return cfg;
  }
  const arquivos = (c: CfgEntende) => [
    c.pasta + 'cfg.json',
    c.pasta + 'vocab.txt',
    ...c.partes.map(p => c.pasta + p),
    ...['ort.wasm.min.js', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm'].map(
      a => c.motor + a,
    ),
  ];
  const endereco = (a: string) => new URL(a, location.href).href;

  /* marcado como baixado e com todos os arquivos ainda no aparelho */
  async function pronto() {
    if (Guardado.ler(CHAVE) !== '1' || !('caches' in window)) return false;
    const cache = await caches.open(CACHE);
    for (const a of arquivos(await ler())) if (!(await cache.match(endereco(a)))) return false;
    return true;
  }

  /* pode: falso no meio (saiu do Wi-Fi) para sem apagar; continua na próxima vez */
  async function baixar(andou: (feito: number, total: number) => void, pode = () => true) {
    const lista = arquivos(await ler()),
      cache = await caches.open(CACHE);
    let feito = 0;
    for (const a of lista) {
      if (!(await cache.match(endereco(a)))) {
        if (!pode()) return;
        await cache.add(endereco(a));
      }
      andou(++feito, lista.length);
    }
    /* sobras de um modelo antigo */
    const atuais = new Set(lista.map(endereco));
    for (const p of await cache.keys()) if (!atuais.has(p.url)) await cache.delete(p);
    Guardado.gravar(CHAVE, '1');
  }

  async function apagar() {
    Guardado.apagar(CHAVE);
    await caches.delete(CACHE);
  }

  window.EntendeGuardar = { ler, pronto, baixar, apagar };
})();
