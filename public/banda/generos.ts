/* Arranjos de eletrônica e pop, no desenho das amostras aprovadas. Os sons vêm de
   banda-eletronica.mp3 e banda-pop.mp3; as notas, da música cadastrada (refrão, solos e bateria).
   camadas: 1 = bateria e baixo, 2 = com acordes, 3 = com melodia. */
(() => {
  /* acorde de três notas sobre o tom: eletrônica em modo menor, pop em modo maior */
  const MENORES: Record<string, number[]> = { eletronica: [0, 5, 7], pop: [2, 4, 9] };
  const triade = (genero: string | number, grau: number) => {
    const menor = MENORES[genero].includes(((grau % 12) + 12) % 12);
    return [0, menor ? 3 : 4, 7];
  };
  /* os solos são escritos na escala menor; no pop (maior) a terça e a sétima mudam */
  const MAIOR: Record<string, number> = { 3: 4, 10: 9, 15: 16 };

  function ferramentas(p: PartesCompasso) {
    const { soar, afinar, quando, b, sala } = p;
    const tocar = (
      tipo: string,
      bases: number[],
      tempo: number,
      midi: number,
      dur: number,
      v: number,
      pan = 0,
      eco: AudioNode | null = null,
    ) => {
      const [nome, taxa] = afinar(tipo, bases, midi);
      soar(quando(tempo), nome, { v, dur: dur * b, taxa, pan, molhado: eco });
    };
    return {
      /* pad na eletrônica, piano no pop */
      teclas: (tempo: number, midi: number, dur: number, v: number, pan: number) =>
        tocar('c', [52, 57, 64, 69], tempo, midi, dur, v, pan),
      /* sintetizador curto na eletrônica, violão abafado no pop */
      curta: (tempo: number, midi: number, dur: number, v: number, pan: number) =>
        /* no banco dos gêneros, a amostra m40 soa duas oitavas acima (nota 64) */
        tocar('m', [40, 43, 46, 49], tempo, midi - 24, dur, v, pan),
      melodia: (tempo: number, midi: number, dur: number, v: number) =>
        tocar('s', [64, 69, 74, 79], tempo, midi, dur, v, 0.1, sala),
      golpe: (tempo: number, midi: number, dur: number, v: number) =>
        tocar('g', [40, 43, 46, 49], tempo, midi, dur, v, -0.2),
    };
  }

  type Ferramentas = ReturnType<typeof ferramentas>;

  function virada(p: PartesCompasso) {
    [38, 38, 50, 50, 47, 47, 43, 43].forEach((peca, i) =>
      p.bat(2 + i / 4, peca, 0.4 + i * 0.06, i / 10 - 0.3),
    );
  }

  const ARRANJOS: Record<string, (p: PartesCompasso, f: Ferramentas, s: Momento) => void> = {
    eletronica(p: PartesCompasso, f: Ferramentas, s: Momento) {
      const { bat, baixo } = p;
      for (const x of [0, 2]) bat(x, 36, 0.95);
      if (!s.enche) bat(1.5, 36, 0.5);
      for (const x of [1, 3]) if (!s.enche || x < 2) bat(x, 38, 0.8);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) bat(i / 2, 42, i % 2 ? 0.45 : 0.3, 0.35);
      if (s.refrao) bat(3.5, 46, 0.4, 0.3);
      /* baixo no contratempo */
      for (let i = 1; i < 8; i += 2) baixo(i / 2, s.raiz + (i === 7 ? 12 : 0), 0.35, 0.8);
      if (p.camadas < 2 || s.queda) return;
      s.notas.forEach(x => f.teclas(0, s.raiz + 12 + x, 3.9, s.refrao ? 0.22 : 0.17, 0));
      for (let i = 0; i < 8; i++) {
        const x = s.notas[[0, 1, 2, 1][i % 4]] + (i >= 4 ? 12 : 0);
        f.curta(i / 2, s.raiz + 24 + x, 0.3, s.refrao ? 0.3 : 0.2, i % 2 ? 0.35 : -0.35);
      }
    },
    pop(p: PartesCompasso, f: Ferramentas, s: Momento) {
      const { bat, baixo } = p;
      for (const x of [0, 1.5, 2]) if (!s.enche || x < 2) bat(x, 36, x === 1.5 ? 0.6 : 0.9);
      for (const x of [1, 3]) if (!s.enche || x < 2) bat(x, 38, 0.75);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) bat(i / 2, 42, i % 2 ? 0.25 : 0.4, 0.35);
      for (const [q, semi, dur] of [
        [0, 0, 1.3],
        [1.5, 0, 0.4],
        [2, 7, 0.9],
        [3, 12, 0.4],
        [3.5, 7, 0.4],
      ])
        baixo(q, s.raiz + semi, dur, 0.75);
      if (p.camadas < 2 || s.queda) return;
      for (const [q, dur, v] of [
        [0, 1.2, 0.34],
        [1.5, 0.4, 0.24],
        [2, 0.9, 0.3],
        [3, 0.4, 0.22],
        [3.5, 0.4, 0.28],
      ])
        s.notas.forEach((x, k) => f.teclas(q + k * 0.004, s.raiz + 12 + x, dur, v, -0.2));
      for (let i = 0; i < 8; i++) {
        f.curta(i / 2, s.raiz + 24 + s.notas[1 + (i % 2)], 0.18, i % 2 ? 0.22 : 0.15, 0.45);
      }
    },
    /* eletrônica de pista: bumbo em todo tempo, palmas e acordes soltos */
    eletronica2(p: PartesCompasso, f: Ferramentas, s: Momento) {
      const { bat, baixo } = p;
      for (let x = 0; x < (s.enche ? 2 : 4); x++) bat(x, 36, 0.9);
      for (const x of [1, 3]) if (!s.enche || x < 2) bat(x, 38, 0.6);
      for (let i = 0; i < (s.enche ? 2 : 4); i++) bat(i + 0.5, 46, 0.3, 0.3);
      for (const q of [0.5, 1.5, 2.25, 2.5, 3.5]) baixo(q, s.raiz, 0.22, 0.8);
      if (p.camadas < 2 || s.queda) return;
      for (const q of [0.5, 1.75, 3])
        s.notas.forEach(x => f.teclas(q, s.raiz + 12 + x, 0.5, s.refrao ? 0.3 : 0.22, 0.15));
      if (!s.refrao) return;
      for (let i = 0; i < 16; i++)
        f.curta(i / 4, s.raiz + 24 + s.notas[i % 3], 0.14, 0.16, i % 2 ? 0.4 : -0.4);
    },
    /* pop brasileiro no balanço do baião */
    pop2(p: PartesCompasso, f: Ferramentas, s: Momento) {
      const { bat, baixo } = p;
      for (const x of [0, 0.75, 2, 2.75]) if (!s.enche || x < 2) bat(x, 36, x % 1 ? 0.6 : 0.9);
      for (const x of [1.5, 3.5]) if (!s.enche || x < 2) bat(x, 38, 0.55, -0.2);
      for (let i = 0; i < (s.enche ? 4 : 8); i++) bat(i / 2, 42, i % 2 ? 0.45 : 0.22, 0.35);
      for (const [q, semi] of [
        [0, 0],
        [0.75, 0],
        [2, 7],
        [2.75, 7],
        [3.5, 12],
      ])
        baixo(q, s.raiz + semi, 0.5, 0.75);
      if (p.camadas < 2 || s.queda) return;
      for (const q of [0.5, 1.5, 2.5, 3.5])
        s.notas.forEach((x, k) => f.teclas(q + k * 0.004, s.raiz + 12 + x, 0.35, 0.3, -0.2));
      [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((q, i) =>
        f.curta(q, s.raiz + 24 + s.notas[[0, 1, 2, 2, 1, 0][i]], 0.2, 0.2, 0.4),
      );
    },
  };

  /* Toca o compasso n: 16 compassos de estrofe (4), refrão (4), estrofe (4) e refrão (4) */
  function compasso(genero: string, p: PartesCompasso) {
    const { m, n } = p;
    const parte = (n >> 2) % 4;
    const fase = n % 4;
    const grau = m.refrao[fase % m.refrao.length];
    const s = {
      raiz: m.tom + grau,
      notas: triade(genero, grau),
      refrao: parte % 2 === 1,
      enche: !p.leve && (fase === 3 || p.final),
      queda: (n >> 4) % 3 === 2 && parte === 0,
    };
    const f = ferramentas(p);
    if (fase === 0 && s.refrao) p.bat(0, 49, 0.55, -0.3);
    ARRANJOS[genero + (m.arranjo ?? '')](p, f, s);
    if (s.enche) virada(p);
    /* melodia: no refrão, na segunda estrofe e no final */
    if (p.camadas < 3 || !(s.refrao || parte === 2 || p.final)) return;
    for (const [q, semi, dur] of m.solo[fase % m.solo.length]) {
      const nota = m.tom + 24 + (genero === 'pop' ? (MAIOR[semi] ?? semi) : semi);
      f.melodia(q, nota, dur * 0.95, s.refrao ? 0.42 : 0.3);
      if (s.refrao && genero === 'eletronica') f.golpe(q, nota - 36, dur * 0.6, 0.14);
    }
  }

  window.Generos = { compasso };
})();
