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

  const bolinhas = (marcas: boolean[]) =>
    `<div class="rc-dias" role="img" aria-label="${marcas.filter(Boolean).length} dias feitos">` +
    marcas.map((v, i) => `<i class="${v ? 'ok' : ''}">${v ? '✓' : i + 1}</i>`).join('') +
    '</div>';

  const botao = (acao: string, texto: string, classe = 'ghost') =>
    `<button type="button" class="${classe}" data-rc="${acao}">${texto}</button>`;

  function escolha() {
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
        `<p>${Frases.recomeco.convite}</p>` +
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
    const F = Frases.recomeco;
    const fala = a.feitos >= meta.alvo ? F.cumpriu : a.fim ? (a.feitos ? F.quase : F.nada) : '';
    const depois = a.fim
      ? `<div class="row">${botao('meta:' + a.id, 'Mais 7 dias', 'btn')}` +
        `${botao('trocar', 'Outra meta')}</div>` +
        (a.id == 'mexer'
          ? '<p class="small">Quer algo maior? Há <a href="#exercicio">planos de 12 semanas</a>.</p>'
          : '')
      : `<p class="small dim">O app marca sozinho com o que você anota.</p>` +
        `<p class="pd-fim">${botao('trocar', 'Trocar de meta', 'link')}</p>`;
    return {
      sub: a.fim
        ? `Semana encerrada: ${placar}`
        : a.feitos >= meta.alvo
          ? `Cumprido: ${placar}`
          : `Dia ${a.dia} de 7: ${placar}`,
      corpo:
        `<div class="pd-c"><p><b>${meta.nome}</b></p>${bolinhas(a.marcas)}` +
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
    if (acao == 'meta') gravar({ meta: id as IdMeta, ini: today() });
    else if (acao == 'trocar') gravar({ meta: undefined, ini: undefined });
    else {
      gravar({ fora: today().slice(0, 4), meta: undefined, ini: undefined });
      toast('Recomeço guardado para o ano que vem.', 'Desfazer', () => gravar({ fora: undefined }));
    }
  });
  Design.aoPintar(pintar);
})();
