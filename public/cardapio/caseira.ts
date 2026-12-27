/* Medida caseira: tocar em "120 g" mostra "4 colheres de sopa", e tocar de novo volta. */
(() => {
  const ORDEM = [
    'colher de sopa',
    'escumadeira',
    'concha',
    'unidade',
    'filé',
    'bife',
    'fatia',
    'pedaço',
    'folha',
    'pote',
    'copo',
    'medida',
    'xícara',
  ];
  const PLURAL: Record<string, string> = {
    colher: 'colheres',
    escumadeira: 'escumadeiras',
    concha: 'conchas',
    unidade: 'unidades',
    filé: 'filés',
    bife: 'bifes',
    fatia: 'fatias',
    pedaço: 'pedaços',
    folha: 'folhas',
    pote: 'potes',
    copo: 'copos',
    medida: 'medidas',
    xícara: 'xícaras',
    ramo: 'ramos',
    gomo: 'gomos',
  };
  const MASCULINO = /^(filé|bife|pedaço|pote|copo|ramo|gomo|prato|punhado|pegador)/;
  const singular = (t: string) =>
    t.replace(/^(\S+)/, p => Object.keys(PLURAL).find(s => PLURAL[s] === p) ?? p);
  const plural = (t: string) => t.replace(/^(\S+)/, p => PLURAL[p] ?? p);

  /* "1 fatia" de 20 g e 50 g pedidos: "2,5 fatias" */
  function escrever(unidade: string, vezes: number) {
    const n = Math.round(vezes * 2) / 2;
    if (!n) return null;
    if (n === 0.5) return `${MASCULINO.test(unidade) ? 'meio' : 'meia'} ${unidade}`;
    return `${n.toLocaleString('pt-BR')} ${n >= 2 ? plural(unidade) : unidade}`;
  }

  /* a porção do cardápio: "4 colheres de sopa" = 100 g */
  function doFood([, , , porcao, gramas]: Alimento, pedido: number) {
    const m = porcao.match(/^(\d+|meia|meio|uma?) (.+)$/);
    if (!m) return null;
    const qtd = /^mei/.test(m[1]) ? 0.5 : Number(m[1]) || 1;
    return escrever(singular(m[2]), (pedido * qtd) / gramas);
  }

  /* a medida da tabela (IBGE) que dá uma conta curta */
  function daTabela(medidas: [string, number][], gramas: number) {
    for (const nome of ORDEM) {
      const g = medidas.find(m => m[0] === nome)?.[1];
      if (g && gramas / g >= 0.5 && gramas / g <= 8) return escrever(nome, gramas / g);
    }
    return null;
  }

  function de(nome: string, gramas: number): string | null {
    const food = Object.values(window.FOOD ?? {}).find(f => f[0] === nome);
    if (food) return doFood(food, gramas);
    const taco =
      window.TABELA?.find(a => a[0] === nome) ??
      window.TABELA?.find(a => a[0] === window.Casar?.achar(nome)?.[0]);
    return taco ? daTabela(taco[3], gramas) : null;
  }

  /* "120 g" que vira medida caseira ao toque; sem medida conhecida, só o texto */
  function gramas(nome: string, g: number) {
    const texto = `${Math.round(g).toLocaleString('pt-BR')} g`;
    const medida = de(nome, g);
    if (!medida) return texto;
    return (
      `<button type="button" class="medida" data-alt="${esc(medida)}" ` +
      `title="Ver em medida caseira">${texto}</button>`
    );
  }

  document.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button.medida');
    if (!b) return;
    const outro = b.dataset.alt!;
    b.dataset.alt = b.textContent!;
    b.textContent = outro;
  });

  window.Caseira = { de, gramas, escrever };
})();
