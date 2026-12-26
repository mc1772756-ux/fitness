// Monta o conteúdo do relatório. A tela e o PDF usam os mesmos blocos.
// Cada bloco: { titulo, linhas: [texto], alto?, desenho?(caneta, largura) }
(() => {
  const { linhas, barras, curto } = globalThis.RelGraficos;

  const variacao = (pontos: any, un: string) => {
    const a = pontos[0][1],
      b = pontos.at(-1)[1];
    if (pontos.length < 2) return `${curto(a)} ${un} (um registro no mês).`;
    const d = b - a;
    return (
      `De ${curto(a)} para ${curto(b)} ${un} (${d > 0 ? '+' : ''}${curto(d)} ${un}), ` +
      `${pontos.length} registros.`
    );
  };

  const grafico = (series: any, dias: any) => ({
    alto: 120,
    desenho: (p: any, larg: any) => linhas(p, larg, 120, series, dias),
  });

  const medida = (titulo: string, pontos: any, un: string, dias: any) =>
    pontos.length && {
      titulo,
      linhas: [variacao(pontos, un)],
      ...grafico([{ pontos }], dias),
    };

  const pressao = (m: any) =>
    m.maxima.length && {
      titulo: 'Pressão (mmHg)',
      linhas: [
        `Média: ${media(m.maxima)}` +
          (m.minima.length ? ` por ${media(m.minima)}` : '') +
          `. ${m.maxima.length} dias medidos.`,
        'Linha cheia: máxima. Tracejada: mínima.',
      ],
      ...grafico([{ pontos: m.maxima }, { pontos: m.minima, tracejada: true }], m.dias),
    };

  const media = (l: any) => Math.round(l.reduce((s: any, x: any) => s + x[1], 0) / (l.length || 1));

  function treino(m: any, nome: any) {
    const total = m.forca + m.caminhadas;
    const texto = [
      total
        ? `${m.forca} de força e ${m.caminhadas} de caminhada, ${m.minutos} minutos no total.`
        : 'Nenhum treino anotado neste mês.',
    ];
    if (total)
      texto.push(
        `Por semana do mês: ${m.semanas.filter((s: any, i: number) => i < 4 || s).join(', ')}.`,
      );
    if (m.dores) texto.push(`Treinos com dor: ${m.dores}.`);
    for (const c of m.cargas) {
      const serie = (x: any) => `${curto(x.kg)} kg x ${x.reps}`;
      const antes = c.ini === c.fim ? '' : `${serie(c.ini)} -> `;
      texto.push(`${nome(c.id)}: ${antes}${serie(c.fim)}`);
    }
    return { titulo: 'Força e treinos', linhas: texto };
  }

  const sono = (m: any) =>
    (m.sono.length || m.noites.some(Boolean)) && {
      titulo: 'Sono (horas por noite)',
      linhas: [
        (m.mediaSono ? `Média de ${curto(m.mediaSono)} horas. ` : '') +
          `Noites: ${m.noites[0]} bem, ${m.noites[1]} mais ou menos, ${m.noites[2]} mal.`,
      ],
      ...(m.sono.length && {
        alto: 110,
        desenho: (p: any, larg: any) => barras(p, larg, 110, m.sono, m.dias),
      }),
    };

  const proteina = (m: any, meta: any) =>
    m.prot.length && {
      titulo: 'Proteína (g por dia)',
      linhas: [
        `Média de ${curto(Math.round(m.mediaProt))} g nos ${m.prot.length} dias anotados.` +
          (meta ? ` Meta: ${meta} g (linha tracejada).` : ''),
        'Valores estimados pelo que foi anotado.',
      ],
      alto: 120,
      desenho: (p: any, larg: any) => barras(p, larg, 120, m.prot, m.dias, meta),
    };

  // op: { nome(id), meta, semNumeros }
  function montar(m: any, op: any) {
    return [
      !op.semNumeros && medida('Peso', m.peso, 'kg', m.dias),
      medida('Circunferência abdominal', m.cintura, 'cm', m.dias),
      pressao(m),
      medida('Glicemia', m.glicemia, 'mg/dL', m.dias),
      treino(m, op.nome),
      sono(m),
      !op.semNumeros && proteina(m, op.meta),
    ].filter(Boolean);
  }

  globalThis.RelBlocos = { montar };
})();
