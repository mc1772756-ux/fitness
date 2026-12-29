// A bebida de cada refeição sugerida: entra nas calorias, na proteína, na água e na compra.
(() => {
  const CHAVE = 'passo-prato-bebida-menu';
  const ML = 200;
  // [nome na lista de bebidas, palavra que a pessoa pode ter vetado, tem leite, para quem tem diabetes]
  const OPCOES: [string, string, boolean, boolean][] = [
    ['Água', '', false, true],
    ['Leite desnatado', 'leite', true, true],
    ['Bebida de soja sem açúcar', 'soja', false, true],
    ['Suco de laranja', 'laranja', false, false],
  ];
  // café da manhã e lanche sugerem bebida; almoço e jantar, água
  const PADRAO: Record<number, string[]> = {
    0: ['Leite desnatado', 'Bebida de soja sem açúcar', 'Suco de laranja'],
    2: ['Suco de laranja', 'Leite desnatado', 'Bebida de soja sem açúcar'],
  };
  const JA_TEM = /café com|com café|e café|leite|suco|iogurte|vitamina/i;

  /* as que a pessoa pode tomar nesta refeição; a primeira é sempre água */
  function podem({ dieta, evitar, gosto, dm, vetados, perfil }: RegrasBebida): string[] {
    const texto = evitar.toLowerCase();
    return OPCOES.filter(([nome, palavra, leite, serveDm]) => {
      if (perfil && window.Alergia?.texto(perfil, nome).length) return false;
      if (!palavra) return true;
      if (leite && (dieta.includes('e') || dieta.includes('l') || vetados.includes('leite')))
        return false;
      if (dm && !serveDm) return false;
      if (gosto[palavra] < 0 || texto.includes(palavra)) return false;
      return !(nome.startsWith('Suco') && texto.includes('suco'));
    }).map(o => o[0]);
  }

  /* a escolhida pela pessoa, se ainda vale; senão a sugestão da refeição */
  function escolher(i: number, lista: string[], escolha: string | undefined, prato: string) {
    if (escolha && lista.includes(escolha)) return escolha;
    if (JA_TEM.test(prato)) return 'Água';
    return PADRAO[i]?.find(n => lista.includes(n)) ?? 'Água';
  }

  const escolhas = () => Guardado.lerJson<Record<number, string>>(CHAVE, {});

  function regras(p: Perfil, i: number): RegrasBebida {
    const sem = window.Remedios?.analise(p, false).sem[i];
    return {
      perfil: p,
      dieta: p.dieta,
      evitar: p.evitar,
      gosto: p.food,
      dm: !!p.care.dm,
      vetados: sem?.comidas ?? [],
    };
  }

  /* a bebida da refeição i com este prato; null quando não sugere nada */
  function da(p: Perfil, i: number, o: PratoPontuado | null): string | null {
    // líquido restrito (coração, rim) e refeição fixa: o app não sugere o que beber
    if (!o || o.fixa || p.care.noWater) return null;
    return escolher(i, podem(regras(p, i)), escolhas()[i], o.x[0]);
  }

  /* item da refeição, com a água dele; água pura não vira item */
  function item(nome: string | null): ItemRefeicao | null {
    if (!nome || nome === 'Água') return null;
    const { item, agua } = Bebidas.medir(
      Bebidas.LISTA.find(b => b[0] === nome)!,
      ML,
    );
    return { ...item, agua };
  }

  /* passa para a próxima bebida permitida */
  function trocar(p: Perfil, i: number, atual: string) {
    const lista = podem(regras(p, i));
    const nova = lista[(lista.indexOf(atual) + 1) % lista.length];
    Guardado.gravarJson(CHAVE, { ...escolhas(), [i]: nova });
  }

  /* quanto comprar para os dias do cardápio */
  function compra(nomes: (string | null)[]): [string, string][] {
    const ml = new Map<string, number>();
    for (const n of nomes) if (n && n !== 'Água') ml.set(n, (ml.get(n) ?? 0) + ML);
    return [...ml].map(([n, v]) => [n, `${(v / 1000).toLocaleString('pt-BR')} L`]);
  }

  window.BebidaMenu = { ML, podem, escolher, da, item, trocar, compra, escolhas };
})();
