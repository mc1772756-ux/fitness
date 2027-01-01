/* ---------- Aba Exercício: a lista de exercícios do dia ---------- */
/* um exercício da lista: a linha com a dose e, aberto, como fazer */
function itemDoDia(x: DiaEx, id: string) {
  const { p, dt, d, E, ids, M } = x;
  const e = EX[id];
  const forca = d.k == 'forca';
  const nivel = forca
    ? `<span class="nv" data-n="${NV[id]}">${NN[NV[id]]}</span>` +
      (E[id]?.st ? ' <span class="small">Evoluiu</span>' : '')
    : '';
  /* no tempo o "s" já vem na dose */
  const unidade = e.time && !e.side ? '' : `<small>${e.side ? 'cada lado' : 'repetições'}</small>`;
  const quanto = forca ? dtx(id, doseDe(id, E, dt)) + unidade : M + '<small>minutos</small>';
  const camera =
    forca && !p.care.block && window.Treinador?.suporta(id)
      ? '<div class="row"><button class="ghost" ' +
        `data-cam="${id}">Contar com a câmera</button></div>`
      : '';
  return (
    `<details class="ex" data-ex="${id}" ${ids.length == 1 ? 'open' : ''}>` +
    `<summary><svg class="mini" data-id="${id}"></svg><span><h3>${e.n}</h3>${nivel}</span>` +
    `<span class="dose">${quanto}</span></summary>` +
    `<div class="how"><svg class="fig" data-live data-id="${id}" role="img"></svg>` +
    `<div style="display:grid;gap:12px;align-content:start">${aviso(id, E, ids)}` +
    (forca ? Ajuste.html(id, ids) : '') +
    `<p class="dim">${e.m}. A cor na figura mostra onde trabalha. ` +
    'Arraste ou toque na figura para girar.</p>' +
    `<ol>${e.s.map(s => `<li>${s}</li>`).join('')}</ol>` +
    `<p><b class="tip">Erro comum:</b> ${e.e}</p>` +
    `<p><b>Para facilitar:</b> ${e.l}</p>` +
    (e.d ? `<p><b>Para dificultar:</b> ${e.d}</p>` : '') +
    camera +
    (forca && comPeso(id) ? cargaHTML(id, E) : '') +
    (forca ? acoesHTML(id, trocasDoItem(id, ids) + variacoesHTML(id, ids)) : '') +
    '</div></div></details>'
  );
}
function trocasDoItem(id: string, ids: string[]) {
  const botao = (k: number, texto: string) => {
    const para = viz(id, k, ids);
    if (!para) return '';
    return `<button class="ghost" data-de="${id}" data-para="${para}">${texto}</button>`;
  };
  const botoes = botao(-1, 'Trocar por mais fácil') + botao(1, 'Trocar por mais difícil');
  return botoes ? `<div class="row">${botoes}</div>` : '';
}
function listaDoDia(x: DiaEx) {
  const { p, d, D, E, ids, M } = x;
  $('listTitle').textContent =
    d.k == 'forca'
      ? 'Exercícios do treino ' + (window.Recebidos?.nome(d.v) ?? d.v)
      : d.k == 'caminhada'
        ? 'Como caminhar'
        : 'Para relaxar';
  const pl = plano();
  $('listSub').textContent =
    d.k == 'forca'
      ? (pl && !pl.fim ? `Semana ${pl.semana} de 12${pl.leve ? ', leve' : ''}. ` : '') +
        (pernasDescansam(sel) ? 'Dia seguido: as pernas descansam. ' : '') +
        'Toque em um exercício para ver como fazer ou trocar a dificuldade.'
      : '';
  const sig =
    ids.join() +
    JSON.stringify([p.lim, p.gosta, humorDe(x.dt)]) +
    JSON.stringify(ids.map(id => corteRecuperacao(id, x.dt))) +
    !!p.care.d.gest +
    JSON.stringify(D) +
    JSON.stringify(E) +
    (d.k == 'forca' ? ids.map(x => Ajuste.html(x, ids)).join('') : '') +
    M +
    p.nivel +
    corpo +
    JSON.stringify(Object.values(docs).filter(v => v.type == 'carga'));
  if ($('exList').dataset.sig != sig) {
    $('exList').dataset.sig = sig;
    const abertos = [...$('exList').querySelectorAll('details[open]')].map(x => x.dataset.ex);
    $('exList').innerHTML = ids.map(id => itemDoDia(x, id)).join('');
    abertos.forEach(x => {
      const el = $('exList').querySelector(`details[data-ex="${x}"]`);
      if (el) el.open = true;
    });
    $('exList')
      .querySelectorAll('svg[data-id]')
      .forEach(s => {
        setFig(s, s.dataset.id);
        if (!s.dataset.live && !s.hasAttribute('data-live')) s.setAttribute('aria-hidden', 'true');
      });
  }
}
