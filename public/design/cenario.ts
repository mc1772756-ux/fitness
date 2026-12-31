// Cenários do treino: academia, praia ou parque, com a luz da hora do dia.
// Cada cenário é um desenho SVG parado, usado como fundo da figura (pinta uma vez, sem animação).
(() => {
  const NOMES: Record<string, string> = {
    auto: 'Automático',
    academia: 'Academia',
    praia: 'Praia',
    parque: 'Parque',
    nenhum: 'Sem cenário',
  };
  const CURTO: Record<string, string> = { ...NOMES, auto: 'Auto', nenhum: 'Nenhum' };
  // céu (alto, baixo), sol ou lua, chão e verde de cada momento
  interface Luz {
    /** céu: alto e baixo */
    ceu: string[];
    /** sol ou lua, e a altura dele */
    astro: string;
    y: number;
    areia: string;
    grama: string;
    mar: string;
  }
  const LUZ: Record<string, Luz> = {
    manha: {
      ceu: ['#7cc4f0', '#ffe9c7'],
      astro: '#ffd45c',
      y: 120,
      areia: '#eccf98',
      grama: '#79b85a',
      mar: '#3d9fc4',
    },
    tarde: {
      ceu: ['#4aa8ec', '#cdeeff'],
      astro: '#fff1a8',
      y: 60,
      areia: '#f0d49a',
      grama: '#6cb04c',
      mar: '#2b8fc0',
    },
    entardecer: {
      ceu: ['#6b5fb0', '#ffb27a'],
      astro: '#ff8a3d',
      y: 190,
      areia: '#d9a877',
      grama: '#5f8f4c',
      mar: '#4a6fa8',
    },
    noite: {
      ceu: ['#3b4a80', '#8391c2'],
      astro: '#f4f6ff',
      y: 70,
      areia: '#a99a86',
      grama: '#547a5e',
      mar: '#40609a',
    },
  };
  const momentoDe = (h: number) =>
    h >= 5 && h < 11
      ? 'manha'
      : h >= 11 && h < 17
        ? 'tarde'
        : h >= 17 && h < 19
          ? 'entardecer'
          : 'noite';
  const r = (x: number, y: number, w: number, h: number, c: string, extra = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${extra}/>`;
  const o = (x: number, y: number, raio: number, c: string, extra = '') =>
    `<circle cx="${x}" cy="${y}" r="${raio}" fill="${c}"${extra}/>`;
  const p = (d: string, c: string, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`;

  function ceu(l: Luz, noite: boolean) {
    const estrelas = noite
      ? [
          [30, 40],
          [90, 90],
          [150, 30],
          [220, 70],
          [370, 120],
          [260, 25],
          [60, 150],
        ]
          .map(([x, y]) => o(x, y, 2, '#fff'))
          .join('')
      : '';
    return (
      `<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${l.ceu[0]}"/>` +
      `<stop offset="1" stop-color="${l.ceu[1]}"/></linearGradient></defs>` +
      r(0, 0, 400, 260, 'url(#c)') +
      estrelas +
      (noite
        ? p(`M322 ${l.y - 26}a26 26 0 1 1-26 34 21 21 0 0 0 26-34Z`, l.astro)
        : o(320, l.y, 26, l.astro))
    );
  }
  const DESENHO: Record<string, (l: Luz, noite: boolean) => string> = {
    praia: (l: Luz, noite: boolean) =>
      ceu(l, noite) +
      r(0, 205, 400, 50, l.mar) +
      p(
        'M0 222q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0',
        'none',
        ' stroke="#fff" stroke-width="3" opacity=".6"',
      ) +
      p('M0 250Q200 232 400 250V400H0Z', l.areia) +
      // coqueiro na borda esquerda, longe da figura
      p('M34 330Q44 230 66 150l12 3Q58 232 52 330Z', '#8a5a33') +
      p(
        'M70 150q-40-30-68-2 36-8 68 2q-14-44-58-42 34 12 58 42q10-46 52-40-34 10-52 40q38-20 62 8-30-12-62-8',
        '#2f7d4a',
      ) +
      o(68, 158, 8, '#6b4226') +
      // guarda-sol
      r(352, 230, 5, 90, '#e9e9e9') +
      p('M305 238q49-58 98 0Z', '#e2442c') +
      p('M338 238q16-52 32 0Z', '#fff'),
    parque: (l: Luz, noite: boolean) =>
      ceu(l, noite) +
      p('M0 215q70-50 150-12t130-6 120 4v60H0Z', l.grama, ' opacity=".65"') +
      p('M0 250Q200 228 400 250V400H0Z', l.grama) +
      p('M170 248h60l90 152H80Z', l.areia, ' opacity=".8"') +
      [
        [38, 190, 42],
        [372, 182, 48],
        [96, 214, 22],
      ]
        .map(
          ([x, y, t]) =>
            r(x - 4, y, 9, 70, '#7a5230') +
            o(x, y, t, '#2f7d4a') +
            o(x - t * 0.3, y - t * 0.3, t * 0.55, '#3d9459'),
        )
        .join('') +
      // banco e poste
      r(318, 262, 70, 7, '#8a5a33') +
      r(326, 269, 5, 22, '#4a4f59') +
      r(374, 269, 5, 22, '#4a4f59') +
      r(128, 150, 4, 105, '#4a4f59') +
      o(130, 148, 9, noite ? '#ffe58a' : '#d9dee6') +
      (noite ? o(130, 148, 24, '#ffe58a', ' opacity=".25"') : ''),
    academia: (l: Luz, noite: boolean) =>
      r(0, 0, 400, 400, noite ? '#5b6478' : '#c9d2dd') +
      // janela mostra o céu da hora
      `<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${l.ceu[0]}"/>` +
      `<stop offset="1" stop-color="${l.ceu[1]}"/></linearGradient></defs>` +
      [24, 148, 272]
        .map(
          x =>
            r(x, 60, 104, 110, 'url(#c)', ' stroke="#f2f4f7" stroke-width="8"') +
            r(x + 50, 60, 5, 110, '#f2f4f7'),
        )
        .join('') +
      o(326, l.y > 100 ? 140 : 92, 14, l.astro) +
      [70, 200, 330].map(x => r(x - 30, 22, 60, 9, noite ? '#fff3b0' : '#eef1f5')).join('') +
      r(0, 250, 400, 150, noite ? '#3c4252' : '#7d8797') +
      r(0, 250, 400, 7, '#e2442c') +
      // estante de halteres à esquerda e anilhas à direita
      r(8, 232, 92, 6, '#2a303b') +
      r(14, 238, 5, 42, '#2a303b') +
      r(88, 238, 5, 42, '#2a303b') +
      [24, 52, 80]
        .map(
          x =>
            r(x - 9, 222, 18, 8, '#4a5261') +
            o(x - 10, 226, 8, '#2a303b') +
            o(x + 10, 226, 8, '#2a303b'),
        )
        .join('') +
      [
        [358, 262, 26],
        [358, 262, 9],
        [312, 272, 17],
        [312, 272, 6],
      ]
        .map(([x, y, t], i) => o(x, y, t, i % 2 ? '#c9d2dd' : '#2a303b'))
        .join(''),
  };

  const escolha = () => {
    /* sem escolha, o treino fica em cor lisa */
    const v = Design.ler('cenario', 'nenhum');
    return NOMES[v] ? v : 'nenhum';
  };
  function qual(hora: number) {
    const v = escolha();
    if (document.documentElement.hasAttribute('data-contraste') || v == 'nenhum') return null;
    if (v != 'auto') return v;
    if (onde() == 'academia') return 'academia';
    return hora >= 11 && hora < 17 ? 'parque' : 'praia';
  }
  const prontos: Record<string, string> = {};
  function fundo(lugar: string | number, m: string) {
    prontos[lugar + m] ??=
      'url("data:image/svg+xml,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice">` +
          `${DESENHO[lugar](LUZ[m], m == 'noite')}</svg>`,
      ) +
      '")';
    return prontos[lugar + m];
  }
  function vestir() {
    const fig = $('play').querySelector('#pf');
    if (!fig) return;
    const hora = new Date().getHours(),
      lugar = qual(hora),
      m = momentoDe(hora);
    fig.classList.toggle('cenario', !!lugar);
    fig.dataset.cenario = lugar ? `${lugar}-${m}` : '';
    fig.style.backgroundImage = lugar ? fundo(lugar, m) : '';
    let botao = $('play').querySelector('#cen');
    if (!botao) {
      botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'link';
      botao.id = 'cen';
      botao.onclick = () => {
        const lista = Object.keys(NOMES);
        trocar(lista[(lista.indexOf(escolha()) + 1) % lista.length]);
      };
      $('play').querySelector('#quit')?.before(botao);
    }
    botao.innerHTML = `<span>Cenário: </span>${CURTO[escolha()]}`;
    botao.setAttribute('aria-label', `Cenário: ${NOMES[escolha()]}. Toque para trocar.`);
  }
  function trocar(v: string) {
    Design.gravar('cenario', v);
    const marcado = sec.querySelector(`input[value="${v}"]`);
    if (marcado) marcado.checked = true;
    vestir();
  }

  const sec = document.createElement('section');
  sec.style.paddingBottom = '28px';
  sec.id = 'cenarioS';
  sec.innerHTML =
    '<h2>Cenário do treino</h2><div class="chips" role="radiogroup" aria-label="Cenário do treino">' +
    Object.entries(NOMES)
      .map(
        ([v, n]) =>
          `<label><input type="radio" name="cenario" value="${v}"${v == escolha() ? ' checked' : ''}` +
          `><span>${n}</span></label>`,
      )
      .join('') +
    '</div>';
  $('cor').closest('section')!.before(sec);
  sec.addEventListener('change', e => trocar(e.target!.value));

  new MutationObserver(vestir).observe($('play'), { childList: true });
})();
