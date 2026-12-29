/* O que se faz segurando uma refeição, no cardápio sugerido e nas refeições anotadas. */
(() => {
  /* a porção anotada, em relação à original: metade, inteira ou dobro */
  function escalar(m: Registro, vez: number): Registro {
    const f = vez / (m.vez || 1);
    return { ...m, vez, items: m.items.map((x: ItemRefeicao) => ({ ...x, q: (x.q ?? 1) * f })) };
  }

  const deOntem = (docs: Docs, dia: string, nome: string) =>
    Object.values(docs)
      .filter(v => v.type === 'meal' && v.date === dia && v.name === nome)
      .flatMap(v => v.items as ItemRefeicao[]);

  function copiar(nome: string) {
    if (!ready()) return;
    const itens = deOntem(docs, Compra.mais(today(), -1), nome);
    if (!itens.length) return toast(`Não há ${nome.toLowerCase()} anotado ontem.`);
    if (window.Alergia?.texto(pf(), ...itens.map(x => x.n)).length)
      return toast('A de ontem tem algo da sua alergia: não copiei.');
    addMeal(
      nome,
      itens.map(x => ({ ...x })),
    );
  }

  function mudar(id: string, vez: number) {
    const antes = docs[id];
    if (!antes || !ready()) return;
    save(id, escalar(antes, vez));
    const texto = vez < 1 ? 'Metade anotada.' : vez > 1 ? 'Dobro anotado.' : 'Porção inteira.';
    toast(texto, 'Desfazer', () => save(id, antes));
  }

  /* "Comi isso" e depois ajusta a porção da refeição que acabou de entrar */
  function comer(card: HTMLElement, vez: number) {
    const antes = new Set(Object.keys(docs));
    const b = card.querySelector<HTMLButtonElement>('[data-eat]')!;
    /* já anotada: muda a porção dela, sem anotar de novo */
    const feita = b.classList.contains('feito')
      ? anotada(+b.dataset.eat!, pickOf(+b.dataset.eat!)[0]![0])
      : undefined;
    if (!feita) b.click();
    const id = feita || Object.keys(docs).find(k => !antes.has(k));
    if (id) mudar(id, vez);
  }

  Segurar.ligar($('menu') as unknown as HTMLElement, 'article', card => {
    const i = card.querySelector<HTMLElement>('[data-eat]')?.dataset.eat;
    if (i === undefined) return [];
    return [
      ['Copiar a de ontem', () => copiar(MENU[+i][0])],
      ['Comi metade', () => comer(card, 0.5)],
      ['Comi o dobro', () => comer(card, 2)],
    ];
  });

  Segurar.ligar($('meals') as unknown as HTMLElement, '.item', el => {
    const id = el.querySelector<HTMLElement>('[data-del]')?.dataset.del;
    const m = id ? docs[id] : null;
    if (!id || !m) return [];
    const vez = m.vez || 1;
    const lista: [string, () => void][] = [];
    if (vez !== 0.5) lista.push(['Comi metade', () => mudar(id, 0.5)]);
    if (vez !== 2) lista.push(['Comi o dobro', () => mudar(id, 2)]);
    if (vez !== 1) lista.push(['Porção inteira', () => mudar(id, 1)]);
    lista.push(['Copiar a de ontem', () => copiar(m.name)]);
    return lista;
  });

  window.RefeicaoRapida = { escalar, deOntem };
})();
