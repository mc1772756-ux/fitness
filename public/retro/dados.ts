// Junta o mês da retrospectiva. Só funções puras: nada sai do aparelho.
(() => {
  const anterior = (m: string) => {
    const [a, n] = m.split('-').map(Number);
    return n == 1 ? `${a - 1}-12` : `${a}-${String(n - 1).padStart(2, '0')}`;
  };
  const treinosDe = (docs: Record<string, Registro>, m: string) =>
    Object.values(docs).filter(v => v.type == 'treino' && v.date?.startsWith(m));

  // Meses que têm treino ou carga, do mais novo ao mais velho; o atual sempre aparece.
  const meses = (docs: Record<string, Registro>, hoje: string) =>
    [
      ...new Set([
        hoje.slice(0, 7),
        ...Object.values(docs)
          .filter(v => (v.type == 'treino' || v.type == 'carga') && v.date && v.date <= hoje)
          .map(v => v.date!.slice(0, 7)),
      ]),
    ]
      .sort()
      .reverse();

  // Na primeira semana, o mês que acabou de fechar é o mais interessante.
  const inicial = (docs: Record<string, Registro>, hoje: string) => {
    const passado = anterior(hoje.slice(0, 7));
    return +hoje.slice(8) <= 7 && treinosDe(docs, passado).length ? passado : hoje.slice(0, 7);
  };

  function mes(
    docs: Record<string, Registro>,
    m: string,
    nomes: (id: string) => string,
    semPeso: boolean,
  ): MesRetro {
    const treinos = treinosDe(docs, m);
    const eventos = LinhaDados.eventos({ docs, nomes, semPeso: true, hoje: '' });
    // um exercício aparece uma vez, com o último recorde do mês
    const recordes = new Map<string, string>();
    for (const e of eventos) {
      if (e.tipo == 'recorde' && e.date.startsWith(m)) recordes.set(e.nome!, e.titulo!);
    }
    const pesos = Object.values(docs)
      .filter(v => v.type == 'med' && v.k == 'peso' && +v.a > 0 && v.date?.startsWith(m))
      .sort((a, b) => a.date!.localeCompare(b.date!));
    return {
      treinos: treinos.length,
      antes: treinosDe(docs, anterior(m)).length,
      minutos: treinos.reduce((s, t) => s + (+t.min || 0), 0),
      dias: new Set(treinos.map(t => t.date)).size,
      recordes: [...recordes].map(([nome, marca]) => ({ nome, marca })),
      peso: semPeso || pesos.length < 2 ? null : +pesos.at(-1)!.a - +pesos[0].a,
    };
  }

  // Qual frase combina com o mês. Só compara meses fechados: o atual ainda está no meio.
  function humor(r: MesRetro, fechado: boolean): [ChaveRetro, number] {
    if (r.recordes.length) return ['recorde', r.recordes.length];
    if (!r.treinos) return ['nenhum', 0];
    if (r.antes && r.treinos > r.antes)
      return [r.treinos - r.antes == 1 ? 'umAMais' : 'mais', r.treinos - r.antes];
    if (fechado && r.treinos < r.antes) return ['menos', r.antes - r.treinos];
    if (r.treinos >= 12) return ['muitos', r.treinos];
    return ['normal', r.treinos];
  }

  globalThis.RetroDados = { anterior, meses, inicial, mes, humor };
})();
