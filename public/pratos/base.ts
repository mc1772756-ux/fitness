/* Desenhos dos pratos: peças pequenas em SVG, uma por ingrediente, montadas em montagem.js.
   Cada peça é desenhada em volta do ponto 0,0, com raio perto de 30. */
window.Pratos = (() => {
  const K = '#0d0f14';
  const n = (v: number) => Math.round(v * 10) / 10;

  /* Sorteio fixo pelo nome: o mesmo prato sai sempre igual. */
  const sorteio = (texto: string) => {
    let s = 7;
    for (const c of texto) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  };

  const traco = (cor = K, w = 2.4) =>
    `stroke="${cor}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const caminho = (d: string, cor: string, extra = traco()) =>
    `<path d="${d}" fill="${cor}" ${extra}/>`;
  const linha = (d: string, cor: string, w = 2) => caminho(d, 'none', traco(cor, w));
  const circ = (x: number, y: number, r: number, cor: string, extra = traco()) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${cor}" ${extra}/>`;
  const oval = (
    x: number,
    y: number,
    a: number,
    b: number,
    cor: string,
    giro = 0,
    extra = traco(),
  ) =>
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${cor}" ${extra}` +
    ` transform="rotate(${n(giro)} ${n(x)} ${n(y)})"/>`;
  const em = (x: number, y: number, conteudo: string, escala = 1, giro = 0) =>
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(giro)}) scale(` +
    `${n(escala * 100) / 100})">` +
    `${conteudo}</g>`;

  /* Posições espalhadas em espiral, para montes de grãos e pedaços. */
  const espalha = (
    qtd: number,
    raio: number,
    r: Sorteio,
    fazer: (x: number, y: number, i: number) => string,
  ) => {
    let s = '';
    for (let i = 0; i < qtd; i++) {
      const a = i * 2.4 + r() * 0.5;
      const d = Math.sqrt((i + 0.5) / qtd) * raio;
      s += fazer(d * Math.cos(a), d * Math.sin(a) * 0.82, i);
    }
    return s;
  };

  /* Monte irregular, base de arroz, purê, cuscuz etc. */
  const monte = (raio: number, cor: string, r: Sorteio, extra = traco()) => {
    const p: Ponto[] = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const d = raio * (0.88 + r() * 0.22);
      p.push([Math.cos(a) * d, Math.sin(a) * d * 0.85]);
    }
    const meio = (a: Ponto, b: Ponto) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`;
    let d = `M${meio(p[8], p[0])}`;
    p.forEach((q, i) => (d += `Q${n(q[0])} ${n(q[1])} ${meio(q, p[(i + 1) % 9])}`));
    return caminho(d + 'Z', cor, extra);
  };

  return { K, n, sorteio, traco, caminho, linha, circ, oval, em, espalha, monte, peca: {} };
})() as ModPratos;
