// Sua evolução: um valor por semana nas últimas 8, terminando hoje. Funções puras.
(() => {
  const SEMANAS = 8;
  const media = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);
  const soma = (l: number[]) => l.reduce((s, x) => s + x, 0);

  // cada dia guarda uma lista de números; o que não é do dia fica de fora
  function porDia(docs: Record<string, Registro>) {
    const d = {
      peso: {} as Record<string, number[]>,
      exercicio: {} as Record<string, number[]>,
      dieta: {} as Record<string, number[]>,
      sono: {} as Record<string, number[]>,
      agua: {} as Record<string, number[]>,
      recuperacao: {} as Record<string, number[]>,
    };
    const por = (m: Record<string, number[]>, dia: string, v: number) => (m[dia] ??= []).push(v);
    for (const [id, x] of Object.entries(docs)) {
      if (id.startsWith('agua-') && x.n > 0) por(d.agua, id.slice(5), +x.n);
      else if (id.startsWith('sono-') && x.h > 0) por(d.sono, id.slice(5), +x.h);
      else if (id.startsWith('treino-')) {
        const dia = id.slice(7);
        por(d.exercicio, dia, 1);
        if (['facil', 'bom', 'dificil', 'dor'].includes(x.fb))
          por(d.recuperacao, dia, +(x.fb === 'dificil' || x.fb === 'dor'));
      } else if (x.type === 'med' && x.k === 'peso' && +x.a > 0) por(d.peso, x.date!, +x.a);
      else if (x.type === 'meal') {
        // "Comi isso" do cardápio marca a refeição com card
        if (x.card) por(d.dieta, x.date!, 1);
        const agua = soma(
          (x.items as ItemRefeicao[]).map(i => (+i.agua! || 0) * ((i.q as number) ?? 1)),
        );
        if (agua > 0) por(d.agua, x.date!, agua);
      }
    }
    return d;
  }

  // Semana sem registro fica null: nunca vira zero.
  function semanas(docs: Record<string, Registro>, hoje: string): SeriesEvolucao {
    const d = porDia(docs);
    const dias = Array.from({ length: SEMANAS }, (_, s) =>
      Array.from({ length: 7 }, (_, i) => SonoAnalise.somaDia(hoje, s * 7 + i - 55)),
    );
    const linha = (m: Record<string, number[]>, conta: (porDia: number[][]) => number | null) =>
      dias.map(semana => {
        const l = semana.map(dia => m[dia]).filter(Boolean);
        return l.length ? conta(l) : null;
      });
    return {
      inicio: dias[0][0],
      peso: linha(d.peso, l => media(l.flat())),
      exercicio: linha(d.exercicio, l => l.length),
      dieta: linha(d.dieta, l => soma(l.flat())),
      sono: linha(d.sono, l => media(l.flat())),
      // média dos dias em que houve água anotada
      agua: linha(d.agua, l => media(l.map(soma))),
      recuperacao: linha(d.recuperacao, l => soma(l.flat())),
    };
  }

  globalThis.PadroesSeries = { semanas };
})();
