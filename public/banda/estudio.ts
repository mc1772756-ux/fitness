/* Efeitos de estúdio da banda, todos feitos no aparelho (sem arquivo novo):
   equalização final, caixa de reverberação cortada (anos 80), eco do solo e sintetizador.
   Os nós são criados uma vez por saída e somem junto com ela. */
(() => {
  const mesas = new WeakMap<AudioNode, AudioNode>();
  const caixas = new WeakMap<AudioNode, AudioNode>();
  const ecos = new WeakMap<AudioNode, { entrada: AudioNode; no: DelayNode }>();

  /* Mais corpo no grave, menos embolado no médio e um pouco de brilho em cima */
  function mesa(c: BaseAudioContext, saida: AudioNode) {
    let entrada = mesas.get(saida);
    if (entrada) return entrada;
    const filtro = (tipo: BiquadFilterType, hz: number, ganho: number) => {
      const f = c.createBiquadFilter();
      f.type = tipo;
      f.frequency.value = hz;
      f.gain.value = ganho;
      return f;
    };
    const grave = filtro('lowshelf', 110, 2);
    const meio = filtro('peaking', 420, -2);
    const brilho = filtro('highshelf', 6500, 2.5);
    grave.connect(meio).connect(brilho).connect(saida);
    mesas.set(saida, grave);
    return grave;
  }

  /* Reverberação que enche e é cortada de repente: a caixa grande dos anos 80 */
  function caixaGrande(c: BaseAudioContext, saida: AudioNode) {
    let entrada = caixas.get(saida);
    if (entrada) return entrada;
    const sr = c.sampleRate;
    const ir = c.createBuffer(2, Math.round(sr * 0.24), sr);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      const corte = d.length - Math.round(sr * 0.03);
      for (let i = 0; i < d.length; i++) {
        const fim = i < corte ? 1 : (d.length - i) / (d.length - corte);
        d[i] = (Math.random() * 2 - 1) * (1 - (0.45 * i) / d.length) * fim;
      }
    }
    const no = c.createConvolver();
    const volume = c.createGain();
    no.buffer = ir;
    volume.gain.value = 0.3;
    no.connect(volume).connect(saida);
    caixas.set(saida, no);
    return no;
  }

  /* Eco do solo, no tempo da música; cada repetição volta mais escura */
  function ecoSolo(c: BaseAudioContext, saida: AudioNode, atraso: number, t: number) {
    let e = ecos.get(saida);
    if (!e) {
      const entrada = c.createGain();
      const no = c.createDelay(2);
      const escuro = c.createBiquadFilter();
      const volta = c.createGain();
      const volume = c.createGain();
      escuro.type = 'lowpass';
      escuro.frequency.value = 2600;
      volta.gain.value = 0.3;
      volume.gain.value = 0.3;
      entrada.connect(no);
      no.connect(escuro).connect(volta).connect(no);
      escuro.connect(volume).connect(saida);
      e = { entrada, no };
      ecos.set(saida, e);
    }
    e.no.delayTime.setValueAtTime(Math.min(1.9, atraso), t);
    return e.entrada;
  }

  /* Sintetizador: duas ondas levemente desafinadas, com filtro que abre no ataque */
  function sintetizador(c: BaseAudioContext, saida: AudioNode, t: number, o: NotaSintetizada) {
    const { midi, dur, v, ataque = 0.02, corte = 2400, pan = 0 } = o;
    const filtro = c.createBiquadFilter();
    const g = c.createGain();
    const p = c.createStereoPanner();
    filtro.type = 'lowpass';
    filtro.Q.value = 1;
    filtro.frequency.setValueAtTime(corte * 0.4, t);
    filtro.frequency.linearRampToValueAtTime(corte, t + ataque + 0.04);
    filtro.frequency.setTargetAtTime(corte * 0.55, t + ataque + 0.05, 0.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + ataque);
    g.gain.setTargetAtTime(v * 0.7, t + ataque, 0.15);
    g.gain.setTargetAtTime(0, t + Math.max(ataque + 0.01, dur), 0.06);
    p.pan.value = pan;
    filtro.connect(g).connect(p).connect(saida);
    for (const desvio of [-7, 7]) {
      const onda = c.createOscillator();
      onda.type = 'sawtooth';
      onda.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      onda.detune.value = desvio;
      onda.connect(filtro);
      onda.start(t);
      onda.stop(t + dur + 0.5);
    }
  }

  window.Estudio = { mesa, caixaGrande, ecoSolo, sintetizador };
})();
