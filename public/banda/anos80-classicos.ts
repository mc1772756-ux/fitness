/* Estilos 1 a 4 do rock anos 80: arena, galope, festa (glam) e noite (com sintetizador). */
(() => {
  const E = window.Anos80.estilos;
  const triade = [0, 3, 7];

  /* arena: bumbo firme, caixa enorme, acordes abertos e metais de teclado */
  E[1] = {
    voz: 'guitarra',
    tocar(p, f, s) {
      for (const x of [0, 2, 2.5]) if (!s.enche || x < 2) p.bat(x, 36, 0.95);
      for (const x of [1, 3]) if (!s.enche || x < 2) f.estouro(x, 0.8);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) p.bat(i / 2, 42, i % 2 ? 0.25 : 0.45, 0.35);
      for (let i = 0; i < 8; i++) p.baixo(i / 2, s.base, 0.4, i % 2 ? 0.6 : 0.8);
      if (!s.comGuitarra) return;
      if (!s.refrao) {
        for (const [q, semi, dur, abafado] of s.riff) f.acorde(q, s.tom + semi, dur, abafado);
        return;
      }
      f.acorde(0, s.raiz, 2.4);
      f.acorde(2.5, s.raiz, 1.4);
      for (const q of [0, 1.5, 3]) {
        for (const x of triade) {
          f.teclado(q, { midi: s.raiz + 24 + x, dur: 0.6, v: 0.022, corte: 3200 });
        }
      }
    },
  };

  /* galope: baixo e guitarra abafada a galope, guitarras gêmeas */
  E[2] = {
    voz: 'gemeas',
    tocar(p, f, s) {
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
  };

  /* festa: contratempo no chimbal aberto, caixa dobrada e riff sincopado */
  E[3] = {
    voz: 'guitarra',
    abreNoRefrao: true,
    tocar(p, f, s) {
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
  };

  /* noite: cama de teclado, arpejo em semicolcheias e solo de sintetizador */
  E[4] = {
    voz: 'teclado',
    semPrato: true,
    tocar(p, f, s) {
      for (const x of [0, 2]) p.bat(x, 36, 0.95);
      for (const x of [1, 3]) if (!s.enche || x < 2) f.estouro(x, 0.75);
      for (let i = 0; i < (s.enche ? 8 : 16); i++) p.bat(i / 4, 42, i % 4 ? 0.16 : 0.35, 0.35);
      for (let i = 0; i < 8; i++) p.baixo(i / 2, s.base, 0.42, i % 2 ? 0.55 : 0.8);
      if (!s.comGuitarra) return;
      if (s.refrao) f.acorde(0, s.base, 3.8);
      triade.forEach((x, i) => {
        const midi = s.base + 24 + x;
        f.teclado(0, { midi, dur: 3.8, v: 0.022, ataque: 0.2, corte: 1800, pan: i - 1 });
      });
      for (let i = 0; i < 16; i++) {
        const midi = s.base + 24 + triade[[0, 1, 2, 1][i % 4]] + (i % 8 < 4 ? 0 : 12);
        f.teclado(i / 4, { midi, dur: 0.18, v: 0.026, corte: 3500, pan: i % 2 ? 0.5 : -0.5 });
      }
    },
  };
})();
