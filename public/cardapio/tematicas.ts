/* Semana temática: por 7 dias o cardápio fica vegetariano, sem fogão, econômico ou de festas.
   Entra depois das restrições de saúde e de gosto: só filtra o que opts() já liberou. Se o
   tema não deixar nada numa refeição, vale o cardápio comum. */
const Tematicas = {
  CHAVE: 'passo-prato-tema',
  DIAS: 7,
  NOMES: {
    veg: 'Vegetariana',
    semfogo: 'Sem fogão',
    eco: 'Econômica',
    festas: 'De festas',
  } as Record<string, string>,
  /* o que se come sem levar ao fogo */
  CRUS: (
    'iogurte leite queijo mussarela ricota whey atum sardinha tofu grao ervilha milho ' +
    'pao paof aveia amendoim castanha banana maca laranja mamao manga morango goiaba caju ' +
    'cupuacu acai salada tomate cenoura cebola azeite'
  ).split(' '),
  FOGO: new RegExp(
    'caf[eé]|cozinh|cozid|frigideira|forno|asse|toste|doure|refog|frit|grelh|ferv|aque[cç]|' +
      'quente|esquent|mexid|derret|escald|vapor',
    'i',
  ),
  /* ligado enquanto se monta a compra da semana seguinte, que volta ao cardápio comum */
  fora: false,

  ler() {
    return Guardado.lerJson<{ id: string; ate: string } | null>(this.CHAVE, null);
  },

  /* o tema que vale hoje, ou vazio */
  ativa(): string {
    const t = this.fora ? null : this.ler();
    return t && today() <= t.ate && this.NOMES[t.id] ? t.id : '';
  },

  sem<T>(fazer: () => T): T {
    this.fora = true;
    try {
      return fazer();
    } finally {
      this.fora = false;
    }
  },

  cabe(o: PratoPontuado, id: string) {
    if (id === 'veg') return o.x[3].includes('v');
    if (id === 'eco') return o.pr === 1;
    if (id === 'semfogo')
      return (
        o.x[7] === id ||
        (o.f.every(k => this.CRUS.includes(k)) && !this.FOGO.test(`${o.x[0]} ${o.x[6] || ''}`))
      );
    return o.x[7] === id;
  },

  filtrar(lista: PratoPontuado[]) {
    const id = this.ativa();
    if (!id) return lista;
    const dentro = lista.filter(o => this.cabe(o, id));
    /* festas: café e lanche seguem comuns */
    return dentro.length ? dentro : lista;
  },

  /* treino e refeições juntos: parcial durante a semana; fechado do último dia até 7 depois */
  resumo() {
    const t = this.ler(),
      hoje = today();
    if (!t || !this.NOMES[t.id] || hoje > Compra.mais(t.ate, this.DIAS)) return null;
    const de = Compra.mais(t.ate, 1 - this.DIAS),
      fim = hoje < t.ate ? hoje : t.ate,
      naSemana = Object.values(docs).filter(v => v.date! >= de && v.date! <= fim),
      treinos = new Set(naSemana.filter(v => v.type == 'treino').map(v => v.date)).size,
      doTema = this.pratos(t.id),
      refeicoes = naSemana.filter(
        v =>
          v.type == 'meal' &&
          (v as Registro & { items: ItemRefeicao[] }).items.some(x => doTema.has(x.n)),
      ).length;
    return { id: t.id, fechado: hoje >= t.ate, treinos, refeicoes };
  },

  /* nomes de todos os pratos do cardápio que contam para o tema */
  pratos(id: string) {
    return new Set(
      MENU.flatMap(([, lista], i) =>
        lista
          .map(x => ({ x, f: x[4].split(' '), pr: faixaPreco(x, i) }) as PratoPontuado)
          .filter(o => this.cabe(o, id))
          .map(o => o.x[0]),
      ),
    );
  },

  frase() {
    const r = this.resumo();
    if (!r) return '';
    const n = (v: number, um: string, varios: string) => `${v} ${v === 1 ? um : varios}`;
    const plano = pf().dias?.length;
    const treino =
      n(r.treinos, 'dia de treino', 'dias de treino') +
      (r.fechado && plano ? ` (o plano tinha ${plano})` : '');
    const comida = n(r.refeicoes, 'refeição do tema', 'refeições do tema');
    const titulo = r.fechado ? `Semana ${this.NOMES[r.id].toLowerCase()}` : 'Até agora';
    return `${titulo}: ${treino} e ${comida}.`;
  },

  escolher(id: string) {
    if (id && this.NOMES[id])
      Guardado.gravarJson(this.CHAVE, { id, ate: Compra.mais(today(), this.DIAS - 1) });
    else Guardado.apagar(this.CHAVE);
    /* o tema muda os ingredientes: a compra da semana recomeça hoje */
    if (Compra.ler()) Compra.refazer();
    menuPick = [0, 0, 0, 0];
  },

  render() {
    $('tema').onclick = e => this.clique(e);
    const id = this.ativa();
    $('temaAtual').textContent = id
      ? `${this.NOMES[id]}, até ${CompraTela.data(this.ler()!.ate)}`
      : this.resumo()
        ? 'Resumo pronto'
        : '';
    const frase = this.frase();
    $('temaResumo').textContent = frase;
    $('temaResumo').hidden = !frase;
    $('temaItens').innerHTML = Object.entries(this.NOMES)
      .map(
        ([k, nome]) =>
          `<button type="button" class="fchip" data-tema="${k}" data-v="${k === id ? 1 : 0}" ` +
          `aria-pressed="${k === id}">${nome}</button>`,
      )
      .join('');
  },

  /* tocar no tema ligado desliga */
  clique(e: MouseEvent) {
    const k = e.target!.closest('button')?.dataset.tema;
    if (!k) return;
    this.escolher(k === this.ativa() ? '' : k);
    renderDiet();
    $('temaItens').querySelector<HTMLElement>(`[data-tema="${k}"]`)?.focus();
  },
};
window.Tematicas = Tematicas;
