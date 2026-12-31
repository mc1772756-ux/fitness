/* Rock inspirado nos anos 80: ferramentas e forma da música. Os estilos ficam em
   anos80-classicos.ts e anos80-mais.ts. Usa os instrumentos do rock (banda.mp3), o sintetizador
   e os efeitos de banda/estudio.ts.
   camadas: 1 = bateria e baixo, 2 = com guitarra e teclado, 3 = com solo. */
(() => {
  /* notas da escala menor pentatônica, para a segunda guitarra */
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  /* nos estilos em tom maior, a terça e a sétima do solo mudam */
  const MAIOR: Record<number, number> = { 3: 4, 10: 9, 15: 16 };
  const gemea = (semi: number) => {
    const i = PENTA.indexOf(semi);
    return i < 0 || i + 2 >= PENTA.length ? semi + 3 : PENTA[i + 2];
  };

  function pecas(p: PartesCompasso) {
    const { c, saida, soar, afinar, quando, b } = p;
    const caixa = window.Estudio.caixaGrande(c, saida);
    /* guitarra com distorção: duas tomadas, uma de cada lado */
    const acorde = (tempo: number, nota: number, dur: number, abafado?: number, v = 1) => {
      for (const lado of [-1, 1]) {
        const [nome, taxa] = afinar(abafado ? 'm' : 'g', [40, 43, 46, 49], nota);
        soar(quando(tempo) + (lado > 0 ? 0.009 : 0), nome, {
          v: (abafado ? 0.48 : 0.36) * v,
          dur: abafado ? Math.min(0.26, dur * b) : dur * b,
          taxa: taxa * (1 + lado * 0.004),
          pan: lado * 0.75,
        });
      }
    };
    /* guitarra limpa, uma nota por vez */
    const limpa = (tempo: number, midi: number, dur: number, v: number, pan = 0) => {
      const [nome, taxa] = afinar('c', [52, 57, 64, 69], midi);
      soar(quando(tempo), nome, { v, dur: dur * b, taxa, pan, molhado: p.sala });
    };
    /* guitarra solo, com eco */
    const solo = (tempo: number, midi: number, dur: number, v: number, pan: number) => {
      const [nome, taxa] = afinar('s', [64, 69, 74, 79], midi);
      const eco = window.Estudio.ecoSolo(c, saida, 0.75 * b, quando(tempo));
      soar(quando(tempo), nome, { v, dur: dur * b, taxa, pan, molhado: eco, vibrato: true });
    };
    /* caixa com a reverberação cortada */
    const estouro = (tempo: number, v: number) => soar(quando(tempo), 'd38', { v, molhado: caixa });
    const teclado = (tempo: number, o: NotaSintetizada) =>
      window.Estudio.sintetizador(c, saida, quando(tempo), { ...o, dur: o.dur * b });
    return { acorde, limpa, solo, estouro, teclado };
  }

  /* virada nos tons, da caixa ao surdo, atravessando o estéreo */
  function virada(p: PartesCompasso, f: Pecas80) {
    f.estouro(2, 0.8);
    f.estouro(2.25, 0.6);
    [50, 50, 47, 47, 43, 43].forEach((peca, i) =>
      p.bat(2.5 + i / 4, peca, 0.55 + i * 0.07, i / 4 - 0.6),
    );
  }

  const estilos: Record<number, Estilo80> = {};

  function melodia(p: PartesCompasso, f: Pecas80, estilo: Estilo80, refrao: boolean) {
    const { m, n } = p;
    for (const [q, semi, dur] of m.solo[(n % 4) % m.solo.length]) {
      const s = estilo.maior ? (MAIOR[semi] ?? semi) : semi;
      const midi = m.tom + 24 + s;
      if (estilo.voz === 'teclado') {
        f.teclado(q, { midi, dur, v: 0.05, corte: 4200, pan: 0.15 });
        f.teclado(q, { midi: midi - 12, dur, v: 0.022, corte: 1600, pan: -0.15 });
      } else if (estilo.voz === 'limpa') {
        f.limpa(q, midi, dur, 0.55, 0.2);
      } else {
        f.solo(q, midi, dur, refrao ? 0.3 : 0.25, 0.2);
        if (refrao && estilo.voz === 'gemeas') f.solo(q, m.tom + 24 + gemea(s), dur, 0.18, -0.35);
      }
    }
  }

  /* 16 compassos: estrofe A, refrão, estrofe B e refrão (alguns estilos começam no refrão) */
  function compasso(p: PartesCompasso) {
    const { m, n } = p;
    const estilo = estilos[m.arranjo ?? 1];
    const parte = ((n >> 2) + (estilo.abreNoRefrao ? 1 : 0)) % 4;
    const fase = n % 4;
    const refrao = parte % 2 === 1;
    const grau = m.refrao[fase % m.refrao.length];
    const riffs = parte === 2 ? m.b : m.a;
    const riff = riffs[fase % riffs.length];
    const raiz = m.tom + grau;
    const s: Momento80 = {
      tom: m.tom,
      raiz,
      fase,
      /* nota grave do compasso: no refrão segue o acorde, na estrofe a primeira do riff */
      base: refrao ? raiz : m.tom + (riff[0]?.[1] ?? 0),
      riff,
      refrao,
      enche: !p.leve && (fase === 3 || p.final),
      comGuitarra: p.camadas >= 2 && !((n >> 4) % 3 === 2 && parte === 0),
    };
    const f = pecas(p);
    if (fase === 0 && (refrao || !estilo.semPrato)) p.bat(0, 49, refrao ? 0.6 : 0.4, -0.3);
    estilo.tocar(p, f, s);
    if (s.enche) (estilo.virada ?? virada)(p, f);
    /* melodia no refrão, na segunda estrofe e no final */
    if (p.camadas >= 3 && (refrao || parte === 2 || p.final)) melodia(p, f, estilo, refrao);
  }

  window.Anos80 = { compasso, estilos };
})();
