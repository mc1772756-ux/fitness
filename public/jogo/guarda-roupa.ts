// Guarda-roupa do modo jogo: roupas e acessórios do boneco, liberados pelos treinos.
// Conta os mesmos treinos do jogo (um por dia, até 5 por semana). Dor não dá nem tira nada.
// Só aparece e só veste o boneco com o modo jogo ligado.
(() => {
  // [id, parte, nome, treinos para liberar, cor]
  const ITENS: Roupa[] = [
    ['faixa', 'cabeca', 'Faixa na testa', 1, '#e8432e'],
    ['trilha', 'roupa', 'Roupa Trilha', 3, '#1f7a53'],
    ['munhequeiras', 'pulso', 'Munhequeiras', 5, '#ffc21a'],
    ['laranja', 'tenis', 'Tênis laranja', 8, '#f06a1d'],
    ['bone', 'cabeca', 'Boné', 12, '#2563c9'],
    ['aurora', 'roupa', 'Roupa Aurora', 16, '#6d3fc4'],
    ['meias', 'meia', 'Meias de cano alto', 20, '#f3f4f6'],
    ['medalha', 'peito', 'Medalha do Mirante', 24, '#f2b705'],
    ['dourado', 'tenis', 'Tênis dourado', 32, '#d9a400'],
    ['lenda', 'roupa', 'Roupa Lenda', 40, '#8a1538'],
  ];
  const PARTES = [
    ['roupa', 'Roupa', 'Padrão'],
    ['cabeca', 'Cabeça', 'Nada'],
    ['tenis', 'Tênis', 'Padrão'],
    ['pulso', 'Pulsos', 'Nada'],
    ['meia', 'Meias', 'Nada'],
    ['peito', 'Peito', 'Nada'],
  ];
  const item = (id: string) => ITENS.find(i => i[0] === id);
  const liberados = (n: number) => ITENS.filter(i => n >= i[3]);
  const proximo = (n: number) => ITENS.find(i => i[3] > n) ?? null;
  // liberados entre um número de treinos e outro
  const novos = (antes: number, depois: number) =>
    ITENS.filter(i => i[3] > antes && i[3] <= depois);

  // o que o boneco veste: só o que está liberado, um item por parte
  function vestido(veste: Record<string, string> | undefined, n: number) {
    const r: Record<string, Roupa> = {};
    for (const [parte] of PARTES) {
      const i = item(veste?.[parte]!);
      if (i && i[1] === parte && n >= i[3]) r[parte] = i;
    }
    return r;
  }

  let usando: Record<string, Roupa> = {};

  /* ---------- Desenho ---------- */
  const K = 'var(--k)';
  const n1 = (v: number) => v.toFixed(1);
  const linha = (pts: Ponto2D[]) => pts.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L');
  const area = (pts: Ponto2D[], cor: string | number, w = 0.8) =>
    `<path d="M${linha(pts)}Z" fill="${cor}" stroke="${K}" ` +
    `stroke-width="${w}" stroke-linejoin="round"/>`;

  // contorno convexo de um grupo de pontos
  function casco(pts: Ponto2D[]) {
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const giro = (o: number[], a: number[], b: number[]) =>
      (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const metade = (lista: Ponto2D[]) => {
      const h: Ponto2D[] = [];
      for (const q of lista) {
        while (h.length > 1 && giro(h.at(-2)!, h.at(-1)!, q) <= 0) h.pop();
        h.push(q);
      }
      h.pop();
      return h;
    };
    return [...metade(p), ...metade([...p].reverse())];
  }

  // o: {por, tela, cab, olha, co, d}
  function cabeca({
    por,
    tela,
    cab,
    olha,
    co,
    d,
  }: {
    por: PorDesenho;
    tela: (p: Ponto3D) => Ponto2D;
    cab: (s: number, f: number, l: number) => Ponto3D;
    olha: number;
    co: number;
    d: number;
  }) {
    const i = usando.cabeca;
    if (!i) return;
    const cor = i[4];
    // volta na cabeça: ângulo 0 = testa
    const volta = (s: number, raio: number, t: number) =>
      tela(cab(s, 0.4 + raio * Math.cos(t), raio * Math.sin(t)));
    const centro = Math.atan2(co, olha);
    const arco = (s: number, raio: number, meio: number, abre: number) =>
      Array.from({ length: 13 }, (_, k) => volta(s, raio, meio - abre + (k * abre) / 6));
    if (i[0] === 'faixa') {
      const cima = arco(6.4, 7.3, centro, 1.7);
      const baixo = arco(3.8, 7.4, centro, 1.7).reverse();
      por(d + 0.3, area([...cima, ...baixo], cor));
      return;
    }
    const todos = [];
    for (let k = 0; k < 16; k++) {
      const t = (k * Math.PI) / 8;
      todos.push(volta(5.6, 7.7, t), volta(9, 6.4, t));
    }
    todos.push(tela(cab(11.6, 0.4, 0)));
    por(d + 0.3, area(casco(todos), cor));
    // aba: na frente; de costas fica atrás da cabeça
    const aba = [...arco(5.8, 7.6, 0, 0.9), ...arco(5.2, 12.4, 0, 0.55).reverse()];
    por(olha > -0.3 ? d + 0.35 : d - 0.4, area(aba, cor));
  }

  // faixa em volta de um membro, de "de" até "ate" entre os pontos 3D A e B
  function anel(
    por: PorDesenho,
    cam: Parameters<typeof Forma.tubo>[0],
    A: Ponto3D,
    B: Ponto3D,
    de: number,
    ate: number,
    raio: number,
    cor: string | number,
    d: number,
  ) {
    const em = (u: number) => [0, 1, 2].map(j => lerp(A[j], B[j], u));
    const t = Forma.tubo(cam, em(de), em(ate), [
      [0, raio, raio, raio],
      [1, raio, raio, raio],
    ]);
    por(d, `<path d="${t.contorno(0.2)}" fill="${cor}" stroke="${K}" stroke-width=".9"/>`);
  }

  // o: {por, cam, joelho, tornozelo, d, mas}
  function perna({
    por,
    cam,
    joelho,
    tornozelo,
    d,
    mas,
  }: {
    por: PorDesenho;
    cam: Parameters<typeof Forma.tubo>[0];
    joelho: Ponto3D;
    tornozelo: Ponto3D;
    d: number;
    mas: boolean;
  }) {
    const i = usando.meia;
    if (i) anel(por, cam, joelho, tornozelo, 0.62, 0.97, mas ? 3 : 2.7, i[4], d + 0.02);
  }

  // o: {por, cam, cotovelo, mao, d, mas}
  function braco({
    por,
    cam,
    cotovelo,
    mao,
    d,
    mas,
  }: {
    por: PorDesenho;
    cam: Parameters<typeof Forma.tubo>[0];
    cotovelo: Ponto3D;
    mao: Ponto3D;
    d: number;
    mas: boolean;
  }) {
    const i = usando.pulso;
    if (i) anel(por, cam, cotovelo, mao, 0.76, 0.95, mas ? 2.5 : 2.2, i[4], d + 0.02);
  }

  // o: {por, t (tubo do tronco), d}
  function peito({ por, t, d }: { por: PorDesenho; t: ReturnType<typeof Forma.tubo>; d: number }) {
    const i = usando.peito;
    if (!i || t.vista(0) < -0.1) return;
    const m = t.ponto(0.66, 0, 1.12);
    const fita = [t.ponto(0.96, -38, 1.06), m, t.ponto(0.96, 38, 1.06)];
    por(
      d + 0.01,
      `<path d="M${linha(fita)}" fill="none" stroke="#e8432e" stroke-width="1.6"/>` +
        `<circle cx="${n1(m[0])}" cy="${n1(m[1])}" r="3" fill="${i[4]}" ` +
        `stroke="${K}" stroke-width=".9"/>`,
    );
  }

  // cores de roupa e tênis: variáveis que o desenho do boneco já usa
  function cores() {
    const raiz = document.documentElement.style;
    const { roupa, tenis } = usando;
    const poe = (v: string, c: string | undefined) =>
      c ? raiz.setProperty(v, c) : raiz.removeProperty(v);
    poe('--roupa', roupa?.[4]);
    poe('--roupa2', roupa && `color-mix(in srgb, ${roupa[4]}, #000 35%)`);
    poe('--tenis', tenis?.[4]);
  }

  const redesenhar = () => {
    if (typeof pintaFig === 'function') {
      document.querySelectorAll('svg[data-fig]').forEach(pintaFig);
    }
  };

  /* ---------- Tela ---------- */
  let ultimo = '';
  let chaveAntes = '';
  let estado: PedidoGuarda | null = null;

  function caixaNaTela() {
    let caixa = document.getElementById('guarda');
    if (caixa) return caixa;
    const antes = document.getElementById('historia') ?? document.getElementById('jogo');
    if (!antes) return null;
    caixa = document.createElement('section');
    caixa.id = 'guarda';
    caixa.className = 'b';
    antes.after(caixa);
    caixa.addEventListener('change', e => {
      if (!estado || !e.target!.name?.startsWith('veste-')) return;
      estado.vestir(e.target!.name.slice(6), e.target!.value);
    });
    return caixa;
  }

  // o: {ligado, lista (treinos que contam), veste, vestir(parte, id)}
  function pintar(o: PedidoGuarda) {
    estado = o;
    const n = o.lista.length;
    usando = o.ligado ? vestido(o.veste, n) : {};
    cores();
    const chave = Object.values(usando)
      .map(i => i[0])
      .join();
    if (chave !== chaveAntes) {
      chaveAntes = chave;
      redesenhar();
    }
    const caixa = caixaNaTela();
    if (!caixa) return;
    caixa.hidden = !o.ligado;
    if (!o.ligado) {
      caixa.innerHTML = ultimo = '';
      return;
    }
    const p = proximo(n);
    const falta = p ? p[3] - n : 0;
    const grupos = PARTES.map(([parte, titulo, nada]) => {
      const tem = liberados(n).filter(i => i[1] === parte);
      if (!tem.length) return '';
      const opcao = (
        id: string | string | number,
        nome: string | string | number,
        cor?: string | number,
      ) =>
        `<label><input type="radio" name="veste-${parte}" value="${id}"` +
        `${(usando[parte]?.[0] ?? '') === id ? ' checked' : ''}><span>` +
        (cor ? `<i class="amostra" style="background:${cor}"></i>` : '') +
        `${nome}</span></label>`;
      return (
        `<p class="lab" style="margin-top:10px">${titulo}</p>` +
        `<div class="chips" role="radiogroup" aria-label="${titulo}">` +
        opcao('', nada) +
        tem.map(i => opcao(i[0], i[2], i[4])).join('') +
        '</div>'
      );
    }).join('');
    const trancados = ITENS.filter(i => i[3] > n)
      .map(i => `<li>🔒 ${i[2]}: ${i[3]} treinos</li>`)
      .join('');
    const html =
      '<h2>Guarda-roupa do boneco</h2>' +
      (p
        ? `<p class="dim">Próximo: <b>${p[2]}</b>, ` +
          `${falta === 1 ? 'falta 1 treino' : `faltam ${falta} treinos`}.</p>`
        : '<p class="dim">Tudo liberado.</p>') +
      (grupos || '<p>O primeiro treino libera a faixa na testa.</p>') +
      (trancados
        ? '<details style="margin-top:12px"><summary>Ainda trancados</summary>' +
          `<ul style="list-style:none;padding:0">${trancados}</ul></details>`
        : '');
    if (html === ultimo) return;
    const foco = (caixa.contains(document.activeElement) &&
      document.activeElement) as HTMLInputElement | null;
    const volta = foco?.name && `[name="${foco.name}"][value="${foco.value}"]`;
    caixa.innerHTML = ultimo = html;
    if (volta) caixa.querySelector(volta)?.focus();
  }

  // Tela de fim de treino (public/design/fim.js): mostra o que este treino liberou
  globalThis.document?.addEventListener('passo:fim', e => {
    const alvo = document.getElementById('fimExtra');
    document.getElementById('fimRoupa')?.remove();
    if (!alvo || !estado?.ligado || !e.detail?.date) return;
    const com = estado.lista;
    const sem = com.filter(t => t.date !== e.detail.date);
    const lib = novos(sem.length, com.length);
    if (!lib.length) return;
    const bloco = document.createElement('div');
    bloco.id = 'fimRoupa';
    bloco.className = 'note';
    bloco.innerHTML =
      '<h3>Liberado para o boneco</h3>' +
      `<p>${lib.map(i => i[2]).join(', ')}. Vista no guarda-roupa.</p>`;
    alvo.append(bloco);
  });

  const agora = () => usando;
  globalThis.Guarda = { ITENS, PARTES, liberados, proximo, novos, vestido, pintar, usando: agora };
  globalThis.Enfeites = { cabeca, perna, braco, peito };
})();
