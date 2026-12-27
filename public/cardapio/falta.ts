/* Quanto falta hoje, numa linha: "Faltam 30 g de proteína: 2 ovos e um iogurte resolvem." */
(() => {
  const NOMES: Record<string, [string, string]> = {
    ovo: ['ovo', 'ovos'],
    iogurte: ['iogurte', 'iogurtes'],
    leite: ['copo de leite', 'copos de leite'],
    amendoim: ['colher de pasta de amendoim', 'colheres de pasta de amendoim'],
    frango: ['filé de frango', 'filés de frango'],
    tofu: ['fatia de tofu', 'fatias de tofu'],
  };
  const FEMININO = /^(colher|fatia)/;
  /* do mais simples ao mais reforçado */
  const LANCHES: Record<string, number>[] = [
    { iogurte: 1 },
    { ovo: 2 },
    { leite: 1, amendoim: 1 },
    { ovo: 2, iogurte: 1 },
    { frango: 1 },
    { tofu: 2, amendoim: 1 },
    { frango: 1, ovo: 2 },
  ];
  const nome = ([k, n]: [string, number]) =>
    n === 1 ? `${FEMININO.test(NOMES[k][0]) ? 'uma' : 'um'} ${NOMES[k][0]}` : `${n} ${NOMES[k][1]}`;
  const proteina = (l: Record<string, number>) =>
    Object.entries(l).reduce(
      (s, [k, n]) => s + (window.FOOD[k][2] * window.FOOD[k][4] * n) / 100,
      0,
    );

  function texto(
    meta: { kcal?: number; p?: number },
    comido: { kcal: number; p: number },
    pode: (k: string) => boolean,
  ) {
    if (!comido.kcal || (!meta.p && !meta.kcal)) return '';
    const p = meta.p ? Math.round(meta.p - comido.p) : 0;
    const kcal = meta.kcal ? Math.round((meta.kcal - comido.kcal) / 10) * 10 : 0;
    const partes = [
      kcal >= 50 ? `${kcal.toLocaleString('pt-BR')} kcal` : '',
      p >= 5 ? `${p} g de proteína` : '',
    ].filter(Boolean);
    if (!partes.length) return 'A meta de hoje está completa.';
    const inicio = `Faltam ${partes.join(' e ')}`;
    if (p < 5) return inicio + '.';
    const lanche = LANCHES.filter(l => Object.keys(l).every(pode)).find(
      l => proteina(l) >= p * 0.9,
    );
    if (!lanche) return inicio + '.';
    const itens = Object.entries(lanche);
    const verbo = itens.length > 1 || itens[0][1] > 1 ? 'resolvem' : 'resolve';
    return `${inicio}: ${itens.map(nome).join(' e ')} ${verbo} a proteína.`;
  }

  window.Falta = { texto };
})();
