// A IA roda aqui, fora da tela, para o app não travar. A frase não sai do aparelho.
(() => {
  const w = self as unknown as Worker & {
    importScripts: (...u: string[]) => void;
    ort: OrtLeve;
    EntendePalavras: (vocab: string) => (texto: string) => number[];
  };
  let pronto: Promise<(frase: string) => Promise<[number[], number[]]>> | null = null;

  /* o motor.js fica em entende/: os caminhos do cfg partem da raiz do app */
  const daRaiz = (caminho: string) => new URL('../' + caminho, self.location.href).href;
  const baixar = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' ' + r.status);
    return r;
  };

  async function abrir(cfg: CfgEntende) {
    w.importScripts(daRaiz(cfg.motor) + 'ort.wasm.min.js', 'palavras.js');
    const ort = w.ort;
    ort.env.wasm.wasmPaths = daRaiz(cfg.motor);
    ort.env.wasm.numThreads = 1;
    /* o modelo vem em pedaços, por causa do limite de tamanho por arquivo */
    const partes = [];
    for (const p of cfg.partes)
      partes.push(await (await baixar(daRaiz(cfg.pasta) + p)).arrayBuffer());
    const modelo = new Uint8Array(partes.reduce((n, p) => n + p.byteLength, 0));
    let onde = 0;
    for (const p of partes.splice(0)) {
      modelo.set(new Uint8Array(p), onde);
      onde += p.byteLength;
    }
    const sessao = await ort.InferenceSession.create(modelo);
    const quebrar = w.EntendePalavras(await (await baixar(daRaiz(cfg.pasta) + 'vocab.txt')).text());
    return async (frase: string): Promise<[number[], number[]]> => {
      const ids = quebrar(frase);
      const t = (v: number[]) =>
        new ort.Tensor('int64', BigInt64Array.from(v, BigInt), [1, v.length]);
      const s = await sessao.run({ input_ids: t(ids), attention_mask: t(ids.map(() => 1)) });
      return [Array.from(s.funcao.data), Array.from(s.fatos.data)];
    };
  }

  const softmax = (z: number[]) => {
    const m = Math.max(...z),
      e = z.map(x => Math.exp(x - m)),
      s = e.reduce((a, b) => a + b, 0);
    return e.map(x => x / s);
  };

  async function responder(d: { id: number; cfg: CfgEntende; frase: string; partes: string[] }) {
    pronto ||= abrir(d.cfg);
    const rodar = await pronto;
    const [f, t] = await rodar(d.frase);
    /* fatos: vale o maior entre a frase inteira e cada pedaço dela */
    let fatos = t;
    for (const p of d.partes) {
      const [, x] = await rodar(p);
      fatos = fatos.map((v, i) => Math.max(v, x[i]));
    }
    return { id: d.id, f: softmax(f), t: fatos.map(z => 1 / (1 + Math.exp(-z))) };
  }

  w.onmessage = e =>
    responder(e.data).then(
      r => w.postMessage(r),
      erro => {
        pronto = null;
        w.postMessage({ id: e.data.id, erro: String(erro) });
      },
    );
})();
