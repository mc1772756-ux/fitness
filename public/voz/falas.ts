/* Voz gravada: toca trechos de public/vozes/voz-<grupo>.mp3 pela tabela voz-<grupo>.json
   (id: [início, duração]). Sem o arquivo ou sem algum trecho, devolve falso e quem chamou
   usa a voz do celular. */
(() => {
  const grupos: Record<string, Promise<GrupoFalas | null>> = {};
  /* as gravações têm picos de até 0,88: acima de 1,14 o som estoura */
  const GANHO = 1.14;
  const volume = () => GANHO * (window.Extra?.vol('voz') ?? 1);
  let fontes: AudioBufferSourceNode[] = [];
  let vez = 0;
  let daVez = false; // a fala atual é o aviso do descanso
  let aberto: (() => void) | null = null; // termina a espera de quem está tocando

  function ligado() {
    return (
      Guardado.ler('passo-prato-gravadas') !== '0' && Guardado.ler('passo-prato-aviso') !== '0'
    );
  }

  const contexto = () => {
    try {
      if (!somLig) return null;
      AC ??= new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state !== 'running') AC.resume();
      return AC;
    } catch {
      return null;
    }
  };

  const buscar = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url);
    return r;
  };

  function carregar(grupo: string): Promise<GrupoFalas | null> {
    const ctx = contexto();
    if (!ctx || !ligado()) return Promise.resolve(null);
    grupos[grupo] ??= (async () => {
      const tabela = await (await buscar(`vozes/voz-${grupo}.json`)).json();
      const bytes = await (await buscar(`vozes/voz-${grupo}.mp3`)).arrayBuffer();
      return { tabela, som: await ctx.decodeAudioData(bytes) };
    })().catch(() => {
      delete grupos[grupo]; // tenta de novo na próxima fala (a internet pode ter voltado)
      return null;
    });
    return grupos[grupo];
  }

  function evento(on: boolean, doAviso: boolean) {
    const e: EventoVoz = new CustomEvent('passo:voz', { detail: on });
    e.doAviso = doAviso;
    dispatchEvent(e);
  }

  // soAviso: só cala se quem fala é o aviso do descanso.
  function calar(soAviso = false) {
    if (soAviso && !daVez) return;
    vez += 1;
    for (const f of fontes) {
      f.onended = null;
      f.stop();
    }
    fontes = [];
    aberto?.();
  }

  /* true: tocou até o fim. false: não há gravação. null: foi calada no meio. */
  async function tocar(
    grupo: string,
    ids: string[],
    { espera = 0, doAviso = false } = {},
  ): Promise<Tocou> {
    calar();
    daVez = doAviso;
    const minha = vez;
    const ctx = contexto();
    if (!ctx || !ligado()) return false;
    // avisa antes de carregar, para ninguém falar por cima enquanto o arquivo chega;
    // se outra fala cortar esta durante o carregamento, o evento de fim também sai
    evento(true, doAviso);
    aberto = () => {
      aberto = null;
      evento(false, doAviso);
    };
    const g = await carregar(grupo);
    if (minha !== vez) return null;
    if (!g || !ids.length || !ids.every(id => g.tabela[id])) {
      aberto = null;
      evento(false, doAviso);
      return false;
    }
    return new Promise<Tocou>(pronto => {
      let quando = ctx.currentTime + 0.25 + espera;
      const fim = (valor: Tocou) => {
        aberto = null;
        clearTimeout(seguro);
        evento(false, doAviso);
        pronto(valor);
      };
      aberto = () => fim(null);
      fontes = ids.map(id => {
        const [inicio, dura] = g.tabela[id];
        const f = ctx.createBufferSource();
        const ganho = ctx.createGain();
        f.buffer = g.som;
        ganho.gain.value = volume();
        f.connect(ganho).connect(ctx.destination);
        f.start(quando, inicio, dura);
        quando += dura + 0.1;
        return f;
      });
      const total = quando - ctx.currentTime;
      const acabou = () => {
        fontes = [];
        fim(true);
      };
      // se o aparelho parar o áudio, não fica esperando para sempre
      const seguro = setTimeout(acabou, total * 1000 + 1500);
      fontes.at(-1)!.onended = acabou;
    });
  }

  window.Falas = { carregar, tocar, calar, ligado, volume };
})();
