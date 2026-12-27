/* "Faltou algo": o ingrediente que acabou dá lugar a um parecido, com o peso recalculado, em
   todas as refeições de hoje que o usam. Só entra o que já aparece em prato que a pessoa pode
   comer. Linguiça pode sair, mas nunca entra. Na compra da semana, o que acabou conta como
   zerado. */
const Troca = {
  CHAVE: 'passo-prato-troca',
  /* o que troca com o quê, e o que a porção nova iguala: 2 proteína, 1 calorias, 0 peso */
  GRUPOS: [
    [
      2,
      'frango coxa carne moida musculo porco peixe pintado atum sardinha linguica ovo tofu grao lentilha',
    ],
    [1, 'feijao preto fradinho lentilha grao ervilha'],
    [1, 'arroz integral macarrao batata doce mandioca cuscuz polenta cara'],
    [1, 'pao paof tapioca cuscuz'],
    [1, 'leite iogurte'],
    [1, 'queijo mussarela ricota'],
    [1, 'banana maca laranja mamao manga morango goiaba caju'],
    [0, 'salada couve repolho tomate cenoura beterraba vagem brocolis abobora abobrinha chuchu'],
    [1, 'aveia castanha amendoim'],
  ] as [number, string][],
  /* cartão que está perguntando o que acabou */
  pedindo: null as number | null,

  ler(): Record<string, TrocaDoDia> {
    const t = Guardado.lerJson<TrocasGuardadas | null>(this.CHAVE, null);
    return t?.dia === today() ? t.r : {};
  },

  gravar(r: Record<string, TrocaDoDia>) {
    Guardado.gravarJson(this.CHAVE, { dia: today(), r });
  },

  chave(k: string) {
    return k === 'ovof' ? 'ovo' : k;
  },

  grupo(k: string) {
    return this.GRUPOS.find(([, ids]) => ids.split(' ').includes(this.chave(k)));
  },

  nome(k: string) {
    return FOOD[k][0].toLowerCase();
  },

  /* ingredientes que a refeição i aceita: os dos pratos que passam nas regras da pessoa */
  permitidos(i: number) {
    const todos = Compra.livre(() => MENU.flatMap((_, j) => saudaveis(opts(j, []))));
    const tem = new Set(todos.flatMap(o => o.f.map(k => this.chave(k))));
    const sem = window.Remedios?.analise(pf(), false).sem[i];
    for (const k of sem?.comidas || []) tem.delete(k);
    return tem;
  },

  gramas(x: Prato) {
    return Object.fromEntries(
      x[4].split(' ').map((k): Porcao => [k, x[5] ? x[5][k] : FOOD[k][4]]),
    ) as Gramas;
  },

  /* peso do substituto, entre meia e duas porções (ovo: até 3 unidades) */
  peso(de: string, para: string, g: number) {
    const [j] = this.grupo(de)!,
      porcao = FOOD[para][4],
      igual = j ? (g * (FOOD[de][j] as number)) / (FOOD[para][j] as number) : g,
      passo = para === 'ovo' ? porcao : 5;
    return Math.round(clamp(igual, porcao / 2, porcao * (para === 'ovo' ? 3 : 2)) / passo) * passo;
  },

  /* substitutos para k no prato: primeiro o que tem em casa, o da época e o mais comum */
  opcoes(i: number, x: Prato, k: string, fora: string[] = []) {
    const grupo = this.grupo(k);
    if (!grupo) return [];
    const pode = this.permitidos(i),
      usa = new Set([...x[4].split(' '), k, ...fora].map(v => this.chave(v))),
      resta = Compra.ativa() ? Compra.estoque() : null,
      g = this.gramas(x)[k];
    const nota = (p: string) =>
      (resta && (resta[p] || 0) >= this.peso(k, p, g) ? 100 : 0) +
      (window.Safra?.tem(p, today()) ? 10 : 0) -
      3 * CP[p][1] -
      CP[p][0] / 10;
    return grupo[1]
      .split(' ')
      .filter(p => p !== 'linguica' && FOOD[p] && pode.has(p) && !usa.has(p))
      .sort((a, b) => nota(b) - nota(a));
  },

  /* o prato com uma troca feita: ingredientes, peso, calorias, proteína e preparo */
  mudar(x: Prato, de: string, para: string): Prato {
    const g = this.gramas(x);
    if (!(de in g) || !FOOD[para]) return x;
    const novo = this.peso(de, para, g[de]),
      soma = (j: 1 | 2) => x[j] + (FOOD[para][j] * novo - FOOD[de][j] * g[de]) / 100;
    const y = [...x] as Prato;
    const gramas = Object.entries(g).map(([k, v]): Porcao => (k === de ? [para, novo] : [k, v]));
    y[1] = Math.max(0, Math.round(soma(1) / 10) * 10);
    y[2] = Math.max(0, Math.round(soma(2)));
    y[4] = gramas.map(([k]) => k).join(' ');
    y[5] = Object.fromEntries(gramas);
    if (x[6]) y[6] = `Use ${this.nome(para)} no lugar de ${this.nome(de)}. ${x[6]}`;
    return y;
  },

  /* o prato trocado da refeição i; uma regra nova ou "não gostei" desfaz a troca */
  prato(i: number): PratoPontuado | null {
    const t = this.ler()[i];
    if (!t) return null;
    const o = Compra.livre(() => opts(i, [])).find(o => o.x[0] === t.n);
    if (!o) return null;
    const pode = this.permitidos(i);
    if (!t.pares.every(([, para]) => pode.has(para))) return null;
    const x = t.pares.reduce((x, [de, para]) => this.mudar(x, de, para), o.x);
    const f = x[4].split(' ');
    return { ...o, x, f, rep: 0, falta: [], troca: t.pares };
  },

  /* k acabou: troca nesta refeição e nas outras de hoje que ainda vão usar */
  marcar(i: number, k: string) {
    const trocas = this.ler(),
      comidas = new Set(mealsOf(today()).map(([, m]) => m.name)),
      sumiu = [...new Set(Object.values(trocas).flatMap(t => t.pares.map(([de]) => de)))];
    const antes = Prato.atuais();
    MENU.forEach(([refeicao], j) => {
      const [x, , o] = pickOf(j);
      if (!x || o!.fixa || o!.marmita || (j !== i && comidas.has(refeicao))) return;
      const usa = x[4].split(' ').filter(v => this.chave(v) === this.chave(k));
      for (const de of usa) {
        const para = this.opcoes(j, x, de, sumiu)[0];
        if (!para) continue;
        const t = trocas[j] || { n: x[0], pares: [] };
        trocas[j] = { n: t.n, pares: [...t.pares, [de, para]] };
      }
    });
    this.pedindo = null;
    if (!trocas[i]?.pares.some(([de]) => this.chave(de) === this.chave(k))) return false;
    Compra.acabou(this.chave(k));
    this.gravar(trocas);
    Prato.manter(antes, i);
    return true;
  },

  /* próxima opção para a última troca do cartão */
  outra(i: number) {
    const trocas = this.ler(),
      t = trocas[i];
    const o = Compra.livre(() => opts(i, [])).find(o => o.x[0] === t?.n);
    if (!o) return;
    const feitos = t.pares.slice(0, -1),
      [de, atual] = t.pares.at(-1)!;
    const x = feitos.reduce((x, [a, b]) => this.mudar(x, a, b), o.x);
    const sumiu = Object.values(trocas).flatMap(t => t.pares.map(([de]) => de));
    const L = this.opcoes(i, x, de, sumiu);
    if (!L.length) return;
    trocas[i] = { n: t.n, pares: [...feitos, [de, L[(L.indexOf(atual) + 1) % L.length]]] };
    this.gravar(trocas);
  },

  desfazer(i: number) {
    const trocas = this.ler(),
      pares = trocas[i]?.pares || [];
    const antes = Prato.atuais();
    delete trocas[i];
    this.gravar(trocas);
    const sumidos = Object.values(trocas).flatMap(t => t.pares.map(([de]) => this.chave(de)));
    for (const [de] of pares) if (!sumidos.includes(this.chave(de))) Compra.voltou(this.chave(de));
    Prato.manter(antes, i);
  },

  /* chips "o que acabou?" ou o resumo da troca, dentro do cartão */
  html(i: number, x: Prato, o: PratoPontuado) {
    if (this.pedindo === i) {
      const chips = x[4]
        .split(' ')
        .filter(k => this.grupo(k))
        .map(k => `<button class="fchip" data-acabou="${k}" data-i="${i}">${FOOD[k][0]}</button>`);
      return (
        `<div class="tip small" role="group" aria-label="O que acabou"><p>O que acabou?</p>` +
        `<div class="row flist">${chips.join('')}` +
        `<button class="link" data-faltou="${i}">Cancelar</button></div></div>`
      );
    }
    if (!o.troca) return '';
    const linhas = o.troca.map(([de, para]) => `${this.nome(para)} no lugar de ${this.nome(de)}`);
    return (
      `<p class="tip small">Troca: ${esc(linhas.join('; '))}. ` +
      `<button class="link" data-outra="${i}">Outra opção</button> ` +
      `<button class="link" data-volta-troca="${i}">Desfazer</button></p>`
    );
  },

  botao(i: number, x: Prato, o: PratoPontuado) {
    if (o.marmita || o.fixa || this.pedindo === i || !x[4].split(' ').some(k => this.grupo(k)))
      return '';
    return `<button class="link" data-faltou="${i}">Faltou algo</button>`;
  },

  /* toque num botão do cartão; devolve falso quando não é daqui */
  clique(b: HTMLElement) {
    const d = b.dataset;
    if (d.faltou) {
      this.pedindo = this.pedindo === +d.faltou ? null : +d.faltou;
      renderMenu();
    } else if (d.acabou) {
      const ok = this.marcar(+d.i!, d.acabou);
      redesenharSemana();
      toast(
        ok
          ? 'Trocado. Porções recalculadas.'
          : 'Não achei troca que sirva para você. Use "Trocar" para ver outro prato.',
      );
    } else if (d.outra) {
      this.outra(+d.outra);
      redesenharSemana();
    } else if (d.voltaTroca) {
      this.desfazer(+d.voltaTroca);
      redesenharSemana();
    } else return false;
    return true;
  },
};
window.Troca = Troca;
