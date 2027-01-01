// A rede que mede roda aqui, fora da tela. As fotos não saem do aparelho.
(() => {
  const w = self as unknown as Worker & {
    importScripts: (...u: string[]) => void;
    ort: OrtCorpo;
  };
  const ORT = '../entende/vendor-ort-1.31.1/';
  let sessao: Promise<SessaoCorpo> | null = null;

  async function abrir() {
    w.importScripts(ORT + 'ort.wasm.min.js');
    w.ort.env.wasm.wasmPaths = new URL(ORT, self.location.href).href;
    w.ort.env.wasm.numThreads = 1;
    const r = await fetch('modelo-1/medidas.onnx');
    if (!r.ok) throw new Error('modelo ' + r.status);
    return w.ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()));
  }

  async function medir(d: PedidoRede) {
    sessao ||= abrir();
    const s = await sessao;
    const saidas: SaidaCorpo[] = [];
    for (const fotos of d.pares) {
      const r = await s.run({
        fotos: new w.ort.Tensor('float32', fotos, [1, 2, 256, 160]),
        dados: new w.ort.Tensor('float32', Float32Array.from(d.dados), [1, 4]),
      });
      saidas.push({
        desvio: Array.from(r.desvio!.data),
        log_duvida: Array.from(r.log_duvida!.data),
      });
    }
    return { id: d.id, saidas };
  }

  w.onmessage = e =>
    medir(e.data).then(
      r => w.postMessage(r),
      erro => {
        sessao = null;
        w.postMessage({ id: e.data.id, erro: String(erro) });
      },
    );
})();
