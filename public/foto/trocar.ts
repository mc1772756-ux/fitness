/* "Não é isso?": o nome do item da foto vira botão, com busca e a escolha da outra vez. */
(() => {
  /* o que foi escolhido da outra vez, se ainda existe e é diferente */
  function lembrado(x: ItemDoPrato) {
    if (!x.lido || x.trocado) return null;
    const nome = window.NomesFoto.sugerir(x.lido);
    return nome && nome !== x.n && window.MeusPratos.opcao(nome) ? nome : null;
  }

  /* com alérgeno não é oferecido; o aviso da foto ainda conta o nome lembrado */
  function sugestao(x: ItemDoPrato) {
    const n = lembrado(x);
    if (!n) return null;
    const ing = window.MeusPratos.ingredientes(n);
    return window.Alergia?.itens(pf(), [{ n, ing }]).length ? null : n;
  }

  /* o item com outro alimento: mesmos gramas, valores e unidades refeitos */
  function trocar(x: ItemDoPrato, nome: string): ItemDoPrato {
    const a = window.MeusPratos.opcao(nome);
    if (!a) return x;
    const g = Math.round((x.gr || 0) * x.q) || a[3][0]?.[1] || 100;
    /* prato meu vale pelos próprios valores, nunca por um item contado de nome parecido */
    const contado = window.MeusPratos.achar(a[0]) ? null : window.Unidades.achar(a[0]);
    const un = contado ? Math.round((2 * g) / contado.peso) / 2 || 1 : 0;
    const base = contado ? contado.alimento : a;
    const { un: _un, por: _por, ing: _ing, ...resto } = x;
    const ing = window.MeusPratos.ingredientes(a[0]);
    return {
      ...resto,
      n: a[0],
      gr: g,
      q: 1,
      kcal: Math.round((base[1] * g) / 100),
      p: Math.round((base[2] * g) / 10) / 10,
      chave: window.MeusPratos.achar(a[0]) ? window.Casar.chave(a[0]) : base[0],
      costume: false,
      trocado: true,
      ...(un && { un }),
      ...(ing && { ing }),
    };
  }

  function nome(x: ItemDoPrato, i: number, s: AnalisePrato) {
    if (!x.lido) return `<b>${esc(x.n)}</b>`;
    return (
      `<button type="button" class="nomeItem" data-nome="${i}" aria-expanded="${s.trocando === i}" ` +
      `aria-label="Trocar ${esc(x.n)}">${esc(x.n)}</button>`
    );
  }

  function abaixo(x: ItemDoPrato, i: number, s: AnalisePrato) {
    const outra = sugestao(x);
    const linha = outra
      ? `<br><span class="small">Da outra vez era ${esc(Tabela.curto(outra))}. ` +
        `<button type="button" class="link" data-sug="${i}">Trocar</button></span>`
      : '';
    if (s.trocando !== i) return linha;
    return (
      linha +
      '<label>O que é?<input id="tq" type="search" autocomplete="off" ' +
      'placeholder="Ex.: sururu"></label><div id="tl"></div>'
    );
  }

  function lista(texto: string) {
    const meus = window.MeusPratos.buscar(texto).map(x => x.n);
    const nomes = [...meus, ...Tabela.daTabela(texto, 10).map(a => a[0])];
    const solto = window.MeusPratos.limpo(texto);
    return (
      nomes
        .map(
          n =>
            `<button type="button" class="link" data-novo="${esc(n)}" style="display:block">` +
            `${esc(n)}${meus.includes(n) ? ' <span class="marca">meu prato</span>' : ''}</button>`,
        )
        .join('') +
      (solto.length > 1
        ? `<button type="button" class="ghost" data-cad>Cadastrar "${esc(solto)}"</button>`
        : '')
    );
  }

  function ligar(s: PratoMontado) {
    if (s.trocando === undefined || !$('tq')) return;
    $('tq').value = s.tq || '';
    $('tl').innerHTML = lista(s.tq || '');
    $('tq').oninput = e => {
      s.tq = e.target!.value;
      $('tl').innerHTML = lista(s.tq!);
    };
  }

  function usar(s: PratoMontado, i: number, novo: string) {
    s.items[i] = trocar(s.items[i], novo);
    s.trocando = undefined;
    s.tq = '';
    renderScan();
  }

  /* os toques desta parte; true se era um deles */
  function clique(b: HTMLElement, s: PratoMontado) {
    const d = b.dataset;
    if (d.nome !== undefined) {
      s.trocando = s.trocando === +d.nome ? undefined : +d.nome;
      s.tq = '';
      renderScan();
      $('tq')?.focus();
    } else if (d.sug !== undefined) {
      const outra = sugestao(s.items[+d.sug]);
      if (outra) usar(s, +d.sug, outra);
    } else if (d.novo !== undefined && s.trocando !== undefined) {
      usar(s, s.trocando, d.novo);
    } else if (d.cad !== undefined && s.trocando !== undefined) {
      const i = s.trocando;
      const item = s.items[i];
      window.PratoTela.abrir({
        nome: s.tq,
        depois: novo => {
          if (scan !== s || s.items[i] !== item) return;
          usar(s, i, novo);
          $('scan').scrollIntoView({ block: 'start' });
        },
      });
    } else return false;
    return true;
  }

  /* ao salvar a refeição da foto */
  function aprender(itens: ItemDoPrato[]) {
    window.NomesFoto.registrar(
      itens
        .filter(x => x.lido)
        .map(x => ({
          lido: x.lido!,
          escolhido: x.trocado ? x.n : undefined,
          ignorou: !!sugestao(x),
        })),
    );
  }

  window.Trocar = { lembrado, sugestao, trocar, nome, abaixo, ligar, clique, aprender };
})();
