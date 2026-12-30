/* "O que tenho em casa": marca os ingredientes e vê as receitas que dá para fazer.
   As receitas vêm de opts(), que já tira o que a pessoa não come ou não pode. */
const Despensa = {
  CHAVE: 'passo-prato-despensa',
  /* azeite e óleo entram como tempero: não precisa marcar */
  BASICOS: ['azeite'],

  /* as que estão à mostra, para o botão "Comi isso" */
  prontas: [] as ReceitaDaDespensa[],

  ler() {
    return new Set(Guardado.lerJson<string[]>(this.CHAVE, []));
  },

  gravar(tem: Set<string>) {
    Guardado.gravarJson(this.CHAVE, [...tem]);
  },

  chave(k: string) {
    return k == 'ovof' ? 'ovo' : k;
  },

  precisa(prato: string[] | Prato) {
    const nomes = prato[4].split(' ').map(k => this.chave(k));
    return [...new Set(nomes)].filter(k => !this.BASICOS.includes(k));
  },

  /* todos os ingredientes que aparecem em alguma receita, por nome */
  ingredientes() {
    const todos = new Set(MENU.flatMap(([, pratos]) => pratos.flatMap(x => this.precisa(x))));
    return [...todos].sort((a, b) => FOOD[a][0].localeCompare(FOOD[b][0], 'pt-BR'));
  },

  /* separa o que dá para fazer agora do que só falta um ingrediente */
  receitas(tem: Set<string>) {
    const prontas: ReceitaDaDespensa[] = [],
      quase: ReceitaDaDespensa[] = [];
    MENU.forEach((_, i) => {
      for (const { x } of Compra.livre(() => opts(i, []))) {
        const usa = this.precisa(x),
          falta = usa.filter((k: string) => !tem.has(k));
        if (!falta.length) prontas.push({ x, i });
        else if (falta.length == 1 && usa.length > 1) quase.push({ x, i, falta: falta[0] });
      }
    });
    return { prontas, quase };
  },

  cartao({ x, i, falta }: ReceitaDaDespensa, n: number) {
    const numeros = pf().nums == 'nao' ? '' : `, ${R(x[1])} kcal, ${R(x[2])} g de proteína`;
    const preparo = x[6]
      ? `<details class="small preparo" data-nome="${esc(x[0])}" data-ing="${x[4]}" ` +
        `data-prep="${esc(x[6])}"><summary>Como fazer</summary><p>` +
        Object.entries(x[5])
          .map(([k, g]) => `${FOOD[k][0]} ${g} g`)
          .join(', ') +
        `.</p><p class="texto-preparo">${x[6]}</p></details>`
      : '';
    const comi = falta ? '' : `<button class="ghost" data-fiz="${n}">Comi isso</button>`;
    const aviso = falta ? `<p class="small"><b>Falta:</b> ${esc(FOOD[falta][0])}</p>` : '';
    return (
      `<article><p><b>${esc(x[0])}</b></p>` +
      `<span class="dim">${MENU[i][0]}${numeros}</span>${aviso}${preparo}` +
      `<div class="row">${comi}</div></article>`
    );
  },

  chips(tem: Set<string>) {
    const fora = new Set(window.Alergia?.chaves(pf()));
    return this.ingredientes()
      .filter((k: string) => !fora.has(k))
      .map(
        (k: string) =>
          `<button type="button" class="fchip" data-tem="${k}" data-v="${tem.has(k) ? 1 : 0}" ` +
          `aria-pressed="${tem.has(k)}">${esc(FOOD[k][0])}</button>`,
      )
      .join('');
  },

  resultado(tem: Set<string>) {
    if (!tem.size) return '<p>Marque o que você tem para ver as receitas.</p>';
    const { prontas, quase } = this.receitas(tem);
    this.prontas = prontas.slice(0, 20);
    const bloco = (titulo: string, lista: ReceitaDaDespensa[]) =>
      lista.length
        ? `<h3>${titulo}</h3><div class="menu">${lista.map((r, n) => this.cartao(r, n)).join('')}</div>`
        : '';
    const tudo =
      bloco(`Dá para fazer (${prontas.length})`, this.prontas) +
      bloco('Falta só um ingrediente', quase.slice(0, 8));
    return tudo || '<p>Nenhuma receita com esses ingredientes. Marque mais alguns.</p>';
  },

  /* chamado pelo cardápio a cada mudança; só desenha se a caixa estiver aberta */
  render() {
    const caixa = $('despensa');
    if (!caixa?.open) return;
    const tem = this.ler();
    $('despensaItens').innerHTML = this.chips(tem);
    $('despensaReceitas').innerHTML = this.resultado(tem);
  },

  clique(e: MouseEvent) {
    const botao = e.target!.closest('button');
    if (!botao) return;
    if (botao.dataset.tem) {
      const tem = this.ler(),
        k = botao.dataset.tem;
      if (!tem.delete(k)) tem.add(k);
      this.gravar(tem);
      this.render();
      $('despensaItens').querySelector(`[data-tem="${k}"]`)?.focus();
    }
    if (botao.dataset.fiz && ready()) {
      const { x, i } = this.prontas[+botao.dataset.fiz];
      addMeal(MENU[i][0], [{ n: x[0], kcal: x[1], p: x[2], q: 1 }], false, true);
    }
  },
};
window.Despensa = Despensa;
$('despensa').addEventListener('toggle', () => Despensa.render());
$('despensa').onclick = e => Despensa.clique(e);
