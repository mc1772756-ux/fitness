/* Repetir refeição: mostra as que a pessoa mais registra e grava de novo com um toque. */
window.Repetir = {
  ultimo: 0,
  /* mesma comida nas mesmas porções = mesma refeição, qualquer que seja o horário */
  frequentes(docs: Record<string, Registro>, max = 4) {
    const M = new Map<string, RefeicaoFrequente>();
    for (const v of Object.values(docs)) {
      if (v.type != 'meal' || v.bebida || !v.items?.length) continue;
      const k = v.items
          .map((x: ItemRefeicao) => x.n + '*' + (x.q ?? 1))
          .sort()
          .join('|'),
        e = M.get(k);
      if (!e) M.set(k, { vezes: 1, name: v.name, items: v.items, at: v.at });
      else {
        e.vezes++;
        if (v.at! > e.at!) Object.assign(e, { name: v.name, items: v.items, at: v.at });
      }
    }
    return [...M.values()]
      .sort((a, b) => b.vezes - a.vezes || (b.at || 0) - (a.at || 0))
      .slice(0, max);
  },
  /* o index.html chama a cada desenho da aba Dieta e passa o que o módulo usa */
  render({ docs, hide, esc, R, sum, ready, addMeal }: PedidoRepetir) {
    const primeiro = (m: RefeicaoFrequente) =>
      !!(docs.memoria as MemoriaApp | undefined)?.primeiro?.includes(
        window.Habitos!.chavePrato(m.items),
      );
    const box = document.getElementById('repetir'),
      el = document.getElementById('repLista'),
      /* refeição antiga com alérgeno não volta como atalho */
      lista = this.frequentes(docs, 40)
        .filter(m => !window.Alergia?.texto(pf(), ...m.items.map((x: ItemRefeicao) => x.n)).length)
        /* o que a pessoa pôs em 1º em "O que o app aprendeu" */
        .sort((a, b) => +primeiro(b) - +primeiro(a))
        .slice(0, 4);
    box!.hidden = !lista.length;
    el!.innerHTML = lista
      .map((m, i) => {
        const nomes = esc(m.items.map((x: ItemRefeicao) => x.n).join(', '));
        return (
          `<div class="item"><div><h3>${esc(m.name)}</h3><span class="dim">` +
          `${nomes}${hide ? '' : `, ${R(sum(m.items).kcal)} kcal`}</span></div>` +
          `<button class="ghost" data-rep="${i}" aria-label="Repetir ` +
          `${esc(m.name)}: ${nomes}">Repetir</button></div>`
        );
      })
      .join('');
    el!.onclick = e => {
      const i = e.target!.closest('[data-rep]')?.dataset.rep;
      if (i === undefined || Date.now() - this.ultimo < 1500 || !ready()) return;
      this.ultimo = Date.now();
      const m = lista[+i];
      addMeal(
        m.name,
        m.items.map((x: ItemRefeicao) => ({ ...x })),
      );
    };
  },
};
