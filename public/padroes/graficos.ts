// Sua evolução: um cartão por assunto; segurar abre o gráfico grande.
(() => {
  type Assunto = Exclude<keyof SeriesEvolucao, 'inicio'>;
  const ESPERA = 450;
  // nome, unidade no singular e no plural
  const ASSUNTOS: [Assunto, string, string, string][] = [
    ['peso', 'Peso', 'kg', 'kg'],
    ['exercicio', 'Exercício', 'treino', 'treinos'],
    ['dieta', 'Dieta', 'refeição', 'refeições'],
    ['sono', 'Sono', 'h por noite', 'h por noite'],
    ['agua', 'Água', 'copo por dia', 'copos por dia'],
    ['recuperacao', 'Recuperação', 'pesado', 'pesados'],
  ];
  const num = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  // o que a semana atual diz, ou que não há registro nela
  function agora(v: (number | null)[], um: string, varios: string, tam: string) {
    const x = v.at(-1);
    if (x === null || x === undefined) return '<span class="pd-u">sem registro em 7 dias</span>';
    return (
      `<b class="${tam}">${num(x)}</b> ` +
      `<span class="pd-u">${Math.round(x * 10) == 10 ? um : varios}</span>`
    );
  }

  function svg(v: (number | null)[], w: number, h: number, grande: boolean) {
    const com = v.flatMap((n, i) => (n === null ? [] : [{ i, n }]));
    if (!com.length) return '';
    const min = Math.min(...com.map(q => q.n)),
      max = Math.max(...com.map(q => q.n));
    const topo = grande ? 24 : 6,
      pe = grande ? 10 : 6;
    const x = (i: number) => 8 + (i * (w - 16)) / (v.length - 1);
    // tudo igual: a linha fica no meio
    const y = (n: number) => h - pe - (max > min ? (n - min) / (max - min) : 0.5) * (h - topo - pe);
    const pontos = com.map(q => `${x(q.i).toFixed(1)},${y(q.n).toFixed(1)}`).join(' ');
    const bola = (q: { i: number; n: number }) => `<circle cx="${x(q.i)}" cy="${y(q.n)}" r="4"/>`;
    const valor = (q: { i: number; n: number }) =>
      `<text x="${x(q.i)}" y="${y(q.n) - 10}" text-anchor="` +
      `${q.i == 0 ? 'start' : q.i == v.length - 1 ? 'end' : 'middle'}">${num(q.n)}</text>`;
    const grade =
      grande && max > min
        ? [min, (min + max) / 2, max]
            .map(n => `<line x1="0" x2="${w}" y1="${y(n)}" y2="${y(n)}"/>`)
            .join('')
        : '';
    return (
      `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${grade}` +
      `<polygon points="${x(com[0].i)},${h} ${pontos} ${x(com.at(-1)!.i)},${h}"/>` +
      `<polyline points="${pontos}"/>` +
      (grande ? com : com.slice(-1)).map(bola).join('') +
      (grande ? [...new Set([com[0], com.at(-1)!])].map(valor).join('') : '') +
      `</svg>`
    );
  }

  // para o leitor de tela: os 8 valores, do mais antigo ao atual
  const falado = (v: (number | null)[]) =>
    v.map(n => (n === null ? 'sem registro' : num(n))).join('; ');

  const assuntos = (semPeso: boolean) => ASSUNTOS.filter(a => !(semPeso && a[0] == 'peso'));

  function cartoes(s: SeriesEvolucao, semPeso: boolean) {
    return (
      '<h3>Sua evolução</h3><div class="pd-gs">' +
      assuntos(semPeso)
        .map(([id, nome, um, varios]) => {
          const vazio = s[id].every(n => n === null);
          return (
            `<button type="button" class="pd-g" data-g="${id}" ` +
            `aria-label="${nome}. 8 semanas: ${falado(s[id])}. Abrir grande.">` +
            `<span class="pd-n">${nome}</span>` +
            (vazio
              ? '<span class="pd-u">Sem registro ainda</span>'
              : `<span>${agora(s[id], um, varios, 'pd-v')}</span>` + svg(s[id], 140, 44, false)) +
            '</button>'
          );
        })
        .join('') +
      '</div><p class="small dim">Últimas 8 semanas. Segure um cartão para ver grande.</p>'
    );
  }

  const caixa = document.createElement('dialog');
  caixa.id = 'pdGrande';
  document.body.append(caixa);
  caixa.onclick = (e: MouseEvent) => e.target!.closest('button') && caixa.close();

  function abrir(s: SeriesEvolucao, id: Assunto) {
    const [, nome, um, varios] = ASSUNTOS.find(a => a[0] == id)!;
    const dia = new Date(s.inicio + 'T12:00').toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    });
    caixa.setAttribute('aria-label', nome);
    caixa.innerHTML =
      `<h3>${nome}</h3><p>${agora(s[id], um, varios, 'pd-vg')}</p>` +
      (s[id].every(n => n === null)
        ? '<p>Sem registro ainda.</p>'
        : svg(s[id], 340, 190, true) +
          `<p class="pd-eixo"><span>${dia}</span><span>últimos 7 dias</span></p>`) +
      (id == 'dieta' ? '<p class="small dim">Refeições marcadas com "Comi isso".</p>' : '') +
      '<button type="button" class="ghost">Fechar</button>';
    if (!caixa.open) caixa.showModal();
  }

  // segurar abre; um toque curto ou arrastar a tela não fazem nada
  function ligar(el: HTMLElement, series: () => SeriesEvolucao) {
    let espera: ReturnType<typeof setTimeout> | undefined,
      x0 = 0,
      y0 = 0;
    const cartao = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-g]');
    const soltar = () => clearTimeout(espera);
    el.addEventListener('pointerdown', (e: PointerEvent) => {
      const c = cartao(e);
      soltar();
      // só o toque ou o botão principal
      if (!c || e.button !== 0) return;
      x0 = e.clientX;
      y0 = e.clientY;
      espera = setTimeout(() => abrir(series(), c.dataset.g as Assunto), ESPERA);
    });
    el.addEventListener('pointermove', (e: PointerEvent) => {
      if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) soltar();
    });
    for (const fim of ['pointerup', 'pointercancel', 'pointerleave'])
      el.addEventListener(fim, soltar);
    el.addEventListener('contextmenu', (e: Event) => cartao(e) && e.preventDefault());
    // teclado e leitor de tela não seguram: o clique deles não tem ponteiro
    el.addEventListener('click', (e: MouseEvent) => {
      const c = cartao(e);
      if (c && e.detail === 0) abrir(series(), c.dataset.g as Assunto);
    });
  }

  window.PadroesGraficos = { cartoes, ligar };
})();
