/* Meta de cada refeição: quanto do dia cabe no café, no almoço, no lanche e no jantar. A divisão é
   escolha do app: segue o tamanho dos pratos do cardápio, com um pouco mais de proteína no café e
   no lanche. Comer demais ou de menos numa refeição não muda a meta das outras. */
const Metas = {
  KCAL: [0.25, 0.35, 0.15, 0.25],
  PROT: [0.2, 0.35, 0.15, 0.3],
  /* daqui para cima, 10% do dia viram um segundo lanche */
  GRANDE: 2500,

  /* a energia que monta o cardápio; sem número na tela, a de referência */
  energia(p = pf(), G = goals()) {
    return (p.nums != 'nao' && G.kcal) || referenciaKcal(p);
  },

  /* por refeição; a que a pessoa nunca faz (no dia `wd`) divide a parte dela com as outras */
  dia(wd?: number): (MetaRefeicao | null)[] {
    const p = pf(),
      G = goals(),
      total = this.energia(p, G);
    if (!total) return MENU.map(() => null);
    const faz = MENU.map((_, i) => !window.Remedios || Remedios.faz(p, i, wd));
    const parte = (partes: number[], i: number) =>
      partes[i] / partes.reduce((s, v, j) => s + (faz[j] ? v : 0), 0);
    const nasRefeicoes = total >= this.GRANDE ? 0.9 : 1;
    return MENU.map((_, i) =>
      faz[i]
        ? {
            kcal: total * nasRefeicoes * parte(this.KCAL, i),
            p: (G.p || 0) * parte(this.PROT, i),
          }
        : null,
    );
  },

  /* a porção não pode crescer: semaglutida com enjoo ou intestino alterado, e refeição pulada
     com risco de hipoglicemia */
  parada(p = pf()) {
    return !!(p.care.m.glp1 && p.gi.length) || !!window.Remedios?.travado(p);
  },

  /* quem vê calorias e proteína de cada refeição. Gestação e amamentação não têm meta; com a
     porção parada, a meta da refeição também não aparece. */
  mostra(p = pf(), G = goals()) {
    return p.nums != 'nao' && !!G.kcal && !p.care.d.gest && !p.care.d.renal && !this.parada(p);
  },

  /* até onde a porção pode ir. Com doença ou saúde por responder, nada passa de 1,5. */
  maior(p = pf()) {
    const total = this.energia(p),
      doente = !!p.doe.length || !!p.pend;
    if (p.care.m.glp1) return 1.25;
    return doente ? 1.5 : total >= 3500 ? 2 : total >= 3000 ? 1.75 : 1.5;
  },

  /* a porção só encolhe quando o prato passa 10% da meta da refeição */
  menor(x: Prato, meta: MetaRefeicao) {
    const p = pf(),
      magro = imc(p) > 0 && imc(p) < 18.5;
    return !p.care.noDef && !!goals().kcal && !magro && x[1] > meta.kcal * 1.1 ? 0.75 : 1;
  },

  porcao(x: Prato, meta: MetaRefeicao | null) {
    const p = pf();
    /* refeição pulada vale só para hoje: essa trava fica em planoHoje e na lista de troca */
    if (!meta || !x[1] || (p.care.m.glp1 && p.gi.length)) return 1;
    return clamp(Math.round((meta.kcal / x[1]) * 4) / 4, this.menor(x, meta), this.maior(p));
  },

  /* "Cerca de 600 kcal e 35 g de proteína" */
  rotulo(i: number) {
    const m = this.mostra() ? this.dia()[i] : null;
    if (!m) return '';
    const prot = m.p ? ` e ${R(Math.round(m.p / 5) * 5)} g de proteína` : '';
    return `Cerca de ${R(Math.round(m.kcal / 10) * 10)} kcal${prot}`;
  },
};
window.Metas = Metas;
