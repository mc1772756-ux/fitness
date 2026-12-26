/* Faixas gravadas em alta qualidade (tools/gravar.cjs). Cada música tem três camadas:
   base (bateria e baixo), guitarra (com órgão, cordas e pandeirola) e solo.
   A faixa só é baixada quando a música toca; até chegar, a banda toca na hora.
   Descanso, final e ritmo diferente do gravado continuam tocados na hora. */
(() => {
  const CAMADAS = ['base', 'guitarra', 'solo'];
  /* sobra gravada antes e depois do trecho que se repete, em segundos */
  const SOBRA = 0.5;
  const EMENDA = 0.005;
  /* quantas músicas ficam abertas na memória */
  const GUARDADAS = 2;
  const abertas = new Map<string, { camadas: AudioBuffer[] | null }>();

  function baixar(c: BaseAudioContext, info: FaixaGravada) {
    return Promise.all(
      CAMADAS.map(async nome => {
        const r = await fetch(`faixas/${info.arq}-${nome}.mp3${info.v ? `?v=${info.v}` : ''}`);
        if (!r.ok) throw new Error('faixa não encontrada');
        return c.decodeAudioData(await r.arrayBuffer());
      }),
    );
  }

  function abrir(c: BaseAudioContext, info: FaixaGravada) {
    let f = abertas.get(info.arq);
    if (f) return f;
    f = { camadas: null };
    abertas.set(info.arq, f);
    while (abertas.size > GUARDADAS) abertas.delete(abertas.keys().next().value!);
    baixar(c, info)
      .then(camadas => {
        f!.camadas = camadas;
      })
      .catch(() => abertas.delete(info.arq));
    return f;
  }

  /* Um compasso tirado da faixa. A rampa de saída cruza com a de entrada do seguinte */
  function trecho(
    c: BaseAudioContext,
    saida: AudioNode,
    buffer: AudioBuffer,
    t: number,
    inicio: number,
    dur: number,
    ganho: number,
  ) {
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = buffer;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(ganho, t + EMENDA);
    g.gain.setValueAtTime(ganho, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + EMENDA);
    s.connect(g).connect(saida);
    s.start(t, inicio, dur + EMENDA);
  }

  /* Devolve a duração do compasso, ou null para a banda tocar na hora */
  function compasso(
    c: BaseAudioContext,
    saida: AudioNode,
    t: number,
    nome: string | number,
    { n, bpm, camadas, calmo, final, semBateria }: PedidoFaixa,
  ) {
    const info = window.FAIXAS?.[nome];
    if (!info || calmo || final || semBateria || Math.abs(bpm - info.bpm) > 0.5) return null;
    const f = abrir(c, info);
    if (!f.camadas) return null;
    const dur = 240 / info.bpm;
    const inicio = SOBRA + (n % info.compassos) * dur;
    f.camadas.slice(0, camadas).forEach(b => trecho(c, saida, b, t, inicio, dur, info.ganho));
    return dur;
  }

  window.Faixas = { compasso };
})();
