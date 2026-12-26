// Junta os registros de um mês. Só funções puras: nada é enviado para fora do aparelho.
(() => {
  const numero = (x: string | number | null | undefined) =>
    Number.isFinite(+x!) && x !== '' && x !== null ? +x! : null;
  const media = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);
  const diasDoMes = (mes: string) => new Date(+mes.slice(0, 4), +mes.slice(5, 7), 0).getDate();
  const porData = (a: Registro, b: Registro) =>
    a.date! + (a.at || 0) < b.date! + (b.at || 0) ? -1 : 1;

  const meses = (docs: Record<string, Registro>, hoje: string) =>
    [
      ...new Set([
        hoje.slice(0, 7),
        ...(Object.values(docs)
          .map(v => v.date?.slice(0, 7))
          .filter(m => m && m <= hoje.slice(0, 7)) as string[]),
      ]),
    ]
      .sort()
      .reverse();

  // Um valor por dia: o último registrado vale.
  const porDia = (lista: Registro[], ler: (v: Registro) => number | null) => {
    const dias = new Map<number, number>();
    for (const v of lista) {
      const y = ler(v);
      if (y !== null) dias.set(+v.date!.slice(8), y);
    }
    return [...dias].sort((a, b) => a[0] - b[0]);
  };

  const proteina = (refeicoes: Registro[]) => {
    const dias = new Map<number, number>();
    for (const m of refeicoes) {
      const g = m.items.reduce((s: number, x: ItemRefeicao) => s + (+x.p || 0) * (x.q ?? 1), 0);
      const d = +m.date!.slice(8);
      dias.set(d, (dias.get(d) || 0) + g);
    }
    // um dia só com bebida anotada não diz quanta proteína se comeu
    const comDeFato = new Set(refeicoes.filter(m => !m.bebida).map(m => +m.date!.slice(8)));
    return [...dias]
      .filter(([d]) => comDeFato.has(d))
      .sort((a, b) => a[0] - b[0])
      .map(([d, g]): Ponto => [d, Math.round(g)]);
  };

  const cargas = (lista: Registro[]) => {
    const ids = new Map<string, Registro[]>();
    for (const c of lista) ids.set(c.id, [...(ids.get(c.id) || []), c]);
    return [...ids].map(([id, l]) => ({ id, ini: l[0], fim: l.at(-1)! }));
  };

  function mes(docs: Record<string, Registro>, m: string): MesResumido {
    const todos = Object.values(docs)
      .filter(v => v.date?.startsWith(m))
      .sort(porData);
    const de = (tipo: string) => todos.filter(v => v.type === tipo);
    const med = de('med');
    const medida = (k: string) =>
      porDia(
        med.filter(v => v.k === k),
        v => numero(v.a),
      );
    const sono = de('sono');
    const treinos = de('treino');
    const forca = treinos.filter(t => t.kind === 'forca');
    const prot = proteina(de('meal'));
    const horas = porDia(sono, v => numero(v.h));
    return {
      dias: diasDoMes(m),
      peso: medida('peso'),
      cintura: medida('cintura'),
      glicemia: medida('gli'),
      maxima: medida('pa'),
      minima: porDia(
        med.filter(v => v.k === 'pa'),
        v => numero(v.b),
      ),
      sono: horas,
      noites: ['bem', 'medio', 'mal'].map(k => sono.filter(v => v.como === k).length),
      mediaSono: media(horas.map(x => x[1])),
      prot,
      mediaProt: media(prot.map(x => x[1])),
      forca: forca.length,
      caminhadas: treinos.length - forca.length,
      minutos: treinos.reduce((s, t) => s + (+t.min || 0), 0),
      dores: treinos.filter(t => t.fb === 'dor').length,
      semanas: [0, 1, 2, 3, 4].map(
        i => treinos.filter(t => Math.floor((+t.date!.slice(8) - 1) / 7) === i).length,
      ),
      cargas: cargas(de('carga')),
    };
  }

  globalThis.RelDados = { meses, mes };
})();
