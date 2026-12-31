/* O que o app guarda no aparelho para usar sem internet, em três grupos. A pessoa pode apagar um
   grupo nos Ajustes; apagado, ele não volta sozinho. A marca vale só para este aparelho (fica
   fora do backup). */
window.BaixarGrupos = (() => {
  /* guardados pelo sw.js na lista SONS dele */
  const SONS = [
    'vozes/voz-treino.json',
    'vozes/voz-treino.mp3',
    'banda.mp3',
    'vozes/voz-conversa.json',
    'vozes/voz-conversa.mp3',
    'vozes/voz-fim.json',
    'vozes/voz-fim.mp3',
    'vozes/voz-nomes.json',
    'vozes/voz-nomes.mp3',
    'banda-eletronica.mp3',
    'banda-pop.mp3',
  ];
  const BONECO = ['m', 'f'].flatMap(sexo =>
    ['.json', '.bin', '-cores.png', '-relevo.png'].map(fim => `boneco3d/dados/${sexo}${fim}`),
  );
  const CAMERA = [
    'vision_bundle.mjs',
    'vision_wasm_internal.js',
    'vision_wasm_internal.wasm',
    'pose_landmarker_lite.task',
  ].map(f => `camera/vendor-0.10.21/${f}`);

  const faixas = () =>
    Object.values(window.FAIXAS ?? {}).flatMap(f =>
      ['base', 'guitarra', 'solo'].map(
        camada => `faixas/${f.arq}-${camada}.mp3${f.v ? `?v=${f.v}` : ''}`,
      ),
    );

  async function musicas() {
    const r = await fetch('passos/lista.json');
    const lista = r.ok ? await r.json() : {};
    return Object.values(lista as Record<string, FaixaPasso[]>)
      .flat()
      .map(f => `passos/${f.arq}${f.v ? `?v=${f.v}` : ''}`);
  }

  const marca = (g: string) => `baixar-apagado-${g}`;

  return {
    pacote: async () => [...SONS, ...faixas(), ...BONECO, ...CAMERA],
    musicas,
    faixas,
    /* os sons são guardados com a soma do arquivo no endereço */
    guardado: (url: string) => caches.match(url, { ignoreSearch: SONS.includes(url) }),
    /* '' (vale baixar), 'sim' (a pessoa apagou) ou 'travou' (a IA fechou o app) */
    apagado: (g: string) => Guardado.ler(marca(g)) || '',
    marcar(g: string, motivo: string) {
      if (motivo) Guardado.gravar(marca(g), motivo);
      else Guardado.apagar(marca(g));
    },
  };
})();
