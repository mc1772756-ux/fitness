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

  const VERDURAS =
    'salada couve repolho tomate cenoura beterraba vagem brocolis abobora ' + 'abobrinha chuchu';
  const verduras = (f: string[]) => f.filter(k => VERDURAS.split(' ').includes(k)).length;
  const verdura = (f: string[]) => verduras(f) > 0;

  /* só os pratos que dão para fazer com o que foi comprado, já separado o resto de hoje */
  function comOQueTem(L: PratoPontuado[], slot: number) {
    if (!window.Compra?.ativa()) return L;
    const resta = Compra.estoque();
    MENU.forEach((_, j) => {
      const x = j !== slot && pickOf(j)[0];
      if (x) for (const [k, g] of Object.entries(Compra.usa(x))) resta[k] = (resta[k] || 0) - g;
    });
    return L.filter(o => !Compra.falta(o.x, resta).length);
  }

  /* tirar um ingrediente também só vale se o resto do prato foi comprado */
  function temEmCasa(o: OpcaoPrato, velho: Prato, slot: number) {
    if (!o.sem) return true;
    const x = tirar(velho, o.sem);
    return !!comOQueTem([{ x, f: x[4].split(' '), pr: 1, co: 1, sc: 0 }], slot).length;
  }

  const PREPAROS = new RegExp(
    'grelhad|panela|assad|cozid|frit|mexid|omelete|refogad|desfiad|acebolad|ensopad|' +
      'forno|fryer|molho|moid|escondidinho|panqueca|sopa',
    'g',
  );
  const preparo = (nome: string) => (norm(nome).match(PREPAROS) || []).sort().join(' ');

  /* o que pode sair do prato sem tirar a proteína, na ordem em que sai */
  const TIRAVEIS =
    'arroz integral macarrao mandioca batata doce cuscuz polenta cara pao feijao'.split(' ');
  const SEM = / \(sem [^)]*\)$/;

  /* o mesmo prato sem o ingrediente k, com calorias e proteína refeitas */
  function tirar(x: Prato, k: string): Prato {
    const g = Troca.gramas(x),
      y = [...x] as Prato,
      resto = Object.entries(g).filter(([i]) => i !== k);
    y[0] = `${x[0]} (sem ${Troca.nome(k)})`;
    y[1] = Math.max(0, Math.round((x[1] - (FOOD[k][1] * g[k]) / 100) / 10) * 10);
    y[2] = Math.max(0, Math.round(x[2] - (FOOD[k][2] * g[k]) / 100));
    y[4] = resto.map(([i]) => i).join(' ');
    y[5] = Object.fromEntries(resto);
    if (x[6]) y[6] = `Sem ${Troca.nome(k)}. ${x[6]}`;
    return y;
  }

  /* Três jeitos de mudar: outro ingrediente (outra proteína; no café e no lanche, outra base),
     outro preparo, ou o mesmo prato sem um ingrediente. */
  function sugerir(L: PratoPontuado[], velho: Prato, slot: number): OpcaoPrato[] {
    const f = velho[4].split(' '),
      tipo = Variar.tipo(f, slot),
      comum = (o: PratoPontuado) => o.f.filter(k => f.includes(k)).length,
      semVerdura = (o: PratoPontuado) => (verdura(f) && !verdura(o.f) ? 1 : 0),
      longe = (o: PratoPontuado) => Math.abs(o.x[1] - velho[1]) + 10 * Math.abs(o.x[2] - velho[2]);
    const [outro] = paraRodar(L.filter(o => Variar.tipo(o.f, slot) !== tipo)).sort(
      (a, b) => semVerdura(a) - semVerdura(b) || longe(a) - longe(b),
    );
    const [jeito] = paraRodar(
      L.filter(o => Variar.tipo(o.f, slot) === tipo && preparo(o.x[0]) !== preparo(velho[0])),
    ).sort(
      /* primeiro os que dizem o preparo no nome; depois os com mais verdura */
      (a, b) =>
        +!preparo(a.x[0]) - +!preparo(b.x[0]) ||
        verduras(b.f) - verduras(a.f) ||
        longe(a) - longe(b),
    );
    const sai = f.length > 2 ? TIRAVEIS.find(k => f.includes(k)) : undefined;
    const saida: OpcaoPrato[] = [];
    if (outro) saida.push({ rotulo: 'Outro ingrediente', nome: outro.x[0] });
    if (jeito) saida.push({ rotulo: 'Outro preparo', nome: jeito.x[0] });
    if (sai) saida.push({ rotulo: `Sem ${Troca.nome(sai)}`, nome: tirar(velho, sai)[0], sem: sai });
    return saida;
  }

  /* o prato que entrou hoje na refeição i, por causa de um "não gostei" */
  function escolhido(i: number): PratoPontuado | null {
    if (window.Compra?.alvo) return null;
    const r = Object.values(docs)
      .filter(v => v.type === 'recusa' && v.date === today() && v.slot === i && (v.para || v.sem))
      .sort((a, b) => b.at! - a.at!)[0];
    if (!r) return null;
    const velho = r.sem && MENU[i][1].find(x => x[0] === r.n);
    const o = opcao(i, velho ? tirar(velho, r.sem)[0] : r.para);
    return o ? { ...o, rep: 0, falta: [] } : null;
  }

  /* o prato do cardápio com esse nome; "(sem x)" é o prato sem o ingrediente */
  function versao(nome: string, i: number): Prato | undefined {
    const base = MENU[i][1].find(x => x[0] === nome.replace(SEM, ''));
    if (!base) return window.Passo?.versao(nome, i);
    if (!SEM.test(nome)) return base;
    const k = TIRAVEIS.find(k => tirar(base, k)[0] === nome && base[4].split(' ').includes(k));
    return k ? tirar(base, k) : undefined;
  }

  /* a opção de hoje com esse nome, também na versão sem um ingrediente */
  function opcao(i: number, nome: string): PratoPontuado | null {
    const lista = window.Compra ? Compra.livre(() => opts(i, [])) : opts(i);
    const o = lista.find(o => o.x[0] === nome);
    if (o) return o;
    const x = SEM.test(nome) && versao(nome, i);
    /* a versão não passou por opts(): a alergia é conferida aqui */
    if (!x || window.Alergia?.prato(pf(), x)) return null;
    return { x, f: x[4].split(' '), pr: faixaPreco(x, i), co: 1, sc: 0 };
  }

  /* "Trocar" no cartão volta a valer: esquece a escolha de hoje, mas não a recusa */
  function soltar(i: number) {
    for (const [k, v] of Object.entries(docs))
      if (v.type === 'recusa' && v.slot === i) save(k, { ...v, para: '', sem: '' });
  }

  /* o que grava na recusa para a opção valer */
  const escolha = (o: OpcaoPrato) => ({ para: o.sem ? '' : o.nome, sem: o.sem || '' });

  /* Devolve {novo} se trocou no cardápio, com as opções para escolher (a primeira já entra),
     ou {novo: ''} se só anotou. */
  function recusar(dito: string) {
    const nada = { novo: '', opcoes: [] as OpcaoPrato[], porque: '' };
    const nome = dito.replace(SEM, '');
    const slot = doCardapio(nome);
    if (slot < 0 || pf().care.d.renal || !ready()) return nada;
    const velho = MENU[slot][1].find(x => x[0] === nome)!;
    const antes = atuais(),
      anterior = docs[chave(nome)] || null;
    const recusa = { type: 'recusa', date: today(), n: nome, at: Date.now() };
    save(chave(nome), recusa);
    const todos = window.Compra ? Compra.livre(() => opts(slot, [])) : opts(slot);
    // sem outra opção que respeite saúde, gostos e a compra, o prato fica
    const opcoes = todos.some(o => o.x[0] === nome)
      ? []
      : sugerir(comOQueTem(todos, slot), velho, slot)
          /* o que a pessoa acabou de recusar não volta como opção */
          .filter(o => o.nome !== dito && temEmCasa(o, velho, slot));
    if (!opcoes.length) {
      save(chave(nome), anterior);
      return nada;
    }
    save(chave(nome), { ...recusa, slot, ...escolha(opcoes[0]) });
    /* a troca de ingrediente era do prato que saiu: não pode trazê-lo de volta */
    const trocas = window.Troca?.ler();
    if (trocas?.[slot]) {
      delete trocas[slot];
      Troca.gravar(trocas);
    }
    manter(antes, slot);
    renderMenu();
    const entrou = pickOf(slot)[0];
    const porque = entrou && window.Comparar?.prato(velho, entrou, pedidoTroca(entrou[0]));
    return { novo: opcoes[0].nome, opcoes, porque: porque || '' };
  }

  /* a pessoa escolheu outra das opções no lugar do prato recusado */
  function preferir(dito: string, o: OpcaoPrato) {
    const nome = dito.replace(SEM, ''),
      r = docs[chave(nome)];
    if (!r) return;
    const antes = atuais();
    save(chave(nome), { ...r, ...escolha(o), at: Date.now() });
    manter(antes, r.slot!);
    renderMenu();
  }

  function desfazer(dito: string) {
    const nome = dito.replace(SEM, ''),
      slot = doCardapio(nome);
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

  window.Prato = {
    ...{ candidatos, reconhecer, recusar, desfazer, recusados, atuais, manter },
    ...{ escolhido, preferir, soltar, versao, opcao },
  };
})();
