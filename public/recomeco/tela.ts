// Recomeço de ano: a linha recolhida no Início.
(() => {
  const memoria = () => (docs.recomeco || {}) as MemoriaRecomeco;

  function gravar(campos: Partial<MemoriaRecomeco>) {
    if (!ready()) return;
    save('recomeco', { ...memoria(), ...campos, type: 'recomeco' });
  }

  function travas(): TravasRecomeco {
    const p = pf();
    return {
      semTreino: pend(p) || !!p.care.block,
      semAgua: !!p.care.noWater || !!p.care.d.renal,
    };
  }

  // Um teste de 7 dias por vez: o de Meus padrões tem a preferência se já começou.
  function emTeste() {
    const t = (docs.padroes as MemoriaPadroes | undefined)?.teste;
    return !!t && !memoria().meta && Date.parse(today()) - Date.parse(t.ini) < 7 * 864e5;
  }

  // Cada dia é um botão: o app marca sozinho e a pessoa pode corrigir.
  const bolinhas = (a: AndamentoRecomeco) =>
    '<div class="rc-dias">' +
    a.datas
      .map(
        (d, i) =>
          `<button type="button" data-rc="dia:${d}" aria-pressed="${a.marcas[i]}" ` +
          `aria-label="Dia ${i + 1}"${d > today() ? ' disabled' : ''}>` +
          `${a.marcas[i] ? '✓' : i + 1}</button>`,
      )
      .join('') +
    '</div><p class="small dim">O app marca sozinho. Toque num dia para corrigir.</p>';

  const botao = (acao: string, texto: string, classe = 'ghost') =>
    `<button type="button" class="${classe}" data-rc="${acao}">${texto}</button>`;

  function escolha() {
    if (window.Cerebro?.compromisso())
      return {
        sub: 'Uma meta pequena para 7 dias',
        corpo: '<p>Você já tem um teste de 7 dias em andamento. Termine o atual primeiro.</p>',
      };
    const t = travas(),
      sug = Recomeco.sugerir(docs, today(), t),
      meta = Recomeco.METAS[sug.id];
    const outras = Recomeco.permitidas(t)
      .filter(id => id != sug.id)
      .map(id => botao('meta:' + id, Recomeco.METAS[id].nome))
      .join('');
    return {
      sub: 'Uma meta pequena para 7 dias',
      corpo:
        `<p>${Frases.dizer('recomeco.convite')}</p>` +
        `<div class="pd-c"><p class="small dim">Para você</p><p><b>${meta.nome}</b><br>` +
        `<span class="small">${sug.porque} ${meta.como}</span></p>` +
        botao('meta:' + sug.id, 'Topo', 'btn') +
        `</div><details class="pd-ajuda"><summary>Prefiro outra</summary>` +
        `<div class="rc-outras">${outras}</div></details>` +
        `<p class="pd-fim">${botao('fora', 'Este ano não', 'link')}</p>`,
    };
  }

  function semana(a: AndamentoRecomeco) {
    const meta = Recomeco.METAS[a.id],
      placar = `${Math.min(a.feitos, meta.alvo)} de ${meta.alvo}`;
    const qual = a.feitos >= meta.alvo ? 'cumpriu' : a.fim ? (a.feitos ? 'quase' : 'nada') : '';
    const fala = qual && Frases.dizer('recomeco.' + qual);
    const depois = a.fim
      ? `<div class="row">${botao('meta:' + a.id, 'Mais 7 dias', 'btn')}` +
        `${botao('trocar', 'Outra meta')}</div>` +
        (a.id == 'mexer'
          ? '<p class="small">Quer algo maior? Há <a href="#exercicio">planos de 12 semanas</a>.</p>'
          : '')
      : `<p class="pd-fim">${botao('trocar', 'Trocar de meta', 'link')}</p>`;
    return {
      sub: a.fim
        ? `Semana encerrada: ${placar}`
        : a.feitos >= meta.alvo
          ? `Cumprido: ${placar}`
          : `Dia ${a.dia} de 7: ${placar}`,
      corpo:
        `<div class="pd-c"><p><b>${meta.nome}</b></p>${bolinhas(a)}` +
        (fala ? `<p>${fala}</p>` : '') +
        depois +
        `</div>`,
    };
  }

  let mostrado = '';
  function pintar() {
    if (tab != 'inicio') return;
    const hoje = today(),
      ver = !!prof?.idade && !emTeste() && Recomeco.aberto(docs, hoje);
    $('recomeco').hidden = !ver;
    if (!ver) return;
    const a = Recomeco.andamento(docs, hoje),
      x = a ? semana(a) : escolha(),
      chave = x.sub + x.corpo;
    /* redesenhar sem mudança tiraria o foco do botão */
    if (chave == mostrado) return;
    mostrado = chave;
    $('rcSub').textContent = x.sub;
    $('rcCorpo').innerHTML = x.corpo;
  }

  $('recomeco').addEventListener('click', (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-rc]');
    if (!b) return;
    const [acao, id] = b.dataset.rc!.split(':');
    const nova = { ajustes: undefined, ini: today() };
    if (acao == 'dia') gravar({ ajustes: Recomeco.trocarDia(docs, today(), id) });
    else if (acao == 'meta') gravar({ ...nova, meta: id as IdMeta });
    else if (acao == 'trocar') gravar({ ...nova, meta: undefined, ini: undefined });
    else {
      gravar({ ...nova, fora: today().slice(0, 4), meta: undefined, ini: undefined });
      toast('Recomeço guardado para o ano que vem.', 'Desfazer', () => gravar({ fora: undefined }));
    }
  });
  Design.aoPintar(pintar);
})();
