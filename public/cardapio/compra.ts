/* Compra da semana: os ingredientes ficam fixos por 7 dias e o cardápio é refeito todo dia só
   com eles. No dia em que a lista nasce ela ainda muda; copiar a lista ou virar o dia fixa.
   As regras de saúde vêm antes: opts() já tirou o que a pessoa não pode comer. */
const Compra = {
  CHAVE: 'passo-prato-compra',
  DIAS: 7,
  /* o que dura e pode sobrar para a semana seguinte */
  DURAM: [
    ...['arroz', 'integral', 'feijao', 'preto', 'fradinho', 'lentilha', 'grao', 'macarrao'],
    ...['cuscuz', 'tapioca', 'aveia', 'pipoca', 'amendoim', 'castanha', 'azeite', 'atum'],
    ...['sardinha', 'ovo', 'cebola'],
  ],
  /* dia que está sendo montado (vazio: hoje) e o que os dias já montados vão gastar */
  alvo: '',
  reservado: {} as Gramas,
  /* acima de zero, opts() ignora a compra (Despensa, lista nova) */
  solta: 0,
  texto: '',
  dados: null as CompraGuardada | null,
  escolha: null as { marca: string; nomes: string[] } | null,

  mais(dia: string, n: number) {
    const [a, m, d] = dia.split('-').map(Number);
    return iso(new Date(a, m - 1, d + n));
  },

  ler(): CompraGuardada | null {
    const texto = Guardado.ler(this.CHAVE) || '';
    if (texto === this.texto) return this.dados;
    this.texto = texto;
    const r = Guardado.lerJson<CompraGuardada | null>(this.CHAVE, null);
    const inteiro = r?.v === 1 && [r.itens, r.dias, r.previsto, r.gasto].every(x => x);
    this.dados = inteiro ? r : null;
    return this.dados;
  },

  gravar(r: CompraGuardada) {
    if (JSON.stringify(r) === this.texto) return;
    this.texto = JSON.stringify(r);
    this.dados = r;
    Guardado.gravar(this.CHAVE, this.texto);
  },

  livre<T>(fazer: () => T): T {
    this.solta++;
    try {
      return fazer();
    } finally {
      this.solta--;
    }
  },

  /* a compra que vale hoje, quando já está fixa */
  ativa(): CompraGuardada | null {
    if (this.solta) return null;
    const r = this.ler(),
      hoje = today();
    if (!r || hoje < r.de || hoje > r.ate || pend(pf())) return null;
    return r.firme || r.de < hoje ? r : null;
  },

  dia() {
    return this.alvo || today();
  },

  /* gramas prontos que um prato usa */
  usa(x: Prato) {
    const uso: Record<string, number> = {};
    for (const k of x[4].split(' ')) {
      const id = k === 'ovof' ? 'ovo' : k;
      uso[id] = (uso[id] || 0) + (x[5] ? x[5][k] : FOOD[k][4]);
    }
    return uso;
  },

  somar(uso: Gramas, x: Prato, f = 1) {
    for (const [k, g] of Object.entries(this.usa(x))) uso[k] = (uso[k] || 0) + g * f;
    return uso;
  },

  nomes(dia: DiaCardapio) {
    return dia.map(o => o?.x[0] || '');
  },

  usoDoDia(dia: DiaCardapio, plano: PlanoDoDia) {
    const uso: Gramas = {};
    dia.forEach((o, i) => {
      if (o && !o.fixa) this.somar(uso, o.x, o.marmita ?? plano.f[i]);
    });
    for (const o of plano.extras) this.somar(uso, o.x);
    return uso;
  },

  /* O que ainda deve ter em casa: tira o cardápio de cada dia que passou. */
  estoque() {
    const r = this.ler(),
      resta = { ...r!.itens };
    const tirar = (uso: Gramas) => {
      for (const k in uso) resta[k] = Math.max(0, (resta[k] || 0) - uso[k]);
    };
    tirar(r!.acabou || {});
    for (let d = r!.de; d < today(); d = this.mais(d, 1))
      tirar(r!.gasto[d] || r!.refeito?.[d] || r!.previsto[d] || {});
    tirar(this.reservado);
    return resta;
  },

  /* acabou antes da hora: o que a conta ainda via em casa deixa de existir */
  acabou(k: string) {
    if (!this.ativa()) return;
    const resta = this.estoque()[k] || 0,
      r = this.ler()!;
    if (resta) this.gravar({ ...r, acabou: { ...r.acabou, [k]: (r.acabou?.[k] || 0) + resta } });
  },

  /* comprou de novo, ou foi engano */
  voltou(k: string) {
    const r = this.ler();
    if (!r?.acabou?.[k]) return;
    const { [k]: _, ...acabou } = r.acabou;
    this.gravar({ ...r, acabou });
  },

  /* O que sobra depois de separar o que os próximos dias vão usar: porção maior, reforço e troca
     saem daqui, para o fim da semana não ficar sem comida. */
  sobraHoje(nomes: string[] | null = null) {
    const r = this.ler(),
      feito = nomes && !this.alvo ? { dia: today(), nomes } : r!.hoje,
      resta = this.estoque(),
      { previsto } = this.efetivar(r!, feito);
    for (const d of this.depois(r!, this.dia()))
      for (const k in previsto[d]) resta[k] = (resta[k] || 0) - previsto[d][k];
    return resta;
  },

  /* ingredientes que faltam para o prato, com 5% de folga no peso */
  falta(x: Prato, resta: Gramas, f = 1) {
    return Object.entries(this.usa(x))
      .filter(([k, g]) => k !== 'azeite' && (resta[k] || 0) * 1.05 + 1 < g * f)
      .map(([k]) => k);
  },

  /* o que o dia tinha no papel; hoje, vale a última troca que a pessoa fez */
  previstos() {
    const r = this.ler(),
      dia = this.dia();
    if (dia !== today()) return this.trocados(r!)[dia] || [];
    const marca = dia + r!.de;
    if (this.escolha?.marca !== marca) {
      this.escolha = { marca, nomes: r!.hoje?.dia === dia ? r!.hoje.nomes : r!.dias[dia] || [] };
      menuPick = [0, 0, 0, 0];
    }
    return this.escolha.nomes;
  },

  /* Trocar é inverter dias: se o prato de hoje era de outro dia, esse dia fica com o que saiu. */
  trocados(r: CompraGuardada, feito: DiaEscolhido | null | undefined = r.hoje) {
    const dias = { ...r.dias };
    if (!feito || !dias[feito.dia]) return dias;
    feito.nomes.forEach((nome, i) => {
      const saiu = r.dias[feito.dia][i];
      if (!nome || nome === saiu) return;
      const d = this.depois(r, feito.dia).find(x => r.dias[x][i] === nome);
      if (d) dias[d] = dias[d].map((n, j) => (j === i ? saiu : n));
    });
    return dias;
  },

  depois(r: CompraGuardada, dia: string) {
    return Object.keys(r.dias).filter(d => d > dia);
  },

  /* Chamado por opts(): deixa só o que dá para fazer com a compra, o previsto na frente.
     Se nada der, ficam os que precisam de menos coisa, com `falta` dizendo o quê. */
  ordenar(L: PratoPontuado[], i: number, antes: DiaCardapio) {
    const resta = this.estoque(),
      folga = this.sobraHoje(this.alvo ? null : this.previstos());
    for (const o of antes)
      if (o && !o.fixa)
        for (const [k, g] of Object.entries(this.usa(o.x)))
          for (const q of [resta, folga]) q[k] = (q[k] || 0) - g;
    const nome = this.previstos()[i],
      r = this.ler(),
      /* o previsto pode ter entrado na lista com porção menor que 1 */
      porcoes = r!.porcoes?.[this.dia()],
      menor = Math.min(1, (typeof porcoes == 'object' ? porcoes[i] : porcoes) || 1);
    for (const o of L) {
      o.falta = this.falta(o.x, resta, o.x[0] === nome ? menor : 1);
      o.sc -= o.rep!;
    }
    const menos = Math.min(...L.map(o => o.falta!.length));
    const dao = paraRodar(L.filter(o => o.falta!.length === menos));
    /* depois do previsto, os pratos de outros dias: trocar entre eles não gasta nada a mais */
    const outros = new Set(this.depois(r!, this.dia()).map(d => r!.dias[d][i]));
    const nota = (o: PratoPontuado) =>
      (o.x[0] === nome ? 100 : outros.has(o.x[0]) && !this.alvo ? 50 : 0) +
      (this.falta(o.x, folga, o.x[0] === nome ? menor : 1).length ? 0 : 30) +
      o.sc;
    const ordem = [...dao].sort((a, b) => nota(b) - nota(a));
    if (menos) return ordem.slice(0, 5);
    if (ordem.length > 1) return ordem;
    /* só um prato possível: mostra os que pedem menos coisa, com o aviso do que falta */
    const quase = paraRodar(L.filter(o => o.falta!.length));
    return [...ordem, ...quase.sort((a, b) => a.falta!.length - b.falta!.length)].slice(0, 5);
  },

  /* maiores porções que cabem no que resta */
  porcao(dia: DiaCardapio, f: number[]) {
    const resta = this.sobraHoje(this.nomes(dia));
    for (;;) {
      const faltam = Object.entries(this.usoDoDia(dia, { f, extras: [] }))
        .filter(([k, g]) => k !== 'azeite' && g > (resta[k] || 0) * 1.05 + 1)
        .map(([k]) => k);
      /* só encolhe a refeição que usa o que não dá */
      const usa = (o: PratoPontuado | null) =>
        !!o && !o.fixa && Object.keys(this.usa(o.x)).some(k => faltam.includes(k));
      if (!f.some((v, i) => v > 1 && usa(dia[i] || null))) return f;
      f = f.map((v, i) =>
        v > 1 && usa(dia[i] || null) ? Math.max(1, Math.round(v * 20 - 1) / 20) : v,
      );
    }
  },

  /* reforços que cabem no que resta depois das refeições do dia */
  reforcos(lista: PratoPontuado[], dia: DiaCardapio, plano: PlanoDoDia) {
    const resta = this.sobraHoje(this.nomes(dia)),
      uso = this.usoDoDia(dia, plano);
    for (const k in uso) resta[k] = (resta[k] || 0) - uso[k];
    const dao = lista.filter(o => !this.falta(o.x, resta).length);
    const nomes = this.ler()!.extras[this.dia()] || [];
    const previsto = dao.filter(o => nomes.includes(o.x[0]));
    return previsto.length ? previsto : dao;
  },

  /* o resto da semana, refeito com o que sobrou */
  restante() {
    const r = this.ler(),
      dias: DiaCardapio[] = [],
      planos: PlanoDoDia[] = [];
    this.reservado = {};
    try {
      for (let d = today(), n = 0; d <= r!.ate; d = this.mais(d, 1), n++) {
        this.alvo = n ? d : '';
        const dia = n ? this.montarDia(n) : MENU.map((_, i) => pickOf(i)[2] || null);
        const plano = n ? planoDia(dia, undefined, 0, (new Date().getDay() + n) % 7) : planoHoje();
        dias.push(dia);
        planos.push(plano);
        const uso = this.usoDoDia(dia, plano);
        for (const k in uso) this.reservado[k] = (this.reservado[k] || 0) + uso[k];
      }
      return { dias, planos, sobra: this.estoque() };
    } finally {
      this.alvo = '';
      this.reservado = {};
    }
  },

  montarDia(n: number) {
    const p = pf(),
      wd = (new Date().getDay() + n) % 7,
      dia: DiaCardapio = [];
    MENU.forEach((_, i) => {
      if (window.Remedios && !Remedios.faz(p, i, wd)) return dia.push(null);
      const fixa = window.fixaDe?.(p, i, wd);
      if (fixa) return dia.push(pratoFixo(fixa, i));
      const pote = window.Marmita?.prato(i, this.mais(today(), n));
      dia.push(pote || opts(i, dia)[0] || null);
    });
    return dia;
  },

  /* transforma a semana calculada em uma compra guardada */
  montar(s: SemanaCardapio, de: string, extra: Partial<CompraGuardada> = {}): CompraGuardada {
    const datas = s.dias.map((_, n) => this.mais(de, n));
    const porDia = <T>(f: (n: number) => T): Record<string, T> =>
      Object.fromEntries(datas.map((d, n) => [d, f(n)]));
    const q = quantidades(s.dias, s.planos);
    return {
      v: 1,
      de,
      ate: this.mais(de, this.DIAS - 1),
      itens: q.gramas,
      fora: q.fora,
      custo: s.total,
      dias: porDia(n => s.dias[n].map(o => o?.x[0] || '')),
      extras: porDia(n => s.planos[n].extras.map(o => o.x[0])),
      porcoes: porDia(n => s.planos[n].f),
      previsto: porDia(n => this.usoDoDia(s.dias[n], s.planos[n])),
      gasto: {},
      ...extra,
    };
  },

  /* Antes de desenhar: vira a semana. A compra já anunciada entra fixa; sem ela, nasce outra. */
  virar() {
    const r = this.ler();
    if (!r?.prox || today() <= r.ate || today() > r.prox.ate) return;
    this.escolha = null;
    this.gravar({ ...r.prox, firme: true });
  },

  /* A semana que a tela mostra. Enquanto a compra não está fixa, cada mudança refaz a lista. */
  semana(): SemanaCardapio & { r: CompraGuardada | null } {
    this.virar();
    if (pend(pf())) return { ...semana(), r: null };
    if (this.ativa()) return this.fixa();
    const velha = this.ler(),
      nova = velha?.de === today();
    /* guarda a compra anterior para não trocar de alimento sem necessidade */
    const antes = nova ? velha.antes : velha?.itens;
    const s = this.livre(() => semana({ antes }));
    const r = this.montar(s, today(), { antes });
    this.gravar(r);
    return { ...s, r };
  },

  fixa(): SemanaCardapio & { r: CompraGuardada } {
    let r = this.ler()!;
    /* virou o dia: as trocas de ontem passam a valer no resto da semana */
    if (r!.hoje && r!.hoje.dia < today()) this.gravar({ ...r, ...this.efetivar(r!), hoje: null });
    /* refeição pulada hoje não perde o prato previsto */
    const previstos = this.previstos();
    const nomes = MENU.map((_, i) => pickOf(i)[2]?.x[0] || previstos[i] || '');
    /* o resto da semana já parte das trocas de hoje */
    this.gravar({ ...this.ler()!, hoje: { dia: today(), nomes } });
    const { dias, planos, sobra } = this.restante();
    r = this.ler()!;
    r = {
      ...r,
      gasto: { ...r!.gasto, [today()]: this.usoDoDia(this.comTrocas(dias[0]), planos[0]) },
      /* se a pessoa não abrir o app num dia, vale o que estava previsto para ele */
      refeito: { ...r!.refeito, ...this.usos(dias, planos) },
    };
    r!.prox = today() >= this.mais(r!.ate, -1) ? this.proxima(r!, sobra) : null;
    this.gravar(r!);
    return { dias, planos, total: r!.custo, orc: +pf().orc || 0, r };
  },

  /* o gasto de hoje conta o ingrediente que entrou no lugar do que acabou */
  comTrocas(dia: DiaCardapio): DiaCardapio {
    return dia.map((o, i) => {
      const t = o && !o.fixa && !o.marmita ? window.Troca?.prato(i) : null;
      return t && t.x[0] === o!.x[0] ? t : o;
    });
  },

  /* o plano com as trocas, e o gasto de cada dia já invertido */
  efetivar(r: CompraGuardada, feito: DiaEscolhido | null | undefined = r.hoje) {
    const dias = this.trocados(r, feito),
      previsto = { ...r.previsto };
    const prato = (nome: string, i: number) =>
      window.Prato ? Prato.versao(nome, i) : MENU[i][1].find(y => y[0] === nome);
    for (const d in dias) {
      /* cada dia tem a sua porção */
      /* lista antiga guardava uma porção só para o dia */
      const porcoes = r.porcoes?.[d] ?? 1;
      dias[d].forEach((nome, i) => {
        if (nome === r.dias[d][i]) return;
        const entra = prato(nome, i),
          sai = prato(r.dias[d][i], i);
        previsto[d] = { ...previsto[d] };
        const f = typeof porcoes == 'number' ? porcoes : porcoes[i] || 1;
        if (entra) this.somar(previsto[d], entra, f);
        if (sai) this.somar(previsto[d], sai, -f);
      });
    }
    return { dias, previsto };
  },

  usos(dias: DiaCardapio[], planos: PlanoDoDia[]) {
    const dia = (n: number) => this.mais(today(), n);
    return Object.fromEntries(dias.map((d, n) => [dia(n), this.usoDoDia(d, planos[n])]));
  },

  /* A próxima compra parte dos mesmos alimentos e desconta o que dura e vai sobrar. */
  proxima(r: CompraGuardada, sobra: Gramas): CompraGuardada {
    const p = pf(),
      de = this.mais(r.ate, 1);
    const perfil = JSON.stringify([
      p,
      goals(),
      window.Favoritos?.ler(),
      window.Marmita?.ler(),
      window.Passo?.assinatura(),
    ]);
    const sig = [...perfil].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 1e9, 7);
    if (r.prox?.de === de && (r.prox.copiada || r.prox.sig === sig)) return r.prox;
    const inicio = Math.round((Date.parse(de) - Date.parse(today())) / 864e5);
    /* o tema dura só a semana atual */
    const calcular = () => this.livre(() => semana({ antes: r.itens, inicio }));
    const s = window.Tematicas ? Tematicas.sem(calcular) : calcular();
    const resta = Object.fromEntries(
      this.DURAM.filter(k => sobra[k] > 0).map(k => [k, Math.floor(sobra[k])]),
    );
    const nova = this.montar(s, de, { antes: r.itens, sobra: resta, sig });
    return { ...nova, mudou: this.comparar(r, nova) };
  },

  /* gramas a comprar, já sem a sobra */
  comprar(r: CompraGuardada): Gramas {
    const pares = Object.entries(r.itens).map(([k, g]): Porcao => [k, g - (r.sobra?.[k] || 0)]);
    return Object.fromEntries(pares.filter(([k, g]) => g > FOOD[k][4] * 0.1));
  },

  /* só o que muda mais de 30%, para a lista não virar ruído */
  comparar(velha: CompraGuardada, nova: CompraGuardada) {
    const a = this.comprar(velha),
      b = this.comprar(nova);
    const m: MudancasCompra = { novos: [], mais: [], menos: [], nao: [] };
    for (const k in b) {
      if (!velha.itens[k]) m.novos.push([k, b[k]]);
      else if (b[k] > (a[k] || 0) * 1.3) m.mais.push([k, b[k], a[k] || 0]);
      else if (b[k] < (a[k] || 0) * 0.7) m.menos.push([k, b[k], a[k]]);
    }
    for (const k in a) if (!b[k]) m.nao.push([k]);
    return m;
  },

  /* foi às compras: a lista de hoje não muda mais */
  fixar() {
    const r = this.ler();
    if (!r || r.firme || r.de !== today() || pend(pf())) return;
    const nomes = MENU.map((_, i) => pickOf(i)[0]?.[0] || '');
    this.escolha = null;
    this.gravar({ ...r, firme: true, hoje: { dia: today(), nomes } });
  },

  refazer() {
    const r = this.ler();
    this.escolha = null;
    menuPick = [0, 0, 0, 0];
    this.gravar({ ...r!, de: today(), ate: today(), firme: false, antes: r!.itens, prox: null });
  },
};
window.Compra = Compra;
