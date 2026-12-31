/* Variedade do cardápio: alterna a base e a proteína dos pratos, sem criar receita nova. */
window.Variar = {
  /* cortes e versões do mesmo alimento contam como um só */
  IGUAL: {
    ovof: 'ovo',
    coxa: 'frango',
    moida: 'carne',
    musculo: 'carne',
    pintado: 'peixe',
    paof: 'pao',
  },
  PROTEINAS: [
    ...['frango', 'carne', 'porco', 'peixe', 'atum', 'sardinha', 'linguica'],
    ...['ovo', 'tofu', 'grao', 'lentilha'],
  ],
  /* massas e raízes que, repetidas no mesmo dia, deixam o cardápio igual */
  BASES: ['macarrao', 'cuscuz', 'tapioca', 'polenta', 'mandioca', 'cara'],
  nome(k: string) {
    return this.IGUAL[k] || k;
  },
  proteina(f: string[]) {
    const nomes = f.map(k => this.nome(k));
    return this.PROTEINAS.find(k => nomes.includes(k));
  },
  /* no café e no lanche manda a base (cuscuz, pão, fruta); no almoço e no jantar, a proteína */
  tipo(f: string[], refeicao: number) {
    return (refeicao % 2 && this.proteina(f)) || this.nome(f[0]);
  },
  /* pontos tirados do que já apareceu em outra refeição do dia; a proteína e a base pesam mais */
  repetido(f: string[], ja: Set<string>) {
    const nomes = [...new Set(f.map(k => this.nome(k)))].filter(k => ja.has(k));
    return nomes.reduce(
      (s, k) => s + (this.PROTEINAS.includes(k) || this.BASES.includes(k) ? 4 : 2),
      0,
    );
  },
  /* Entre os mais bem pontuados, um de cada tipo por vez, para dias seguidos serem diferentes.
     A folga de 5 fica abaixo da marca de saúde, que vale 6. */
  melhores(lista: PratoPontuado[], refeicao: number, max = 14) {
    const perto = (n: number) => lista.filter(o => o.sc >= lista[0].sc - n);
    /* com muitas receitas, o topo pode ser todo de poucos tipos: aí abre mais */
    const juntos = perto(1);
    const poucos = new Set(juntos.map(o => this.tipo(o.f, refeicao))).size < 7;
    const base = juntos.length < max || poucos ? perto(5) : juntos;
    const filas = new Map<string, PratoPontuado[]>();
    for (const o of base) {
      const t = this.tipo(o.f, refeicao);
      filas.set(t, [...(filas.get(t) || []), o]);
    }
    const saida = [];
    for (let n = 0; saida.length < Math.min(max, base.length); n++)
      for (const fila of filas.values()) if (fila[n] && saida.length < max) saida.push(fila[n]);
    return saida;
  },
  /* O prato do dia é o seguinte da roda. Se ele repete a proteína ou a base de hoje, ou passa
     da proteína do dia, a vez vai para os outros, também um por dia. */
  doDia(top: PratoPontuado[], dia: number) {
    const girar = (L: PratoPontuado[]) => [
      ...L.slice(dia % L.length),
      ...L.slice(0, dia % L.length),
    ];
    const roda = girar(top);
    const livres = top.filter(o => o.rep! < 4);
    if (roda[0].rep! < 4 || !livres.length) return roda;
    return [...girar(livres), ...roda.filter(o => o.rep! >= 4)];
  },
  /* pontos tirados na semana: o mesmo tipo muitas vezes ou dois dias seguidos */
  semana(
    o: PratoPontuado,
    refeicao: number,
    vezes: Record<string, number>,
    ontem?: PratoPontuado | null,
  ) {
    const tipos = this.tipos(o.f, refeicao);
    const seguido = ontem && !ontem.fixa && this.tipos(ontem.f, refeicao).includes(tipos[0]);
    const demais = tipos.reduce((s, t) => s + Math.max(0, (vezes[(refeicao % 2) + t] || 0) - 1), 0);
    return 2 * demais + (seguido ? 4 : 0);
  },
  /* o tipo do prato e, no almoço e no jantar, também a massa ou a raiz */
  tipos(f: string[], refeicao: number) {
    const base = refeicao % 2 ? f.map(k => this.nome(k)).filter(k => this.BASES.includes(k)) : [];
    return [...new Set([this.tipo(f, refeicao), ...base])];
  },
  /* Reforço do lanche: serve o que cobre a proteína que falta (ou chega perto do maior) e, entre
     esses, a parte das calorias que cabe a cada reforço. Na semana, dá preferência ao que já está
     na lista de compras (`casa`). O que sobra muda conforme o dia. */
  reforco(
    lista: PratoPontuado[],
    proteina: number,
    kcal: number,
    dia: DiaCardapio,
    extras: PratoPontuado[],
    casa?: Set<string>,
  ) {
    const cobre = (L: PratoPontuado[], n: 1 | 2, falta: number) => {
      const maior = Math.max(...L.map(o => o.x[n]));
      return L.filter(o => o.x[n] >= Math.min(falta, maior * 0.9));
    };
    const servem = cobre(cobre(lista, 2, proteina), 1, kcal / Math.max(1, 3 - extras.length));
    const comidos = new Set([...dia, ...extras].filter(Boolean).map(o => this.tipo(o!.f, 1)));
    const novos = servem.filter(o => !comidos.has(this.tipo(o.f, 1)));
    const faltam = (o: PratoPontuado) =>
      casa ? o.f.filter(k => !casa.has(k.replace('ovof', 'ovo'))).length : 0;
    const menos = (L: PratoPontuado[]) => L.filter(o => faltam(o) === Math.min(...L.map(faltam)));
    const L = menos(novos.length ? novos : servem);
    const melhor = Math.max(...L.map(o => o.sc));
    const top = L.filter(o => o.sc >= melhor - 3);
    const nomes = dia.map(o => o?.x[0] || '').join('');
    const conta = [...nomes].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7);
    return top[conta % top.length];
  },
};
