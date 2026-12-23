/* Banda do treino: rock instrumental tocado com notas gravadas (banda.mp3, FluidR3_GM, de Frank Wen, licença livre).
   Cada exercício do dia tem sua música; o dia muda o tom, os riffs, a batida e o solo. Composições próprias.
   Um compasso de 4 tempos dura o mesmo que meia repetição da figura. */
(() => {
  const MAPA = {d36:[.5,.6],d38:[1.3,.6],d42:[2.1,.6],d46:[2.9,1.2],d49:[4.3,1.8],d51:[6.3,1.2],d50:[7.7,.6],d47:[8.5,.6],d43:[9.3,.6],g40:[10.1,1.6],g43:[11.9,1.6],g46:[13.7,1.6],g49:[15.5,1.6],b28:[17.3,1.2],b33:[18.7,1.2],b38:[20.1,1.2],b43:[21.5,1.2],s64:[22.9,1.6],s69:[24.7,1.6],s74:[26.5,1.6],s79:[28.3,1.6],c52:[30.1,2.4],c57:[32.7,2.4],c64:[35.3,2.4],c69:[37.9,2.4]};
  /* riffs: [tempo, semitons acima do tom, duração em tempos, abafado] */
  const RIFFS = [
    [[0,0,.4],[.5,0,.2,1],[1,3,.4],[1.5,5,.9],[2.5,0,.2,1],[3,7,.4],[3.5,6,.45]],
    [[0,0,.9],[1,0,.2,1],[1.5,0,.2,1],[2,10,.45],[2.5,0,.2,1],[3,8,.45],[3.5,7,.45]],
    [[0,0,.2,1],[.5,0,.2,1],[1,12,.4],[1.5,0,.2,1],[2,10,.4],[2.5,7,.4],[3,5,.4],[3.5,3,.4]],
    [[0,0,1.4],[1.5,3,.45],[2,5,1.4],[3.5,3,.45]],
    [[0,0,.2,1],[.25,0,.2,1],[.5,0,.4],[1,0,.2,1],[1.5,1,.4],[2,0,.2,1],[2.25,0,.2,1],[2.5,5,.4],[3,3,.9]],
    [[0,7,.4],[.5,5,.4],[1,3,.4],[1.5,0,.9],[2.5,3,.4],[3,5,.4],[3.5,0,.45]],
    [[0,0,.4],[.75,0,.4],[1.5,-2,.4],[2,0,.9],[3,5,.4],[3.5,7,.4]],
    [[.5,0,.4],[1,0,.4],[2,3,.9],[3,-2,.4],[3.5,-4,.45]],
  ];
  const BATIDAS = [{ bu: [0, 2, 2.5], chimbal: 42 }, { bu: [0, 1.5, 2], chimbal: 42 }, { bu: [0, .5, 2, 2.5], chimbal: 46 }, { bu: [0, 1.75, 2, 3.5], chimbal: 42 }];
  const TONS = [40, 43, 41, 45, 38], PROG = [0, -4, -7, -2], PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
  const semente = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  /* A música de um exercício num dia. ordem = posição dele no treino, para não repetir riff no mesmo dia */
  function musica(id, dia, ordem) {
    const n = Math.round(Date.parse(dia + 'T00:00Z') / 864e5) || 0, h = semente(id + dia);
    const a = (n * 3 + ordem) % RIFFS.length;
    return { tom: TONS[(n + ordem) % TONS.length], a, b: (a + 1 + h % (RIFFS.length - 1)) % RIFFS.length, batida: BATIDAS[(n + ordem) % BATIDAS.length], solo: h >>> 8 };
  }
  let buf = null, desvio = 0, pedido = null, sala = null;
  /* Baixa e abre as amostras uma vez. Sem elas (arquivo aberto do disco, sem rede na 1ª vez), o app usa o som sintetizado */
  function carregar(c) {
    return (pedido ??= fetch('banda.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((a) => c.decodeAudioData(a)).then((b) => {
      const d = b.getChannelData(0); let i = 0;
      while (i < d.length && Math.abs(d[i]) < .02) i++;
      desvio = i < b.sampleRate ? i / b.sampleRate - MAPA.d36[0] : 0;   // o mp3 começa com um pequeno atraso
      buf = b; return true;
    }).catch(() => { pedido = null; return false; }));
  }
  /* Uma sala pequena, para os instrumentos soarem juntos */
  function eco(c, saida) {
    if (sala?.saida === saida) return sala.no;
    const ir = c.createBuffer(2, c.sampleRate * .7 | 0, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
    const cv = c.createConvolver(), g = c.createGain(); cv.buffer = ir; g.gain.value = .12; cv.connect(g).connect(saida);
    sala = { saida, no: cv }; return cv;
  }
  function tocarNota(c, saida, t, nome, { v = 1, dur, taxa = 1, pan = 0, corte, molhado } = {}) {
    const [ini, len] = MAPA[nome], s = c.createBufferSource(), g = c.createGain();
    const d = Math.min(dur ?? len, len / taxa - .02);
    s.buffer = buf; s.playbackRate.value = taxa;
    g.gain.setValueAtTime(v * (.92 + Math.random() * .16), t); g.gain.setValueAtTime(g.gain.value, t + Math.max(.01, d - .04)); g.gain.linearRampToValueAtTime(0, t + d + .02);
    let no = s;
    if (corte) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; no = no.connect(f); }
    no = no.connect(g);
    if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; no = no.connect(p); }
    no.connect(saida); if (molhado) no.connect(molhado);
    s.start(t, Math.max(0, ini + desvio), (d + .03) * taxa);
  }
  /* nota MIDI -> amostra mais próxima e velocidade */
  function afinar(prefixo, bases, m) { const b = bases.reduce((x, y) => (Math.abs(y - m) < Math.abs(x - m) ? y : x)); return [prefixo + b, 2 ** ((m - b) / 12)]; }
  /* Agenda o compasso n a partir de t e devolve a duração. calmo = descanso; ultimo = compasso antes de voltar ao movimento */
  function compasso(c, saida, t, { id, dia, ordem = 0, calmo, n, bpm, ultimo }) {
    const m = musica(id, dia, ordem), b = 60 / (calmo ? bpm / 2 : bpm), sl = eco(c, saida);
    const quando = (tempo) => Math.max(t, t + tempo * b + (Math.random() - .5) * .012);
    const bat = (tempo, peca, v, pan = 0) => tocarNota(c, saida, quando(tempo), 'd' + peca, { v, pan, molhado: peca === 38 ? sl : null });
    const baixo = (tempo, nota, dur, v = .8) => { const [nome, taxa] = afinar('b', [28, 33, 38, 43], nota - 12); tocarNota(c, saida, quando(tempo), nome, { v, dur: dur * b, taxa }); };
    const guitarra = (tempo, nota, dur, abafado) => { for (const lado of [-1, 1]) { const [nome, taxa] = afinar('g', [40, 43, 46, 49], nota); tocarNota(c, saida, quando(tempo) + (lado > 0 ? .009 : 0), nome, { v: abafado ? .5 : .36, dur: abafado ? Math.min(.11, dur * b) : dur * b, taxa: taxa * (1 + lado * .002), pan: lado * .6, corte: abafado ? 1400 : 0 }); } };
    if (calmo) {
      const raiz = m.tom + 12 + PROG[n % 4], terca = n % 4 ? 4 : 3;
      [0, 7, 12, 12 + terca, 19, 12 + terca, 12, 7].forEach((x, i) => { const [nome, taxa] = afinar('c', [52, 57, 64, 69], raiz + x); tocarNota(c, saida, quando(i / 2), nome, { v: i ? .5 : .65, dur: 1.6 * b, taxa, pan: i % 2 ? .3 : -.3, molhado: sl }); });
      baixo(0, raiz - (raiz > 50 ? 12 : 0), 3.6, .45);
      if (n) { bat(0, 36, .3); bat(2, 42, .2); }
      for (let i = 0; i < 4; i++) bat(i, 51, .13, .3);
      if (ultimo) [38, 38, 50, 50, 47, 47, 43, 43].forEach((p, i) => bat(2 + i / 4, p, .25 + i * .07));   // chama para a próxima
      return 4 * b;
    }
    /* 8 compassos: 4 de riff, 4 de refrão com solo; a cada volta troca o riff */
    const fase = n % 8, refrao = fase >= 4, virada = fase === 3 || fase === 7, tom = m.tom;
    if (fase === 0 || fase === 4) bat(0, 49, .6, -.3);
    for (let i = 0; i < 8; i++) { if (virada && i >= 4) break; bat(i / 2, refrao ? 51 : m.batida.chimbal, i % 2 ? .28 : .45, .35); }
    for (const x of m.batida.bu) if (!virada || x < 2) bat(x, 36, .95);
    bat(1, 38, .8);
    if (virada) [38, 38, 50, 50, 47, 47, 43, 43].forEach((p, i) => bat(2 + i / 4, p, .4 + i * .07, i / 10 - .3));
    else bat(3, 38, .85);
    if (!refrao) {
      for (const [q, semi, dur, abafado] of RIFFS[n % 16 < 8 ? m.a : m.b]) { guitarra(q, tom + semi, dur, abafado); baixo(q, tom + semi, dur); }
    } else {
      const raiz = tom + [0, -4, 3, -2][fase - 4];
      guitarra(0, raiz, 1.4); guitarra(1.5, raiz, .9); for (const q of [2.5, 3, 3.5]) guitarra(q, raiz, .4);
      for (let i = 0; i < 8; i++) baixo(i / 2, raiz + (i === 3 || i === 7 ? 12 : 0), .45, i % 2 ? .65 : .8);
      let h = semente(`${m.solo}:${fase}:${n % 16 >> 3}`);
      for (const [q, dur] of [[[0, 1.5], [1.5, .5], [2, 2]], [[0, .5], [.5, .5], [1, 1], [2, 2]], [[0, 1], [1, 1], [2, 2]]][h % 3]) {
        h = semente(String(h));
        const [nome, taxa] = afinar('s', [64, 69, 74, 79], tom + 24 + PENTA[h % PENTA.length]);
        tocarNota(c, saida, quando(q), nome, { v: .34, dur: dur * b, taxa, pan: .15, molhado: sl });
      }
    }
    return 4 * b;
  }
  window.Banda = { carregar, compasso, musica, MAPA, pronta: () => !!buf };
})();
