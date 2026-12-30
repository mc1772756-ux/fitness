// Passo da semana: a linha recolhida na aba Dieta.
(() => {
  const memoria = () => (docs.passo || {}) as MemoriaPasso;

  function gravar(campos: Partial<MemoriaPasso>) {
    if (!ready()) return;
    save('passo', { ...memoria(), ...campos, type: 'passo' });
  }

  const botao = (acao: string, texto: string, classe = 'ghost') =>
    `<button type="button" class="${classe}" data-ps="${acao}">${texto}</button>`;

  const semNumeros = () => pf().nums == 'nao';

  /* só um compromisso de 7 dias por vez */
  function ocupado() {
    const t = (docs.padroes as MemoriaPadroes | undefined)?.teste;
    const teste = !!t && Date.parse(today()) - Date.parse(t.ini) < 7 * 864e5;
    return teste || !!window.Recomeco?.ativo(docs, today());
  }

  const ativo = () => !!Passo.andamento(docs, today());

  const bolinhas = (a: AndamentoPasso) =>
    '<div class="rc-dias">' +
    a.datas
      .map(
        (d, i) =>
          `<button type="button" data-ps="dia:${d}" aria-pressed="${a.marcas[i]}" ` +
          `aria-label="Dia ${i + 1}"${d > today() ? ' disabled' : ''}>` +
          `${a.marcas[i] ? '✓' : i + 1}</button>`,
      )
      .join('') +
    '</div><p class="small dim">Toque num dia para corrigir.</p>';

  /* o prato de hoje que cumpre o passo */
  function deHoje(a: AndamentoPasso) {
    for (let i = 0; i < MENU.length; i++) {
      const x = pickOf(i)[0];
      if (!x) continue;
      const f = x[4].split(' ');
      if (a.id == 'integral' ? f.some(k => k == 'integral' || k == 'pao') : Passo.ajuda(a.id, f, i))
        return `<p class="small">Hoje: ${esc(x[0])}, no ${MENU[i][0].toLowerCase()}.</p>`;
    }
    return '';
  }

  /* sem números, a meta aparece em bolinhas: uma por dia da semana */
  const alvo = (meta: number) =>
    `<span class="ps-alvo" aria-hidden="true">${'●'.repeat(meta)}${'○'.repeat(7 - meta)}</span>`;

  /* o que muda na próxima semana, em palavras */
  const muda = (de: number, para: number) =>
    para > de ? 'Um dia a mais' : para < de ? 'Um dia a menos' : 'O mesmo tanto';

  const titulo = (o: OpcaoPasso) =>
    Passo.nome(o.id, o.nivel) + (semNumeros() ? '' : ` em ${o.meta} dias`);

  function escolha(intro = '', falhou?: IdPasso) {
    /* no fim da semana, o que acabou de firmar já conta */
    const agora = { ...docs, passo: { ...memoria(), ...fechada(), type: 'passo' } };
    const { poucos, lista: todos } = Passo.opcoes(agora, today(), pf());
    const lista = todos.filter(o => o.id != falhou);
    if (!lista.length) return null;
    const [sug, ...outros] = lista;
    const porque = poucos
      ? 'Vamos começar por aqui.'
      : 'É o que menos apareceu nos seus registros.';
    const acao = (o: OpcaoPasso) => `novo:${o.id}:${o.nivel}:${o.meta}`;
    return {
      sub: 'Um passo pequeno para 7 dias',
      corpo:
        intro +
        `<div class="pd-c"><p><b>${titulo(sug)}</b><br>` +
        (semNumeros() ? `${alvo(sug.meta)}<br>` : '') +
        `<span class="small">${porque} ` +
        `${Passo.PASSOS[sug.id].como}</span></p>${botao(acao(sug), 'Topo', 'btn')}</div>` +
        (outros.length
          ? `<details class="pd-ajuda"><summary>Prefiro outro</summary><div class="rc-outras">` +
            outros.map(o => botao(acao(o), titulo(o))).join('') +
            '</div></details>'
          : '') +
        `<p class="pd-fim">${botao('fora', 'Não quero passos', 'link')}</p>`,
    };
  }

  function fim(a: AndamentoPasso) {
    const m = memoria(),
      r = Passo.resultado(docs, a),
      nome = Passo.nome(a.id, a.nivel),
      placar = semNumeros()
        ? 'Semana encerrada.'
        : `${nome}: ${a.feitos} de 7 dias (meta ${a.meta}).`;
    const caixa = (corpo: string) => ({ sub: 'Semana encerrada', corpo });
    if (r.conta && !m.como)
      return caixa(
        `<div class="pd-c"><p>${placar} Como foi?</p><div class="row">` +
          botao('como:facil', 'Fácil') +
          botao('como:deu', 'Deu') +
          botao('como:dificil', 'Difícil') +
          `</div>${bolinhas(a)}</div>`,
      );
    if (r.firme)
      return escolha(`<p><b>${nome}</b> virou hábito. Quer o próximo?</p>`) || caixa(placar);
    if (r.naoEncaixou)
      return escolha('<p>Esse não encaixou. Quer tentar outro?</p>', a.id) || caixa(placar);
    const aviso = a.parado
      ? 'Que bom te ver. Vamos retomar de leve.'
      : r.conta
        ? placar
        : 'Essa semana não conta: foram poucos registros ou uma semana fora do comum.';
    const proxima = semNumeros()
      ? `${muda(a.meta, r.meta)} na próxima?<br>${alvo(r.meta)}`
      : `Na próxima, ${r.meta} dias?`;
    return caixa(
      `<div class="pd-c"><p>${aviso}</p><p><b>${proxima}</b></p><div class="row">` +
        botao(`segue:${r.meta}`, 'Topo', 'btn') +
        (r.meta != a.meta && !semNumeros() ? botao(`segue:${a.meta}`, `Manter ${a.meta}`) : '') +
        `${botao('trocar', 'Outro passo')}</div></div>`,
    );
  }

  function semana(a: AndamentoPasso) {
    const feito = a.feitos >= a.meta;
    const sub = semNumeros()
      ? a.feitos
        ? 'Está indo bem'
        : 'Em andamento'
      : `${feito ? 'Cumprido: ' : ''}${Math.min(a.feitos, a.meta)} de ${a.meta}`;
    const fibra = a.id == 'feijao' || a.id == 'integral';
    return {
      sub,
      corpo:
        `<div class="pd-c"><p><b>${titulo(a)}</b><br><span class="small">` +
        `${Passo.PASSOS[a.id].como}</span></p>${bolinhas(a)}${deHoje(a)}` +
        `<p class="pd-fim">${botao('trocar', 'Trocar', 'link')} ` +
        `${botao('pausa', 'Pausar', 'link')}` +
        (fibra && a.meta > 2 ? ` ${botao('estufou', 'Estufei', 'link')}` : '') +
        `</p></div>`,
    };
  }

  function tela() {
    const m = memoria(),
      p = pf();
    const pode = Passo.permitidos(p, docs);
    /* o perfil mudou e o passo deixou de valer: encerra sem culpa */
    if (m.id && !pode.includes(m.id) && !p.pend) {
      gravar({ id: undefined, ini: undefined, guardado: true });
      return null;
    }
    if (m.fora || !pode.length) return null;
    if (m.pausado)
      return {
        sub: 'Pausado',
        corpo: `<div class="pd-c">${botao('volta', 'Voltar ao passo', 'btn')}</div>`,
      };
    const a = Passo.andamento(docs, today());
    if (a) return a.fim ? fim(a) : semana(a);
    if (ocupado()) return null;
    return escolha(m.guardado ? '<p class="small">Guardei o passo anterior.</p>' : '');
  }

  let mostrado = '';
  function pintar() {
    if (tab != 'dieta') return;
    const x = prof?.idade ? tela() : null;
    $('passo').hidden = !x;
    if (!x) return;
    const a = Passo.andamento(docs, today()),
      pontos = a && !a.fim ? a.marcas.map(v => (v ? '●' : '○')).join('') : '',
      chave = x.sub + x.corpo;
    /* redesenhar sem mudança tiraria o foco do botão */
    if (chave == mostrado) return;
    mostrado = chave;
    $('psSub').textContent = x.sub;
    $('psPontos').textContent = pontos;
    $('psCorpo').innerHTML = x.corpo;
  }

  const semana0 = () => ({ ini: today(), ajustes: {}, como: undefined, pausado: undefined });

  /* guarda como foi a semana que acabou, para a regra das 2 seguidas */
  function fechada(): Partial<MemoriaPasso> {
    const m = memoria(),
      a = Passo.andamento(docs, today());
    if (!a?.fim) return {};
    const r = Passo.resultado(docs, a);
    const hist = r.conta
      ? [...(m.hist || []), { id: a.id, nivel: a.nivel, meta: a.meta, feitos: a.feitos }].slice(-8)
      : m.hist;
    return { hist, firmes: r.firme ? { ...m.firmes, [a.id]: a.nivel } : m.firmes };
  }

  function tocar(acao: string, v: string, nivel: string, meta: string) {
    const m = memoria(),
      a = Passo.andamento(docs, today());
    if (acao == 'dia' && a) {
      const i = a.datas.indexOf(v);
      if (i >= 0 && v <= today()) gravar({ ajustes: { ...m.ajustes, [v]: !a.marcas[i] } });
    } else if (acao == 'novo') {
      const id = v as IdPasso,
        firmes = { ...m.firmes, ...fechada().firmes };
      /* refazer um passo firme que caiu: só é oferecido uma vez */
      const volta = (firmes[id] || 0) >= +nivel;
      if (volta) delete firmes[id];
      gravar({
        ...fechada(),
        ...semana0(),
        firmes,
        reoferta: volta ? [...(m.reoferta || []), id] : m.reoferta,
        id,
        nivel: +nivel,
        meta: +meta,
        guardado: false,
      });
    } else if (acao == 'segue') gravar({ ...fechada(), ...semana0(), meta: +v });
    else if (acao == 'como') gravar({ como: v as MemoriaPasso['como'] });
    else if (acao == 'trocar') gravar({ ...fechada(), id: undefined, ini: undefined });
    else if (acao == 'pausa') gravar({ pausado: today() });
    else if (acao == 'volta') gravar(Passo.retomar(docs, today()));
    else if (acao == 'estufou' && a) gravar({ meta: Math.max(2, a.meta - 1) });
    else if (acao == 'fora') {
      gravar({ fora: true });
      toast('Passos desligados. Dá para voltar nos Ajustes.', 'Desfazer', () =>
        gravar({ fora: false }),
      );
    }
  }

  $('passo').addEventListener('click', (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ps]');
    if (!b) return;
    const [acao, v, nivel, meta] = b.dataset.ps!.split(':');
    tocar(acao, v, nivel, meta);
  });

  /* Ajustes: ligar de novo */
  const caixa = $('passoOn') as HTMLInputElement;
  caixa.onchange = () => gravar({ fora: !caixa.checked });
  Design.aoPintar(() => {
    caixa.checked = !memoria().fora;
    pintar();
  });

  /* na próxima compra, o que entrou por causa do passo */
  function linhaCompra(m: MudancasCompra) {
    const { id } = memoria();
    if (!id || !ativo() || !Passo.permitidos(pf(), docs).includes(id)) return '';
    const nomes = m.novos
      .filter(([k]) => Passo.ajuda(id, [k], 1) || (id == 'integral' && k == 'integral'))
      .slice(0, 2)
      .map(([k]) => CompraTela.nome(k).toLowerCase());
    return nomes.length
      ? `<p class="small">Pelo seu passo, entram: ${esc(nomes.join(' e '))}.</p>`
      : '';
  }

  window.PassoTela = { linhaCompra, ativo };
})();
