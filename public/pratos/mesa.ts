/* Estilo "Mesa de verdade": madeira, louça de cerâmica, luz e sombra. */
(() => {
  const P = window.Pratos;
  const { K, n } = P;

  const parada = (ponto: number, cor: string, opaco = 1) =>
    `<stop offset="${ponto}" stop-color="${cor}" stop-opacity="${opaco}"/>`;
  const radial = (id: string, cx: number, cy: number, raio: number, paradas: string) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${raio}">${paradas}</radialGradient>`;
  const filtro = (id: string, conteudo: string) =>
    `<filter id="${id}" x="-30%" y="-30%" width="170%" height="170%"` +
    ` color-interpolation-filters="sRGB">${conteudo}</filter>`;
  const sombra = (dx: number, dy: number, borrao: number, forca: number) =>
    `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${borrao}" flood-opacity="${forca}"/>`;
  const luz = (elevacao: number) => `<feDistantLight azimuth="235" elevation="${elevacao}"/>`;
  const canal = (c: string) => `<feFunc${c} type="linear" slope=".5" intercept=".75"/>`;

  /* Volume da comida: relevo pela borda, brilho, grão fino e sombra na louça. */
  const volume =
    '<feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="alto"/>' +
    '<feDiffuseLighting in="alto" surfaceScale="4" diffuseConstant="1.18"' +
    ` lighting-color="#fff6e8" result="dif">${luz(52)}</feDiffuseLighting>` +
    '<feComposite in="SourceGraphic" in2="dif" operator="arithmetic" k1=".62" k2=".45"' +
    ' result="som"/>' +
    '<feSpecularLighting in="alto" surfaceScale="5" specularConstant=".4"' +
    ` specularExponent="22" result="esp">${luz(48)}</feSpecularLighting>` +
    '<feComposite in="esp" in2="SourceAlpha" operator="in" result="brilho"/>' +
    '<feComposite in="som" in2="brilho" operator="arithmetic" k2="1" k3=".8" result="luzido"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4"/>' +
    '<feColorMatrix type="saturate" values="0"/>' +
    `<feComponentTransfer>${canal('R')}${canal('G')}${canal('B')}` +
    '<feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>' +
    '<feComposite in2="SourceAlpha" operator="in" result="grao"/>' +
    '<feBlend in="grao" in2="luzido" mode="multiply" result="final"/>' +
    '<feDropShadow in="SourceAlpha" dx="3" dy="5" stdDeviation="3" flood-opacity=".4"' +
    ' result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="final"/></feMerge>';

  const defs =
    radial(
      'pratos-luz',
      0.25,
      0.15,
      1,
      parada(0, '#ffd9a0', 0.35) + parada(0.55, '#000', 0) + parada(1, '#000', 0.5),
    ) +
    radial(
      'pratos-louca',
      0.35,
      0.3,
      0.8,
      parada(0, '#fff') + parada(0.75, '#f1ebe1') + parada(1, '#c9c0b2'),
    ) +
    radial(
      'pratos-centro',
      0.62,
      0.68,
      0.75,
      parada(0, '#fffdf8') + parada(0.8, '#eee7da') + parada(1, '#d8cfc0'),
    ) +
    filtro('pratos-apoio', sombra(7, 10, 7, 0.55)) +
    filtro('pratos-volume', volume);

  /* Os filtros entram na página uma vez só e servem para todos os desenhos. */
  document.body.insertAdjacentHTML(
    'beforeend',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
      `<defs>${defs}</defs></svg>`,
  );

  const veios = Array.from({ length: 26 }, (_, i) => {
    const y = -100 + i * 8;
    const d = `M-110 ${y}q55 ${(i % 5) - 2} 110 ${(i % 3) * 2 - 2}t110 ${(i % 4) - 2}`;
    const cor = i % 3 ? '#4a2a16' : '#8a5a34';
    return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${n(1 + (i % 3) * 0.6)}"/>`;
  }).join('');
  const tudo = 'x="-110" y="-100" width="220" height="200"';
  const madeira =
    `<rect ${tudo} fill="#6b4226"/><g opacity=".55">${veios}</g>` +
    '<path d="M-37-100v200M48-100v200" stroke="#2c170b" stroke-width="1.5" opacity=".6"/>' +
    `<rect ${tudo} fill="url(#pratos-luz)"/>`;

  const reflexo =
    '<path d="M-72-30A78 78 0 0 1-24-76" fill="none" stroke="#fff" stroke-width="3"' +
    ' stroke-linecap="round" opacity=".9"/>';
  const apoiado = (forma: string) => `<g filter="url(#pratos-apoio)">${forma}</g>`;
  const louca = (raio: number) =>
    apoiado(`<circle r="${raio}" fill="url(#pratos-louca)"/>`) + reflexo;
  const centro = (cor = 'url(#pratos-centro)') =>
    `<circle r="68" fill="${cor}" stroke="#b9b0a2" stroke-width="1.2"/>`;

  /* Troca o contorno preto por uma borda fina no tom da própria peça. */
  const tom = (hex: string) => {
    const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
    /* Peça muito clara (arroz, ovo) ganha borda suave, para não parecer pedra. */
    const claro = parseInt(h.slice(3, 5), 16) > 225;
    const parte = (i: number) =>
      Math.round(parseInt(h.slice(i, i + 2), 16) * (claro ? 0.88 : 0.62))
        .toString(16)
        .padStart(2, '0');
    return `#${parte(1)}${parte(3)}${parte(5)}`;
  };
  const contorno = new RegExp(`fill="([^"]+)" stroke="${K}" stroke-width="[\\d.]+"`, 'g');
  const suave = (svg: string) =>
    svg.replace(contorno, (tudoIgual: string, cor: string) =>
      cor.startsWith('#')
        ? `fill="${cor}" stroke="${tom(cor)}" stroke-width="1"`
        : tudoIgual.replace(K, '#3a2a1a'),
    );
  const comida = (svg: string) => `<g filter="url(#pratos-volume)">${suave(svg)}</g>`;

  P.mesa = { madeira, louca, centro, apoiado, comida, suave };
})();
