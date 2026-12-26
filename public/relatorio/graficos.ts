// Desenha os gráficos com uma "caneta" (tela em SVG ou PDF). Sem biblioteca.
(() => {
  const curto = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

  // Área do gráfico: margem à esquerda para os valores, embaixo para os dias.
  function area(p: Caneta, larg: number, alt: number, min: number, max: number, dias: number) {
    const x0 = 34,
      x1 = larg - 8,
      y0 = 8,
      y1 = alt - 18;
    const x = (d: number) => x0 + ((d - 0.5) / dias) * (x1 - x0);
    const y = (v: number) => y1 - ((v - min) / (max - min || 1)) * (y1 - y0);
    for (const v of [min, (min + max) / 2, max]) {
      p.linha(x0, y(v), x1, y(v), { fraca: true });
      p.texto(x0 - 4, y(v) + 3, curto(v), { tam: 9, ancora: 'fim' });
    }
    for (const d of [1, 8, 15, 22, dias])
      p.texto(x(d), alt - 5, String(d), { tam: 9, ancora: 'meio' });
    return { x, y, x0, x1, passo: (x1 - x0) / dias };
  }

  // series: [{ pontos: [[dia, valor]], tracejada }]
  function linhas(p: Caneta, larg: number, alt: number, series: SerieGrafico[], dias: number) {
    const todos = series.flatMap(s => s.pontos.map(q => q[1]));
    const folga = Math.max((Math.max(...todos) - Math.min(...todos)) * 0.15, 1);
    const min = Math.floor(Math.min(...todos) - folga),
      max = Math.ceil(Math.max(...todos) + folga);
    const a = area(p, larg, alt, min, max, dias);
    for (const s of series) {
      s.pontos.forEach(([d, v], i) => {
        const antes = s.pontos[i - 1];
        if (antes)
          p.linha(a.x(antes[0]), a.y(antes[1]), a.x(d), a.y(v), { tracejada: s.tracejada });
        p.barra(a.x(d) - 2, a.y(v) - 2, 4, 4);
      });
    }
  }

  function barras(
    p: Caneta,
    larg: number,
    alt: number,
    pontos: Ponto[],
    dias: number,
    meta?: number,
  ) {
    const maior = Math.max(...pontos.map(q => q[1]), meta || 0);
    const max = Math.ceil((maior * 1.1) / 10) * 10 || 10;
    const a = area(p, larg, alt, 0, max, dias);
    const l = Math.max(a.passo - 2, 2);
    for (const [d, v] of pontos) p.barra(a.x(d) - l / 2, a.y(v), l, a.y(0) - a.y(v));
    if (meta) p.linha(a.x0, a.y(meta), a.x1, a.y(meta), { tracejada: true });
  }

  globalThis.RelGraficos = { linhas, barras, curto };
})();
