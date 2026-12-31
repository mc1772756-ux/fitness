/* Arranjos de rock inspirados nos anos 80. Usam os instrumentos do rock (banda.mp3) mais o
   sintetizador e os efeitos de banda/estudio.ts. Composições próprias.
   arranjo: 1 = arena, 2 = galope, 3 = festa (glam), 4 = noite (rock com sintetizador).
   camadas: 1 = bateria e baixo, 2 = com guitarra e teclado, 3 = com solo. */
(() => {
  /* acorde do compasso em modo menor: graus que pedem terça menor */
  const MENORES = [0, 5, 7];
  const triade = (grau: number) => [0, MENORES.includes(((grau % 12) + 12) % 12) ? 3 : 4, 7];
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  /* segunda guitarra: duas notas da pentatônica acima (guitarras gêmeas) */
  const gemea = (semi: number) => {
    const i = PENTA.indexOf(semi);
    return i < 0 || i + 2 >= PENTA.length ? semi + 3 : PENTA[i + 2];
  };

  type Pecas = ReturnType<typeof pecas>;

  function pecas(p: PartesCompasso) {
    const { c, saida, soar, afinar, quando, b } = p;
    const caixa = window.Estudio.caixaGrande(c, saida);
    /* guitarra base: duas tomadas, uma de cada lado */
    const acorde = (tempo: number, nota: number, dur: number, abafado?: number) => {
      for (const lado of [-1, 1]) {
        const [nome, taxa] = afinar(abafado ? 'm' : 'g', [40, 43, 46, 49], nota);
        soar(quando(tempo) + (lado > 0 ? 0.009 : 0), nome, {
          v: abafado ? 0.48 : 0.36,
          dur: abafado ? Math.min(0.26, dur * b) : dur * b,
          taxa: taxa * (1 + lado * 0.004),
          pan: lado * 0.75,
        });
      }
    };
    const solo = (tempo: number, midi: number, dur: number, v: number, pan: number) => {
      const [nome, taxa] = afinar('s', [64, 69, 74, 79], midi);
      const eco = window.Estudio.ecoSolo(c, saida, 0.75 * b, quando(tempo));
      soar(quando(tempo), nome, { v, dur: dur * b, taxa, pan, molhado: eco, vibrato: true });
    };
    /* caixa com a reverberação cortada */
    const estouro = (tempo: number, v: number) => soar(quando(tempo), 'd38', { v, molhado: caixa });
    const teclado = (tempo: number, o: NotaSintetizada) =>
      window.Estudio.sintetizador(c, saida, quando(tempo), { ...o, dur: o.dur * b });
    return { acorde, solo, estouro, teclado };
  }

  /* virada nos tons, da caixa ao surdo, atravessando o estéreo */
  function virada(p: PartesCompasso, f: Pecas) {
    f.estouro(2, 0.8);
    f.estouro(2.25, 0.6);
    [50, 50, 47, 47, 43, 43].forEach((peca, i) =>
      p.bat(2.5 + i / 4, peca, 0.55 + i * 0.07, i / 4 - 0.6),
    );
  }

  const ARRANJOS: Record<number, (p: PartesCompasso, f: Pecas, s: Momento80) => void> = {
    /* arena: bumbo firme, caixa enorme, acordes abertos e metais de teclado */
    1(p, f, s) {
      for (const x of [0, 2, 2.5]) if (!s.enche || x < 2) p.bat(x, 36, 0.95);
      for (const x of [1, 3]) if (!s.enche || x < 2) f.estouro(x, 0.8);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) p.bat(i / 2, 42, i % 2 ? 0.25 : 0.45, 0.35);
      if (!s.refrao) {
        for (const [q, semi, dur, abafado] of s.riff) {
          if (s.comGuitarra) f.acorde(q, s.tom + semi, dur, abafado);
        }
      }
      for (let i = 0; i < 8; i++) p.baixo(i / 2, s.base, 0.4, i % 2 ? 0.6 : 0.8);
      if (!s.refrao || !s.comGuitarra) return;
      f.acorde(0, s.raiz, 2.4);
      f.acorde(2.5, s.raiz, 1.4);
      for (const q of [0, 1.5, 3]) {
        for (const x of s.notas) {
          f.teclado(q, { midi: s.raiz + 24 + x, dur: 0.6, v: 0.022, corte: 3200 });
        }
      }
    },
    /* galope: baixo e guitarra abafada a galope, prato de condução no refrão */
    2(p, f, s) {
      for (const x of [0, 1, 2, 3]) if (!s.enche || x < 2) p.bat(x, 36, 0.85);
      for (const x of [1, 3]) if (!s.enche || x < 2) f.estouro(x, 0.7);
      const prato = s.refrao ? 51 : 42;
      for (let i = 0; i < (s.enche ? 4 : 8); i++) p.bat(i / 2, prato, i % 2 ? 0.3 : 0.45, 0.35);
      for (let q = 0; q < 4; q++) {
        const nota = s.refrao ? s.raiz : s.tom + (s.riff[q % s.riff.length]?.[1] ?? 0);
        for (const [d, dur] of [
          [0, 0.45],
          [0.5, 0.22],
          [0.75, 0.22],
        ]) {
          p.baixo(q + d, nota, dur, d ? 0.6 : 0.8);
          if (s.comGuitarra) f.acorde(q + d, nota, dur, 1);
        }
      }
      if (s.comGuitarra && s.refrao) f.acorde(0, s.raiz + 12, 3.6);
    },
    /* festa: contratempo no chimbal aberto, caixa dobrada e riff sincopado */
    3(p, f, s) {
      for (const x of [0, 1.75, 2]) if (!s.enche || x < 2) p.bat(x, 36, x === 1.75 ? 0.6 : 0.95);
      for (const x of [1, 3]) {
        if (s.enche && x > 2) continue;
        f.estouro(x, 0.75);
        p.bat(x, 50, 0.25, 0.3);
      }
      for (let i = 0; i < (s.enche ? 2 : 4); i++) {
        p.bat(i, 42, 0.45, 0.35);
        p.bat(i + 0.5, 46, 0.22, 0.35);
      }
      for (const [q, semi, dur] of s.riff) {
        p.baixo(q, s.refrao ? s.raiz : s.tom + semi, dur, 0.8);
        if (!s.refrao && s.comGuitarra) f.acorde(q, s.tom + semi, dur);
      }
      if (!s.refrao || !s.comGuitarra) return;
      for (const [q, dur] of [
        [0, 0.7],
        [0.75, 0.7],
        [1.5, 1.4],
        [3, 0.4],
        [3.5, 0.4],
      ]) {
        f.acorde(q, s.raiz, dur);
      }
    },
    /* noite: guitarra abafada em colcheias, cama de teclado e arpejo */
    4(p, f, s) {
      for (const x of [0, 2]) p.bat(x, 36, 0.95);
      if (!s.enche) p.bat(2.5, 36, 0.55);
      for (const x of [1, 3]) if (!s.enche || x < 2) f.estouro(x, 0.75);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) p.bat(i / 2, 42, i % 2 ? 0.45 : 0.25, 0.35);
      for (let i = 0; i < 8; i++) {
        p.baixo(i / 2, s.base, 0.42, i % 2 ? 0.55 : 0.8);
        if (s.comGuitarra && !s.refrao) f.acorde(i / 2, s.base, 0.4, 1);
      }
      if (!s.comGuitarra) return;
      if (s.refrao) f.acorde(0, s.raiz, 3.8);
      for (const [i, x] of s.notas.entries()) {
        const midi = s.raiz + 24 + x;
        f.teclado(0, { midi, dur: 3.8, v: 0.016, ataque: 0.2, corte: 1800, pan: i - 1 });
      }
      for (let i = 0; i < 16; i++) {
        const midi = s.raiz + 24 + s.notas[[0, 1, 2, 1][i % 4]] + (i % 8 < 4 ? 0 : 12);
        f.teclado(i / 4, { midi, dur: 0.18, v: 0.018, corte: 3500, pan: i % 2 ? 0.5 : -0.5 });
      }
    },
  };

  /* 16 compassos: riff A (4), refrão (4), riff B (4), refrão (4) */
  function compasso(p: PartesCompasso) {
    const { m, n } = p;
    const parte = (n >> 2) % 4;
    const fase = n % 4;
    const refrao = parte % 2 === 1;
    const grau = m.refrao[fase % m.refrao.length];
    const riffs = parte === 2 ? m.b : m.a;
    const riff = riffs[fase % riffs.length];
    const raiz = m.tom + grau;
    const s: Momento80 = {
      tom: m.tom,
      raiz,
      /* nota grave do compasso: no refrão segue o acorde, na estrofe a primeira do riff */
      base: refrao ? raiz : m.tom + (riff[0]?.[1] ?? 0),
      notas: triade(grau),
      riff,
      refrao,
      enche: !p.leve && (fase === 3 || p.final),
      comGuitarra: p.camadas >= 2 && !((n >> 4) % 3 === 2 && parte === 0),
    };
    const f = pecas(p);
    if (fase === 0) p.bat(0, 49, refrao ? 0.6 : 0.45, -0.3);
    ARRANJOS[m.arranjo ?? 1](p, f, s);
    if (s.enche) virada(p, f);
    /* solo no refrão, na segunda estrofe e no final; no refrão entra a guitarra gêmea */
    if (p.camadas < 3 || !(refrao || parte === 2 || p.final)) return;
    for (const [q, semi, dur] of m.solo[fase % m.solo.length]) {
      f.solo(q, m.tom + 24 + semi, dur, refrao ? 0.3 : 0.25, 0.2);
      if (refrao) f.solo(q, m.tom + 24 + gemea(semi), dur, 0.18, -0.35);
    }
  }

  window.Anos80 = { compasso };
})();
