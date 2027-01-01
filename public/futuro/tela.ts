/* "E se eu…": escolher a mudança e ver a faixa provável daqui a 3 meses. */
(() => {
  const DIAS = 91,
    CHAVE = 'passo-prato-futuro',
    MIN = 45;
  /* por unidade: lata de refrigerante, copo de suco e lata de cerveja */
  const BEBIDAS = [
    ['refri', 'Refrigerante', 'latas', 119, /^Refrigerante (?!zero)|^Guaraná Jesus/],
    ['suco', 'Suco adoçado', 'copos', 100, /^(Suco|Néctar|Outro suco|Caldo de cana)/],
    ['alcool', 'Álcool', 'latas de cerveja', 144, /^Cerveja/],
  ] as const;
  const NOMES = { 2: 'duas', 3: 'três' };

  /* treinos e caminhada como hoje; a bebida parte do que foi anotado nas últimas 4 semanas */
  let m: Mudanca;

  const anotadas = (re: RegExp) => {
    const desde = Compra.mais(today(), -28);
    const n = Object.values(docs).filter(
      v =>
        v.type == 'meal' &&
        v.date! > desde &&
        v.bebida &&
        re.test((v.items as ItemRefeicao[])[0]?.n || ''),
    ).length;
    return Math.round(n / 4);
  };

  const inicial = (): Mudanca => ({
    vezes: pf().dias.length,
    caminhar: 0,
    hoje: Object.fromEntries(BEBIDAS.map(([id, , , , re]) => [id, anotadas(re)])),
    depois: {},
  });

  /* quem não vê número de peso: só treinos */
  function semPeso(p = pf()) {
    return !!(
      p.nums == 'nao' ||
      p.care.d.gest ||
      p.care.d.renal ||
      !!p.care.noGoal ||
      p.care.noDef ||
      +p.idade < 18 ||
      !+p.peso ||
      imc(p) < 18.5
    );
  }

  /* saúde por responder ou treino bloqueado: nada é simulado */
  const travado = () => !!(pf().care.block || pf().pend);

  const tipo = (k: 'forca' | 'caminhada', min: number) =>
    Energia.kcal(Energia.met(k, pf()), +pf().peso, min);

  /* kcal por dia a menos, em partes, para dizer o que mais pesa */
  function partes(x: Mudanca): [string, number][] {
    const bebida = BEBIDAS.map(([id, nome, , kcal]): [string, number] => [
      nome,
      (((x.hoje[id] || 0) - (x.depois[id] ?? x.hoje[id] ?? 0)) * kcal) / 7,
    ]);
    return [
      ...bebida,
      ['Treinos', ((x.vezes - pf().dias.length) * tipo('forca', MIN)) / 7],
      ['Caminhada', tipo('caminhada', x.caminhar)],
    ];
  }

  const menos = (x: Mudanca) => partes(x).reduce((s, [, v]) => s + v, 0);

  function cargas(x: Mudanca) {
    const vezes = x.vezes / (pf().dias.length || x.vezes);
    const porId: Record<string, { date: string; kg: number }[]> = {};
    for (const v of Object.values(docs))
      if (v.type == 'carga' && +v.kg! > 0)
        (porId[v.id!] ||= []).push({ date: v.date!, kg: +v.kg! });
    const [melhor] = Object.entries(porId)
      .filter(([id]) => EX[id])
      .map(([id, l]) => ({
        id,
        n: l.length,
        f: window.FuturoConta.forca(
          l.sort((a, b) => a.date.localeCompare(b.date)),
          today(),
          DIAS,
          vezes,
        ),
      }))
      .filter(c => c.f)
      .sort((a, b) => b.n - a.n);
    return melhor || null;
  }

  function plano(vezes: number) {
    const dias = pf().dias.map(Number);
    if (vezes == dias.length) return dias;
    return window.Futuro.escolher(dias, window.Futuro.chances(docs, today(), dias), vezes);
  }

  function previsao(x: Mudanca) {
    const ritmo = Energia.ritmo(Energia.pesagens(docs, today())),
      atual = +pf().peso;
    return { atual, ritmo, em: (d: number) => window.FuturoConta.peso(menos(x), d, atual, ritmo) };
  }

  const kg = (n: number) => (Math.round(n * 2) / 2).toLocaleString('pt-BR');

  function grafico(pv: ReturnType<typeof previsao>) {
    const D = [...Array(14)].map((_, i) => i * 7),
      v = D.map(d => ({ d, ...pv.em(d) }));
    const alto = Math.ceil(Math.max(0, ...v.map(p => p.ate)) + 0.3),
      baixo = Math.floor(Math.min(0, ...v.map(p => p.de)) - 0.3);
    const W = 354,
      H = 180,
      x = (d: number) => 8 + (d / DIAS) * (W - 76),
      y = (k: number) => 12 + ((alto - k) / (alto - baixo)) * (H - 42),
      pontos = (l: [number, number][]) =>
        l.map(([a, b]) => `${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(' ');
    const linhas = [...Array(alto - baixo + 1)]
      .map((_, i) => baixo + i)
      .filter((_, i, l) => i % Math.ceil(l.length / 5) == 0)
      .map(k => {
        const rotulo =
          pv.ritmo === null ? `${k > 0 ? '+' : ''}${k} kg` : `${Math.round(pv.atual + k)} kg`;
        return (
          `<line x1="8" x2="${W - 68}" y1="${y(k)}" y2="${y(k)}" stroke="currentColor" ` +
          `stroke-opacity=".2"/><text x="${W - 60}" y="${y(k) + 5}">${rotulo}</text>`
        );
      });
    const area = [
      ...v.map((p): [number, number] => [p.d, p.ate]),
      ...v.map((p): [number, number] => [p.d, p.de]).reverse(),
    ];
    return (
      `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" ` +
      `aria-label="Faixa provável de peso em 3 meses" fill="currentColor" font-size="14">` +
      linhas.join('') +
      `<polygon points="${pontos(area)}" fill="var(--field)" fill-opacity=".6"/>` +
      `<polyline points="${pontos(v.map(p => [p.d, p.meio]))}" fill="none" ` +
      `stroke="currentColor" stroke-width="2.5"/><circle cx="8" cy="${y(0)}" r="5"/>` +
      `<text x="8" y="${H - 6}">Hoje</text><text x="${x(DIAS)}" y="${H - 6}" ` +
      `text-anchor="end">3 meses</text></svg>`
    );
  }

  /* a previsão de 4 semanas atrás, comparada com a pesagem de agora */
  function conferencia() {
    const a = Guardado.lerJson<PrevisaoGuardada | null>(CHAVE, null);
    if (!a || today() < Compra.mais(a.dia, 28)) return '';
    const real = Energia.pesagens(docs, today())
      .filter(([d]) => d >= Compra.mais(a.dia, 25) && d <= Compra.mais(a.dia, 35))
      .at(-1);
    if (!real) return '';
    const dentro = real[1] >= a.de && real[1] <= a.ate;
    return (
      `<div class="linha"><b>A previsão de antes</b><span>Era entre ${kg(a.de)} e ${kg(a.ate)} kg. ` +
      `Você pesou ${real[1].toLocaleString('pt-BR')} kg: ${dentro ? 'dentro' : 'fora'} da faixa.` +
      `${dentro ? '' : ' A próxima parte do seu ritmo real.'}</span></div>`
    );
  }

  function guardar(x: Mudanca) {
    const pv = previsao(x);
    const a = Guardado.lerJson<PrevisaoGuardada | null>(CHAVE, null);
    /* uma previsão por vez: a nova só entra depois da conferência da antiga */
    if (pv.ritmo === null || (a && today() < Compra.mais(a.dia, 35))) return;
    const f = pv.em(28);
    Guardado.gravarJson(CHAVE, { dia: today(), de: pv.atual + f.de, ate: pv.atual + f.ate });
  }

  const pilulas = (grupo: string, lista: [number, string][], atual: number) =>
    `<div class="pil" role="group">` +
    lista
      .map(
        ([v, t]) =>
          `<button type="button" data-g="${grupo}" data-v="${v}" ` +
          `aria-pressed="${v == atual}">${t}</button>`,
      )
      .join('') +
    `</div>`;

  function perguntas() {
    const hoje = pf().dias.length;
    const treinos = pilulas(
      'vezes',
      [2, 3, 4, 5].map(n => [n, n == hoje ? `${n}, hoje` : `${n}`]),
      m.vezes,
    );
    let corpo = `<h2>Treinar por semana</h2>${treinos}`;
    if (!semPeso()) {
      corpo += BEBIDAS.map(([id, nome, unidade]) => {
        const agora = m.hoje[id] || 0;
        const opcoes = [...new Set([0, 1, 3, 5, 7, 10, 14, agora])].sort((a, b) => a - b);
        const passar = agora
          ? pilulas(
              id,
              [
                [agora, 'Como hoje'],
                [Math.floor(agora / 2), 'Metade'],
                [0, 'Nenhum'],
              ],
              m.depois[id] ?? agora,
            )
          : '';
        return (
          `<details${agora ? ' open' : ''}><summary>${nome}</summary>` +
          `<label>Hoje, ${unidade} por semana<select data-hoje="${id}">` +
          opcoes.map(n => `<option${n == agora ? ' selected' : ''}>${n}</option>`).join('') +
          `</select></label>${passar}</details>`
        );
      }).join('');
      corpo +=
        `<h2>Caminhar a mais por dia</h2>` +
        pilulas(
          'caminhar',
          [
            [0, 'Como hoje'],
            [15, '+15 min'],
            [30, '+30 min'],
          ],
          m.caminhar,
        );
    }
    return (
      topo('<p class="num">E se eu…</p>') +
      `<div class="corpo">${corpo}<button type="button" class="btn" data-ver>` +
      `Ver daqui a 3 meses</button></div>`
    );
  }

  function frase(x: Mudanca) {
    const l = [
      x.vezes != pf().dias.length ? `com ${x.vezes} treinos por semana` : '',
      ...BEBIDAS.map(([id, nome]) => {
        const d = x.depois[id];
        if (d === undefined || d >= (x.hoje[id] || 0)) return '';
        return d ? `com menos ${nome.toLowerCase()}` : `sem ${nome.toLowerCase()}`;
      }),
      x.caminhar ? `caminhando ${x.caminhar} minutos a mais` : '',
    ].filter(Boolean);
    const t = l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] || 'como hoje';
    return t.charAt(0).toUpperCase() + t.slice(1) + '.';
  }

  function resultado() {
    const linha = (t: string, d: string) => `<div class="linha"><b>${t}</b><span>${d}</span></div>`;
    let alto = '<p class="num">Daqui a 3 meses</p>',
      corpo = '';
    if (!semPeso()) {
      const pv = previsao(m),
        f = pv.em(DIAS);
      if (pv.ritmo !== null)
        alto =
          `<p class="rot">Em 3 meses, peso entre</p>` +
          `<p class="num">${kg(pv.atual + f.de)} e ${kg(pv.atual + f.ate)}<small>kg</small></p>`;
      else {
        const a = window.FuturoConta.peso(menos(m), DIAS, pv.atual, null);
        const ganho = menos(m) < 0,
          maior = Math.abs(ganho ? a.ate : a.de);
        alto =
          `<p class="rot">Em 3 meses, comparado a seguir igual</p>` +
          `<p class="num">0 a ${kg(maior)}<small>kg a ${ganho ? 'mais' : 'menos'}</small></p>`;
        if (!menos(m)) alto = '<p class="num">Peso como hoje</p>';
      }
      corpo = grafico(pv) + `<p>${frase(m)}</p>` + conferencia();
      guardar(m);
    } else corpo = `<p>${frase(m)}</p>`;
    const c = cargas(m);
    corpo += c
      ? linha(
          esc(EX[c.id].n),
          `Hoje, ${c.f!.hoje.toLocaleString('pt-BR')} kg. Pelo seu ritmo, ` +
            (Math.round(c.f!.ate) > c.f!.hoje
              ? `entre ${Math.round(c.f!.de)} e ${Math.round(c.f!.ate)} kg.`
              : 'deve ficar perto disso.'),
        )
      : linha('Força', 'Anote a carga 6 vezes em 4 semanas para eu estimar.');
    const p = partes(m).filter(([, v]) => v > 0),
      total = p.reduce((s, [, v]) => s + v, 0);
    if (!semPeso() && p.length > 1) {
      const [nome, v] = p.sort((a, b) => b[1] - a[1])[0];
      corpo += linha('O que mais pesa', `${nome}: ${Math.round((v / total) * 100)}% da mudança.`);
    }
    if (m.vezes != pf().dias.length)
      corpo +=
        `<button type="button" class="btn" data-comecar>Começar com ` +
        `${NOMES[m.vezes as 2] || m.vezes} treinos</button>`;
    corpo +=
      `<p class="dim small">Estimativa, não promessa.` +
      `${semPeso() ? '' : ' Fica mais certa com pesagens.'}</p>`;
    return topo(alto) + `<div class="corpo">${corpo}</div>`;
  }

  const topo = (miolo: string) =>
    `<div class="alto"><button type="button" class="volta" data-volta>‹ Seu futuro</button>` +
    `${miolo}</div>`;

  let vendo = false;
  function caixa() {
    let d = document.querySelector<HTMLDialogElement>('#futuro');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'futuro';
    d.setAttribute('aria-label', 'Seu futuro');
    d.addEventListener('click', clique);
    d.addEventListener('change', e => {
      const s = e.target as HTMLSelectElement;
      const id = s.dataset.hoje;
      if (!id) return;
      m.hoje[id] = +s.value;
      delete m.depois[id];
      pintar();
    });
    addEventListener('hashchange', () => d!.close());
    document.body.append(d);
    return d;
  }

  function pintar() {
    const d = caixa(),
      abertas = [...d.querySelectorAll('details')].map(x => x.open);
    d.innerHTML = vendo ? resultado() : perguntas();
    d.querySelectorAll('details').forEach((x, i) => (x.open ||= !!abertas[i]));
  }

  function clique(e: Event) {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    const { g, v } = b.dataset;
    if (g == 'vezes' || g == 'caminhar') m[g as 'vezes' | 'caminhar'] = +v!;
    else if (g) m.depois[g] = +v!;
    else if (b.dataset.ver !== undefined) vendo = true;
    else if (b.dataset.comecar !== undefined) return comecar();
    else if (b.dataset.volta !== undefined) {
      if (!vendo) return caixa().close();
      vendo = false;
    } else return;
    pintar();
    if (!g) caixa().scrollTop = 0;
  }

  function comecar() {
    if (!ready()) return;
    const dias = plano(m.vezes),
      antes = prof!.dias,
      novos = (typeof antes?.[0] == 'string' ? dias.map(String) : dias) as typeof antes;
    save('perfil', { ...prof!, dias: novos });
    caixa().close();
    toast('Dias de treino trocados.', 'Desfazer', () => save('perfil', { ...prof!, dias: antes }));
  }

  /* `pedido`: o que veio da frase na lupa; com ele, já mostra o resultado */
  function abrir(pedido?: PedidoMudanca) {
    if (!ready() || travado()) return;
    m = inicial();
    if (pedido?.vezes) m.vezes = pedido.vezes;
    if (pedido?.caminhar && !semPeso()) m.caminhar = pedido.caminhar;
    for (const [id, quanto] of Object.entries(pedido?.bebidas || {}))
      if (m.hoje[id]) m.depois[id] = quanto == 'metade' ? Math.floor(m.hoje[id] / 2) : 0;
    /* sem saber quanto bebe hoje, pergunta antes */
    const falta = Object.keys(pedido?.bebidas || {}).some(id => !m.hoje[id]);
    vendo = !!pedido && !falta;
    pintar();
    if (falta)
      for (const id of Object.keys(pedido!.bebidas!))
        caixa().querySelector(`[data-hoje="${id}"]`)?.closest('details')!.setAttribute('open', '');
    caixa().showModal();
  }

  /* o botão na tela Evolução, embaixo da linha do tempo */
  const chamada = document.createElement('button');
  chamada.type = 'button';
  chamada.id = 'verFuturo';
  chamada.className = 'ghost';
  chamada.textContent = 'E se eu…? Ver daqui a 3 meses';
  chamada.onclick = () => abrir();
  $('linhaS').after(chamada);
  Design.aoPintar(() => (chamada.hidden = travado() || !prof));

  window.FuturoTela = { abrir, semPeso };
})();
