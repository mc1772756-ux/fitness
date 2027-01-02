// Recorta a pessoa do fundo, no aparelho (o mesmo leitor de corpo da câmera que conta).
(() => {
  const VENDOR = new URL('camera/vendor-0.10.21/', location.href).href;
  let leitor: Promise<LeitorFoto> | null = null;

  async function carregar(): Promise<LeitorFoto> {
    const { PoseLandmarker } = await import(VENDOR + 'vision_bundle.mjs');
    const arquivos = {
      wasmLoaderPath: VENDOR + 'vision_wasm_internal.js',
      wasmBinaryPath: VENDOR + 'vision_wasm_internal.wasm',
    };
    return PoseLandmarker.createFromOptions(arquivos, {
      baseOptions: { modelAssetPath: VENDOR + 'pose_landmarker_lite.task', delegate: 'CPU' },
      runningMode: 'IMAGE',
      numPoses: 2,
      outputSegmentationMasks: true,
    });
  }

  async function recortar(foto: HTMLCanvasElement) {
    leitor ||= carregar().catch(e => {
      leitor = null;
      throw e;
    });
    const r = (await leitor).detect(foto);
    const m = r.segmentationMasks?.[0];
    const saida = {
      pessoas: r.landmarks?.length || 0,
      pontos: r.landmarks?.[0],
      mascara: m ? Float32Array.from(m.getAsFloat32Array()) : new Float32Array(0),
      w: m?.width || foto.width,
      h: m?.height || foto.height,
    };
    r.segmentationMasks?.forEach(x => x.close());
    return saida;
  }

  window.CorpoRecorte = { recortar };
})();
