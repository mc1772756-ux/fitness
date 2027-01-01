/* Banda do treino: rock instrumental tocado com gravações de instrumentos de verdade (banda.mp3): guitarra e
   baixo elétricos do tonejs-instruments (CC BY 3.0) e a bateria acústica The Black Pearl, de Glen
   MacArthur (GPL). Ver tools/banda.py.
   Cada exercício do dia tem sua música; o dia muda o tom, os riffs, a batida e o solo. Composições próprias.
   Um compasso de 4 tempos dura o mesmo que meia repetição da figura. */
(() => {
  const MAPA: Record<string, number[]> = {
    d36: [0.5, 0.6],
    e36: [1.3, 0.6],
    d38: [2.1, 0.6],
    e38: [2.9, 0.6],
    d42: [3.7, 0.35],
    e42: [4.25, 0.35],
    d46: [4.8, 1.2],
    d49: [6.2, 2.2],
    d51: [8.6, 1.4],
    e51: [10.2, 1.4],
    d50: [11.8, 0.7],
    d47: [12.7, 0.7],
    d43: [13.6, 0.8],
    g40: [14.6, 1.8],
    m40: [16.6, 0.5],
    g43: [17.3, 1.8],
    m43: [19.3, 0.5],
    g46: [20.0, 1.8],
    m46: [22.0, 0.5],
    g49: [22.7, 1.8],
    m49: [24.7, 0.5],
    b28: [25.4, 1.3],
    b33: [26.9, 1.3],
    b38: [28.4, 1.3],
    b43: [29.9, 1.3],
    s64: [31.4, 1.6],
    s69: [33.2, 1.6],
    s74: [35.0, 1.6],
    s79: [36.8, 1.6],
    c52: [38.6, 2.4],
    c57: [41.2, 2.4],
    c64: [43.8, 2.4],
    c69: [46.4, 2.4],
  };
  /* riffs: [tempo, semitons acima do tom, duração em tempos, abafado] */
  const RIFFS = [
    [
      [0, 0, 0.4],
      [0.5, 0, 0.2, 1],
      [1, 3, 0.4],
      [1.5, 5, 0.9],
      [2.5, 0, 0.2, 1],
      [3, 7, 0.4],
      [3.5, 6, 0.45],
    ],
    [
      [0, 0, 0.9],
      [1, 0, 0.2, 1],
      [1.5, 0, 0.2, 1],
      [2, 10, 0.45],
      [2.5, 0, 0.2, 1],
      [3, 8, 0.45],
      [3.5, 7, 0.45],
    ],
    [
      [0, 0, 0.2, 1],
      [0.5, 0, 0.2, 1],
      [1, 12, 0.4],
      [1.5, 0, 0.2, 1],
      [2, 10, 0.4],
      [2.5, 7, 0.4],
      [3, 5, 0.4],
      [3.5, 3, 0.4],
    ],
    [
      [0, 0, 1.4],
      [1.5, 3, 0.45],
      [2, 5, 1.4],
      [3.5, 3, 0.45],
    ],
    [
      [0, 0, 0.2, 1],
      [0.25, 0, 0.2, 1],
      [0.5, 0, 0.4],
      [1, 0, 0.2, 1],
      [1.5, 1, 0.4],
      [2, 0, 0.2, 1],
      [2.25, 0, 0.2, 1],
      [2.5, 5, 0.4],
      [3, 3, 0.9],
    ],
    [
      [0, 7, 0.4],
      [0.5, 5, 0.4],
      [1, 3, 0.4],
      [1.5, 0, 0.9],
      [2.5, 3, 0.4],
      [3, 5, 0.4],
      [3.5, 0, 0.45],
    ],
    [
      [0, 0, 0.4],
      [0.75, 0, 0.4],
      [1.5, -2, 0.4],
      [2, 0, 0.9],
      [3, 5, 0.4],
      [3.5, 7, 0.4],
    ],
    [
      [0.5, 0, 0.4],
      [1, 0, 0.4],
      [2, 3, 0.9],
      [3, -2, 0.4],
      [3.5, -4, 0.45],
    ],
  ];
  const BATIDAS = [
    { bu: [0, 2, 2.5], chimbal: 42 },
    { bu: [0, 1.5, 2], chimbal: 42 },
    { bu: [0, 0.5, 2, 2.5], chimbal: 46 },
    { bu: [0, 1.75, 2, 3.5], chimbal: 42 },
  ];
  const TONS = [40, 43, 41, 45, 38],
    PROG = [0, -4, -7, -2],
    PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
  const semente = (s: string) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h;
  };
  /* A música de um exercício num dia. ordem = posição dele no treino, para não repetir riff no mesmo dia */
  function musica(id: string, dia: string, ordem: number) {
    const n = Math.round(Date.parse(dia + 'T00:00Z') / 864e5) || 0,
      h = semente(id + dia);
    const a = (n * 3 + ordem) % RIFFS.length;
    return {
      tom: TONS[(n + ordem) % TONS.length],
      a,
      b: (a + 1 + (h % (RIFFS.length - 1))) % RIFFS.length,
      batida: BATIDAS[(n + ordem) % BATIDAS.length],
      solo: h >>> 8,
    };
  }
  /* Acervo: uma música por exercício (public/musicas/*.js). Sem música cadastrada, a banda improvisa com musica() */
  /* Cada exercício pode ter várias músicas. A do dia muda a cada treino:
     musica-extra.ts anda uma posição a cada dia de treino */
  const ACERVO: Record<string, Musica[]> = {};
  function cadastrar(id: string, m: Musica) {
    (ACERVO[id] ??= []).push(m);
  }
  /* Gênero escolhido pela pessoa; sem música dele para o exercício, toca o rock */
  const generoEscolhido = () => window.Extra?.genero?.() ?? 'rock';
  function lista(id: string) {
    const todas = ACERVO[id] ?? [];
    if (generoEscolhido() === 'variado') return todas;
    const de = (g: string) => todas.filter(m => (m.genero ?? 'rock') === g);
    const escolhidas = de(generoEscolhido());
    return escolhidas.length ? escolhidas : de('rock');
  }
  function faixaDe(id: string, dia: string, versao?: number) {
    const opcoes = lista(id);
    if (!opcoes.length) return null;
    const n = Math.round(Date.parse(dia + 'T00:00Z') / 864e5) || 0;
    if (versao == null && window.Extra) return Extra.escolher(opcoes, n, id);
    return opcoes[(versao ?? n) % opcoes.length];
  }
  function improviso(id: string, dia: string, ordem: number): Musica {
    const m = musica(id, dia, ordem),
      solo = [];
    for (let k = 0; k < 4; k++) {
      let h = semente(`${m.solo}:${k}`);
      solo.push(
        [
          [
            [0, 1.5],
            [1.5, 0.5],
            [2, 2],
          ],
          [
            [0, 0.5],
            [0.5, 0.5],
            [1, 1],
            [2, 2],
          ],
          [
            [0, 1],
            [1, 1],
            [2, 2],
          ],
        ][h % 3].map(([q, dur]) => {
          h = semente(String(h));
          return [q, PENTA[h % PENTA.length], dur];
        }),
      );
    }
    return {
      tom: m.tom,
      a: [RIFFS[m.a]],
      b: [RIFFS[m.b]],
      refrao: [0, -4, 3, -2],
      solo,
      bateria: {
        a: { ...m.batida, cx: [1, 3] },
        refrao: { bu: m.batida.bu, cx: [1, 3], chimbal: 51 },
      },
    };
  }
  const bancos: Record<string, { som: Amostra | null; pedido?: Promise<boolean> | null }> = {};
  let rock: Amostra | null = null,
    pedido = null,
    sala: { saida: AudioNode; no: ConvolverNode } | null = null;
  /* Baixa e abre as amostras uma vez. Sem elas (arquivo aberto do disco, sem rede na 1ª vez), o app
     usa o som sintetizado */
  function baixar(c: BaseAudioContext, arquivo: string) {
    return fetch(arquivo)
      .then(r => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(a => c.decodeAudioData(a))
      .then(b => {
        const d = b.getChannelData(0);
        let i = 0;
        while (i < d.length && Math.abs(d[i]) < 0.02) i++;
        // o mp3 começa com um pequeno atraso
        const atraso = i < b.sampleRate ? i / b.sampleRate - MAPA.d36[0] : 0;
        return { buf: b, desvio: atraso };
      });
  }
  function carregarGenero(c: BaseAudioContext, genero: string) {
    /* o rock dos anos 80 usa os mesmos instrumentos do rock */
    if (genero === 'rock' || genero === 'anos80') return Promise.resolve(true);
    bancos[genero] ??= { som: null };
    const banco = bancos[genero];
    banco.pedido ??= baixar(c, `banda-${genero}.mp3`)
      .then(som => {
        banco.som = som;
        return true;
      })
      .catch(() => {
        banco.pedido = null;
        return false;
      });
    return banco.pedido;
  }
  function carregar(c: BaseAudioContext) {
    pedido ??= baixar(c, 'banda.mp3')
      .then(som => {
        rock = som;
        return true;
      })
      .catch(() => {
        pedido = null;
        return false;
      });
    const escolhido = String(generoEscolhido());
    const generos = escolhido === 'variado' ? ['eletronica', 'pop'] : [escolhido];
    const extras = generos.map(g => carregarGenero(c, g));
    return Promise.all([pedido, ...extras]).then(r => r[0]!);
  }
  /* Uma sala pequena, para os instrumentos soarem juntos */
  function eco(c: BaseAudioContext, saida: AudioNode) {
    if (sala?.saida === saida) return sala.no;
    const ir = c.createBuffer(2, (c.sampleRate * 0.9) | 0, c.sampleRate);
    /* a sala só responde um instante depois, para não embaralhar o ataque */
    const espera = (c.sampleRate * 0.018) | 0;
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      let macio = 0;
      for (let i = espera; i < d.length; i++) {
        /* a cauda perde o chiado */
        macio += 0.45 * (Math.random() * 2 - 1 - macio);
        d[i] = macio * (1 - i / d.length) ** 3;
      }
    }
    const cv = c.createConvolver(),
      g = c.createGain();
    cv.buffer = ir;
    g.gain.value = 0.16;
    cv.connect(g).connect(saida);
    sala = { saida, no: cv };
    return cv;
  }
  function tocarNota(
    c: BaseAudioContext,
    saida: AudioNode,
    t: number,
    nome: string | number,
    { v = 1, dur, taxa = 1, pan = 0, corte, molhado, vibrato, som = rock }: OpcoesNota = {},
  ) {
    const [ini, len] = MAPA[nome],
      s = c.createBufferSource(),
      g = c.createGain();
    /* A nota morre aos poucos, como num instrumento: corte seco soa como estalo */
    const max = len / taxa - 0.02,
      fim = Math.min(dur ?? max, max),
      tau = corte ? 0.09 : 0.16,
      d = Math.min(fim + tau * 4, max);
    s.buffer = som!.buf;
    s.playbackRate.value = taxa;
    if (vibrato && (dur ?? 0) > 0.5) {
      const o = c.createOscillator(),
        a = c.createGain();
      o.frequency.value = 5.5;
      /* sem isto o ganho começa em 1 e a nota varre o tom, como disco arrastado */
      a.gain.value = 0;
      a.gain.setValueAtTime(0, t + 0.25);
      a.gain.linearRampToValueAtTime(taxa * 0.012, t + 0.5);
      o.connect(a).connect(s.playbackRate);
      o.start(t);
      o.stop(t + d + 0.1);
    }
    const vol = v * (0.92 + Math.random() * 0.16),
      solta = t + Math.max(0.01, Math.min(fim, d - 0.08));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.setValueAtTime(vol, solta);
    g.gain.setTargetAtTime(0, solta, tau);
    g.gain.setValueAtTime(vol * Math.exp(-(d - 0.02 - (solta - t)) / tau), t + d - 0.02);
    g.gain.linearRampToValueAtTime(0, t + d + 0.02);
    let no: AudioNode = s;
    if (corte) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = corte;
      no = no.connect(f);
    }
    no = no.connect(g);
    if (pan) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      no = no.connect(p);
    }
    no.connect(saida);
    if (molhado) no.connect(molhado);
    s.start(t, Math.max(0, ini + som!.desvio), (d + 0.025) * taxa);
  }
  /* nota MIDI -> amostra mais próxima e velocidade */
  function afinar(prefixo: string, bases: number[], m: number): [string, number] {
    const b = bases.reduce((x: number, y: number) => (Math.abs(y - m) < Math.abs(x - m) ? y : x));
    return [prefixo + b, 2 ** ((m - b) / 12)];
  }
  /* Caminhada e cardio duram muito mais que uma série: bateria macia e sem viradas */
  const LEVES = new Set(['caminhada', 'marcha', 'marchasentada', 'bicicleta', 'escalador']);
  /* Agenda o compasso n a partir de t e devolve a duração. calmo = descanso; ultimo = compasso
     antes de voltar ao movimento */
  function compasso(c: BaseAudioContext, saida: AudioNode, t: number, opcoes: PedidoCompasso) {
    const { id, dia, versao, ordem = 0, calmo, n, bpm, ultimo } = opcoes;
    /* camadas: 1 = baixo e bateria, 2 = com guitarra, 3 = com solo (banda completa) */
    const { camadas = 3, final = false, semBateria = false } = opcoes;
    /* parte: na gravação, separa 'base' (bateria e baixo), 'guitarra' e 'solo' */
    const { parte: so } = opcoes;
    const leve = opcoes.leve ?? LEVES.has(id);
    const forcaBateria = leve ? 0.6 : 1;
    const toca = (qual: string) => !so || so === qual;
    const m = faixaDe(id, dia, versao) ?? improviso(id, dia, ordem),
      b = 60 / (calmo ? bpm / 2 : bpm);
    /* música com faixa gravada: usa a gravação quando ela já chegou */
    const pedido = { n, bpm, camadas, calmo, final, semBateria };
    const gravado = so ? null : window.Faixas?.compasso(c, saida, t, m.nome!, pedido);
    if (gravado) return gravado;
    const mesa = window.Estudio?.mesa(c, saida) ?? saida;
    const sl = eco(c, mesa);
    /* sons do gênero da música; enquanto não chegam, os do rock */
    const genero = m.genero ?? 'rock';
    if (genero !== 'rock') carregarGenero(c, genero);
    const som = bancos[genero]?.som ?? rock;
    const soar = (quandoTocar: number, nome: string, opcoesNota: OpcoesNota) =>
      tocarNota(c, mesa, quandoTocar, nome, { ...opcoesNota, som });
    const quando = (tempo: number) => Math.max(t, t + tempo * b + (Math.random() - 0.5) * 0.012);
    const bat = (tempo: number, peca: string | number, v: number, pan = 0) =>
      semBateria ||
      !toca('base') ||
      soar(quando(tempo), (v < 0.6 && MAPA['e' + peca] ? 'e' : 'd') + peca, {
        v: (v < 0.6 && MAPA['e' + peca] ? v * 1.4 : v) * forcaBateria,
        pan,
        molhado: peca === 38 ? sl : null,
      });
    const baixo = (tempo: number, nota: number, dur: number, v = 0.8) => {
      if (!toca('base')) return;
      const [nome, taxa] = afinar('b', [28, 33, 38, 43], nota - 12);
      soar(quando(tempo), nome, { v, dur: dur * b, taxa });
    };
    const guitarra = (tempo: number, nota: number, dur: number, abafado?: number) => {
      if (camadas < 2 || !toca('guitarra')) return;
      /* surf e baladas pedem guitarra limpa (timbre: 'limpa' na música) */
      if (m.timbre === 'limpa') {
        const [nome, taxa] = afinar('c', [52, 57, 64, 69], nota + 12);
        soar(quando(tempo), nome, { v: 0.5, dur: dur * b, taxa, molhado: sl });
        return;
      }
      for (const lado of [-1, 1]) {
        const [nome, taxa] = afinar(abafado ? 'm' : 'g', [40, 43, 46, 49], nota);
        soar(quando(tempo) + (lado > 0 ? 0.009 : 0), nome, {
          v: abafado ? 0.5 : 0.36,
          dur: abafado ? Math.min(0.3, dur * b) : dur * b,
          taxa: taxa * (1 + lado * 0.003),
          pan: lado * 0.7,
        });
      }
    };
    if (genero !== 'rock' && !calmo && window.Generos && window.Anos80) {
      const pedidos = { m, n, b, leve, camadas, final, sala: sl, bat, baixo, soar, afinar, quando };
      const partes = { ...pedidos, c, saida: mesa };
      if (genero === 'anos80') window.Anos80.compasso(partes);
      else window.Generos.compasso(genero, partes);
      return 4 * b;
    }
    if (calmo) {
      const prog = m.calma ?? PROG,
        grau = prog[n % prog.length],
        raiz = m.tom + 12 + grau,
        terca = grau ? 4 : 3;
      [0, 7, 12, 12 + terca, 19, 12 + terca, 12, 7].forEach((x, i) => {
        const [nome, taxa] = afinar('c', [52, 57, 64, 69], raiz + x);
        soar(quando(i / 2), nome, {
          v: i ? 0.5 : 0.65,
          dur: 1.6 * b,
          taxa,
          pan: i % 2 ? 0.3 : -0.3,
          molhado: sl,
        });
      });
      baixo(0, raiz - (raiz > 50 ? 12 : 0), 3.6, 0.45);
      if (n) {
        bat(0, 36, 0.3);
        bat(2, 42, 0.2);
      }
      for (let i = 0; i < 4; i++) bat(i, 51, 0.13, 0.3);
      if (ultimo)
        [38, 38, 50, 50, 47, 47, 43, 43].forEach((p, i) => bat(2 + i / 4, p, 0.25 + i * 0.07)); // chama para a próxima
      return 4 * b;
    }
    /* 16 compassos: riff A (4), refrão com solo (4), riff B (4), refrão (4) */
    const parte = (n >> 2) % 4,
      fase = n % 4,
      refrao = parte % 2 === 1,
      virada = !leve && (fase === 3 || final),
      tom = m.tom;
    /* A cada volta de 16 compassos a música muda um pouco, para não repetir igual:
       0 = como foi escrita; 1 = solo também sobre o riff B; 2 = começa só com bateria e baixo, solo mais grave */
    const volta = (n >> 4) % 3;
    const queda = volta === 2 && parte === 0;
    const comSolo = volta === 1 && parte === 2;
    const oitava = volta === 2 ? 12 : 24;
    const kit = refrao || comSolo ? m.bateria.refrao : m.bateria.a;
    const tocarSolo = () => {
      if (camadas < 3 || !toca('solo')) return;
      for (const [q, semi, dur] of m.solo[fase % m.solo.length]) {
        const [nome, taxa] = afinar('s', [64, 69, 74, 79], tom + oitava + semi);
        soar(quando(q), nome, {
          v: 0.34,
          dur: dur * b,
          taxa,
          pan: 0.15,
          molhado: sl,
          vibrato: true,
        });
      }
    };
    if (fase === 0) bat(0, 49, 0.6, -0.3);
    for (let i = 0; i < 8; i++) {
      if (virada && i >= 4) break;
      bat(i / 2, kit.chimbal, i % 2 ? 0.28 : 0.45, 0.35);
    }
    for (const x of kit.bu) if (!virada || x < 2) bat(x, 36, 0.95);
    for (const x of kit.cx) if (!virada || x < 2) bat(x, 38, 0.82);
    if (virada)
      [38, 38, 50, 50, 47, 47, 43, 43].forEach((p, i) =>
        bat(2 + i / 4, p, 0.4 + i * 0.07, i / 10 - 0.3),
      );
    if (!refrao) {
      const riff = parte === 0 ? m.a : m.b;
      for (const [q, semi, dur, abafado] of riff[fase % riff.length]) {
        if (!queda) guitarra(q, tom + semi, dur, abafado);
        baixo(q, tom + semi, dur);
      }
      if (comSolo || final) tocarSolo();
    } else {
      const raiz = tom + m.refrao[fase % m.refrao.length];
      guitarra(0, raiz, 1.4);
      guitarra(1.5, raiz, 0.9);
      for (const q of [2.5, 3, 3.5]) guitarra(q, raiz, 0.4);
      for (let i = 0; i < 8; i++)
        baixo(i / 2, raiz + (i === 3 || i === 7 ? 12 : 0), 0.45, i % 2 ? 0.65 : 0.8);
      tocarSolo();
    }
    return 4 * b;
  }
  window.Banda = {
    carregar,
    compasso,
    nota: tocarNota,
    musica,
    cadastrar,
    faixaDe,
    lista,
    carregarGenero,
    ACERVO,
    MAPA,
    pronta: () => !!rock,
  };
})();
