/* Estilos 5 a 10 do rock anos 80: balada, new wave, veloz (punk), boogie, funk e tambores. */
(() => {
  const E = window.Anos80.estilos;
  const MAIOR3 = [0, 4, 7];
  const MENOR3 = [0, 3, 7];

  /* balada: meio tempo, guitarra limpa dedilhada e uma caixa só, enorme */
  E[5] = {
    voz: 'guitarra',
    maior: true,
    semPrato: true,
    tocar(p, f, s) {
      p.bat(0, 36, 0.9);
      p.bat(1.5, 36, 0.45);
      f.estouro(2, 0.9);
      for (let i = 0; i < 4; i++) p.bat(i, 51, i % 2 ? 0.18 : 0.3, 0.3);
      p.baixo(0, s.base, 1.9, 0.75);
      p.baixo(2, s.base, 1.4, 0.6);
      p.baixo(3.5, s.base + 7, 0.45, 0.5);
      if (!s.comGuitarra) return;
      [0, 7, 12, 16, 19, 16, 12, 7].forEach((x, i) =>
        f.limpa(i / 2, s.base + 12 + x, 1.4, i ? 0.42 : 0.55, i % 2 ? 0.35 : -0.35),
      );
      if (!s.refrao) return;
      f.acorde(0, s.raiz, 3.8);
      MAIOR3.forEach((x, i) => {
        const midi = s.raiz + 24 + x;
        f.teclado(0, { midi, dur: 3.8, v: 0.016, ataque: 0.35, corte: 1500, pan: i - 1 });
      });
    },
  };

  /* new wave: baixo em oitavas, guitarra limpa no contratempo e melodia de teclado */
  E[6] = {
    voz: 'teclado',
    maior: true,
    tocar(p, f, s) {
      for (let x = 0; x < 4; x++) p.bat(x, 36, 0.85);
      for (const x of [1, 3]) if (!s.enche || x < 2) p.bat(x, 38, 0.7);
      for (let i = 0; i < (s.enche ? 2 : 4); i++) p.bat(i + 0.5, 46, 0.3, 0.35);
      for (let i = 0; i < 8; i++) p.baixo(i / 2, s.base + (i % 2 ? 12 : 0), 0.3, 0.75);
      if (!s.comGuitarra) return;
      for (const q of [0.5, 1.5, 2.5, 3.5]) {
        MAIOR3.forEach((x, i) => f.limpa(q, s.base + 24 + x, 0.22, 0.34, (i - 1) * 0.4));
      }
      if (!s.refrao) return;
      for (const [q, x] of [
        [0, 12],
        [0.75, 7],
        [1.5, 4],
        [2.5, 7],
      ]) {
        f.teclado(q, { midi: s.raiz + 24 + x, dur: 0.3, v: 0.035, corte: 2600, pan: -0.4 });
      }
    },
  };

  /* veloz: caixa em todo contratempo e palhetada reta */
  E[7] = {
    voz: 'guitarra',
    tocar(p, f, s) {
      for (let x = 0; x < (s.enche ? 2 : 4); x++) {
        p.bat(x, 36, 0.95);
        p.bat(x + 0.5, 38, 0.65);
      }
      for (let i = 0; i < (s.enche ? 4 : 8); i++) p.bat(i / 2, s.refrao ? 46 : 42, 0.25, 0.35);
      for (let i = 0; i < 8; i++) {
        /* na estrofe o acorde muda no meio do compasso */
        const nota = s.refrao || i < 4 ? s.base : s.tom + (s.riff[1]?.[1] ?? 0);
        p.baixo(i / 2, nota, 0.4, 0.8);
        if (s.comGuitarra) f.acorde(i / 2, nota, 0.45, s.refrao || i % 4 === 0 ? 0 : 1, 0.9);
      }
    },
  };

  /* boogie: balanço "pontuado", baixo caminhando e guitarra em quinta e sexta */
  E[8] = {
    voz: 'limpa',
    maior: true,
    tocar(p, f, s) {
      for (const x of [0, 2]) p.bat(x, 36, 0.9);
      for (const x of [1, 3]) if (!s.enche || x < 2) p.bat(x, 38, 0.8);
      for (let x = 0; x < (s.enche ? 2 : 4); x++) {
        p.bat(x, 51, 0.4, 0.35);
        p.bat(x + 0.75, 51, 0.2, 0.35);
      }
      [0, 4, 7, 9].forEach((x, q) => p.baixo(q, s.base + x, 0.9, 0.8));
      if (!s.comGuitarra) return;
      for (let q = 0; q < 4; q++) {
        const sexta = q % 2 ? 2 : 0;
        f.acorde(q, s.base + sexta, 0.7, 1);
        f.acorde(q + 0.75, s.base + sexta, 0.22, 1, 0.7);
        f.limpa(q, s.base + 19 + sexta, 0.6, 0.3, -0.4);
      }
    },
  };

  /* funk rock: baixo sincopado, guitarra limpa em semicolcheias e golpes de teclado */
  E[9] = {
    voz: 'limpa',
    semPrato: true,
    tocar(p, f, s) {
      for (const x of [0, 0.75, 2.25]) if (!s.enche || x < 2) p.bat(x, 36, 0.85);
      for (const x of [1, 3]) if (!s.enche || x < 2) p.bat(x, 38, 0.85);
      for (const x of [1.75, 3.75]) if (!s.enche) p.bat(x, 38, 0.25);
      for (let i = 0; i < (s.enche ? 8 : 16); i++) p.bat(i / 4, 42, i % 2 ? 0.14 : 0.3, 0.35);
      for (const [q, semi, dur] of s.riff) p.baixo(q, s.base + semi, dur, 0.9);
      if (!s.comGuitarra) return;
      for (const q of [0.5, 0.75, 1.5, 2.5, 2.75, 3.25]) {
        f.limpa(q, s.base + 24, 0.15, 0.3, 0.5);
        f.limpa(q, s.base + 27, 0.15, 0.26, 0.5);
      }
      for (const q of s.refrao ? [0, 1.75, 3.5] : [3.5]) {
        MENOR3.forEach(x =>
          f.teclado(q, { midi: s.raiz + 24 + x, dur: 0.25, v: 0.028, corte: 3000, pan: -0.3 }),
        );
      }
    },
  };

  /* tambores: sem chimbal, groove nos tons, acordes longos e coro de teclado */
  E[10] = {
    voz: 'gemeas',
    semPrato: true,
    tocar(p, f, s) {
      for (const x of [0, 1.5, 2]) p.bat(x, 36, 0.95);
      [43, 43, 47, 43, 43, 47, 50, 47].forEach((peca, i) => {
        if (i !== 2 || !s.enche) p.bat(i / 2, peca, i % 2 ? 0.4 : 0.65, i % 2 ? 0.4 : -0.4);
      });
      f.estouro(3, 0.85);
      for (const [q, semi, dur] of s.riff) p.baixo(q, s.tom + semi, dur, 0.85);
      if (!s.comGuitarra) return;
      if (s.refrao) f.acorde(0, s.raiz, 3.8);
      else for (const [q, semi, dur] of s.riff) f.acorde(q, s.tom + semi, dur);
      if (!s.refrao) return;
      for (const [q, dur] of [
        [0, 1.4],
        [1.5, 0.4],
        [2, 1.8],
      ]) {
        for (const x of [12, 19, 24]) {
          f.teclado(q, { midi: s.raiz + 12 + x, dur, v: 0.02, ataque: 0.08, corte: 2000 });
        }
      }
    },
    virada(p) {
      for (let i = 0; i < 8; i++) p.bat(2 + i / 4, i % 2 ? 47 : 43, 0.5 + i * 0.06, i / 4 - 0.9);
    },
  };
})();
