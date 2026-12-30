/* "Não gostei da dieta": reconhece o prato dito e, se for do cardápio, tira por 30 dias e
   mostra o equivalente que entrou. Prato de fora do cardápio só é anotado. */
(() => {
  const DIAS = 30;
  const SOLTAS = new Set(['com', 'sem', 'dos', 'das', 'uma', 'que', 'nao', 'gostei', 'prato']);

  const norm = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const palavras = (t: string) =>
    norm(t)
      .split(/[^a-z]+/)
      .filter(p => p.length > 2 && !SOLTAS.has(p))
      .map(p => p.replace(/s$/, ''));

  const chave = (nome: string) => 'recusa-' + palavras(nome).join('-').slice(0, 60);

  /* nomes recusados que ainda valem */
  function recusados() {
    const limite = Date.now() - DIAS * 864e5;
    return new Set(
      Object.values(docs)
        .filter(v => v.type === 'recusa' && v.at! > limite)
        .map(v => v.n),
    );
  }

  const doCardapio = (nome: string) =>
    MENU.findIndex(([, lista]) => lista.some(x => x[0] === nome));

  const sugeridos = () => MENU.map((_, i) => pickOf(i)[0]?.[0]).filter(Boolean) as string[];

  /* os pratos de hoje: o que foi registrado e o que o cardápio sugere */
  function candidatos() {
    const comidos = mealsOf(today())
      .filter(([, m]) => !m.bebida)
      .flatMap(([, m]): ItemRefeicao[] => m.items)
      .filter(x => !x.agua)
      .map(x => x.n);
    const menu = pf().care.d.renal ? [] : sugeridos();
    return [...new Set([...comidos, ...menu])];
  }

  /* Os pratos que mais combinam com a fala. Um só na lista quer dizer que entendeu. */
  function reconhecer(texto: string, lista: string[]) {
    const ditas = palavras(texto);
    const notas = lista.map((nome): [string, number] => {
      const tem = palavras(nome);
      return [nome, ditas.filter(p => tem.includes(p)).length];
    });
    const maior = Math.max(0, ...notas.map(n => n[1]));
    return maior ? notas.filter(n => n[1] === maior).map(n => n[0]) : [];
  }

  /* Os pratos das outras refeições continuam os mesmos, quando ainda valem. */
  function manter(antes: (string | undefined)[], menos: number) {
    MENU.forEach((_, j) => {
      if (j === menos) return;
      const i = opts(j).findIndex(o => o.x[0] === antes[j]);
      if (i >= 0) menuPick[j] = i;
    });
  }

  const atuais = () => MENU.map((_, i) => pickOf(i)[0]?.[0]);

  const pedidoTroca = (nome: string): PedidoTroca => ({
    semNumeros: pf().nums == 'nao' || !!pf().care.d.renal,
    emCasa: k => !!Compra.ativa() && !!Compra.ler()?.itens?.[k],
    safra: k => !!window.Safra?.tem(k, today()),
    nome: k => (FOOD[k]?.[0] || k).toLowerCase(),
    favorito: !!window.Favoritos?.tem(nome),
  });

  /* Devolve {novo} se trocou no cardápio, ou {novo: ''} se só anotou. */
  function recusar(nome: string) {
    const slot = doCardapio(nome);
    if (slot < 0 || pf().care.d.renal || !ready()) return { novo: '' };
    const velho = MENU[slot][1].find(x => x[0] === nome);
    const antes = atuais();
    save(chave(nome), { type: 'recusa', date: today(), n: nome, at: Date.now() });
    const lista = opts(slot);
    // sem outra opção que respeite saúde e gostos, o prato fica
    if (!lista.length || lista.some(o => o.x[0] === nome)) {
      save(chave(nome), null);
      return { novo: '' };
    }
    /* o mais parecido em calorias e proteína */
    const longe = (o: PratoPontuado) =>
      Math.abs(o.x[1] - velho![1]) + 10 * Math.abs(o.x[2] - velho![2]);
    const perto = lista.reduce((a, b) => (longe(b) < longe(a) ? b : a));
    menuPick[slot] = lista.indexOf(perto);
    manter(antes, slot);
    renderMenu();
    const porque = window.Comparar?.prato(velho!, perto.x, pedidoTroca(perto.x[0]));
    return { novo: perto.x[0], porque };
  }

  function desfazer(nome: string) {
    const slot = doCardapio(nome);
    const antes = atuais();
    save(chave(nome), null);
    if (slot < 0) return;
    menuPick[slot] = Math.max(
      0,
      opts(slot).findIndex(o => o.x[0] === nome),
    );
    manter(antes, slot);
    renderMenu();
  }

  window.Prato = { candidatos, reconhecer, recusar, desfazer, recusados, atuais, manter };
})();
