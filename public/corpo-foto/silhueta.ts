// Da máscara do recorte para a entrada da rede, e as conferências antes de medir.
(() => {
  const ALT = 256,
    LARG = 160;

  /* caixa do corpo: onde a máscara passa da metade */
  function caixa(m: Float32Array, w: number, h: number) {
    let x0 = w,
      x1 = -1,
      y0 = h,
      y1 = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (m[y * w + x]! > 0.5) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    return x1 < 0 ? null : { x0, x1, y0, y1 };
  }

  /* como no treino: corpo na altura toda (256), mesma proporção, centrado em 160 */
  function recortar(m: Float32Array, w: number, h: number) {
    const c = caixa(m, w, h);
    if (!c) return null;
    const cw = c.x1 - c.x0 + 1,
      ch = c.y1 - c.y0 + 1,
      k = ch / ALT,
      largo = Math.max(1, Math.round(cw / k)),
      sobra = Math.floor((LARG - largo) / 2),
      out = new Float32Array(ALT * LARG);
    const bin = (x: number, y: number) =>
      m[Math.min(c.y1, Math.max(c.y0, y)) * w + Math.min(c.x1, Math.max(c.x0, x))]! > 0.5 ? 1 : 0;
    for (let j = 0; j < ALT; j++)
      for (let i = 0; i < LARG; i++) {
        const dx = i - sobra;
        if (dx < 0 || dx >= largo) continue;
        /* média dos pontos cobertos, para a borda não serrilhar */
        const n = Math.max(2, Math.ceil(k));
        let s = 0;
        for (let a = 0; a < n; a++)
          for (let b = 0; b < n; b++)
            s += bin(
              c.x0 + Math.floor((dx + (b + 0.5) / n) * k),
              c.y0 + Math.floor((j + (a + 0.5) / n) * k),
            );
        out[j * LARG + i] = s / (n * n);
      }
    return out;
  }

  const visto = (p: PontoCorpo | undefined) => !!p && (p.visibility ?? 1) > 0.5;

  /* devolve o motivo para tirar outra foto, ou '' se serve */
  function conferir(
    vista: 'frente' | 'lado',
    pts: PontoCorpo[] | undefined,
    m: Float32Array,
    w: number,
    h: number,
  ) {
    const c = caixa(m, w, h);
    if (!pts || !c) return 'Não achei uma pessoa na foto.';
    if (![0, 11, 12, 23, 24].every(i => visto(pts[i])) || ![27, 28].some(i => visto(pts[i])))
      return 'O corpo precisa aparecer inteiro, da cabeça aos pés.';
    if (c.y0 <= 1 || c.y1 >= h - 2) return 'Afaste o celular: a cabeça ou os pés saíram da foto.';
    if (c.y1 - c.y0 < h * 0.55) return 'Chegue mais perto: o corpo ficou pequeno na foto.';
    const alto = Math.abs(pts[27]!.y - pts[0]!.y) * h;
    const ombros = (Math.abs(pts[11]!.x - pts[12]!.x) * w) / alto;
    if (vista === 'frente') {
      if (ombros < 0.14) return 'Fique de frente para a câmera.';
      const tronco = Math.abs(pts[11]!.x - pts[12]!.x);
      if ([15, 16].some(i => !visto(pts[i]))) return 'Deixe as duas mãos aparecendo.';
      if (Math.abs(pts[15]!.x - pts[16]!.x) < tronco * 1.5)
        return 'Afaste um pouco os braços do corpo.';
    } else if (ombros > 0.11) return 'Vire de lado para a câmera.';
    const inclinado = (pts[23]!.x + pts[24]!.x - pts[11]!.x - pts[12]!.x) / 2;
    if (Math.abs(inclinado * w) > alto * 0.08) return 'Fique reto, com o celular em pé.';
    return '';
  }

  /* diferença entre os lados na panturrilha, na foto de frente. A foto erra uns 4%,
     então só avisa quando é bem maior, e o aviso é só para medir com a fita. */
  function ladosDiferentes(s: Float32Array) {
    const pares: number[] = [];
    for (let y = Math.round(ALT * 0.7); y < ALT * 0.86; y++) {
      const trechos: [number, number][] = [];
      let ini = -1;
      for (let x = 0; x <= LARG; x++) {
        const dentro = x < LARG && s[y * LARG + x]! > 0.5;
        if (dentro && ini < 0) ini = x;
        if (!dentro && ini >= 0) {
          if (x - ini >= 3) trechos.push([ini, x]);
          ini = -1;
        }
      }
      if (trechos.length === 2)
        pares.push(
          (trechos[0]![1] - trechos[0]![0] - (trechos[1]![1] - trechos[1]![0])) /
            ((trechos[0]![1] - trechos[0]![0] + (trechos[1]![1] - trechos[1]![0])) / 2),
        );
    }
    if (pares.length < 6) return false;
    pares.sort((a, b) => a - b);
    return Math.abs(pares[pares.length >> 1]!) > 0.12;
  }

  window.CorpoSilhueta = { recortar, conferir, ladosDiferentes };
})();
