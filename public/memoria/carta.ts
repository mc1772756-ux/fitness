// A carta da semana: de 2 a 4 frases com fatos anotados. Só descreve. Puro.
(() => {
  const virgula = (x: number) => String(x).replace('.', ',');
  const vezes = (n: number) => (n == 1 ? '1 vez' : n + ' vezes');
  const dias = (n: number) => (n == 1 ? '1 dia' : n + ' dias');
  const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

  /* segunda-feira da semana que a carta mostra agora, ou '' fora da janela */
  function janela(hoje: string, hora: number) {
    const wd = Datas.semana(hoje);
    if (wd == 0 && hora >= 17) return Datas.soma(hoje, -6);
    return wd == 1 ? Datas.soma(hoje, -7) : '';
  }

  const da = (docs: Record<string, Registro>, seg: string) =>
    [0, 1, 2, 3, 4, 5, 6].map(i => Datas.soma(seg, i));

  function treino(c: PedidoCarta, d: string[]) {
    const n = d.filter(x => c.docs['treino-' + x]).length;
    if (!n) return '';
    const cargas = Object.values(c.docs).filter(v => v.type == 'carga');
    for (const x of cargas.filter(v => d.includes(v.date!)).sort((a, b) => +b.kg! - +a.kg!)) {
      const antes = cargas.filter(v => v.id == x.id && v.date! < d[0]).map(v => +v.kg!);
      if (antes.length && +x.kg! > Math.max(...antes) && c.nome(x.id as string))
        return `Você treinou ${vezes(n)} e chegou a ${virgula(+x.kg!)} kg em ${c.nome(x.id as string)}.`;
    }
    return `Você treinou ${vezes(n)}.`;
  }

  function sono(c: PedidoCarta, d: string[]) {
    const l = d.map(x => ({ x, h: +(c.docs['sono-' + x]?.h || 0) })).filter(v => v.h > 0);
    if (l.length < 2) return '';
    const maior = [...l].sort((a, b) => b.h - a.h)[0];
    const media = Math.round((l.reduce((s, v) => s + v.h, 0) / l.length) * 2) / 2;
    /* o sono anotado no dia é o da noite que acabou nele */
    const noite = Datas.NOME[(Datas.semana(maior.x) + 6) % 7];
    return (
      `O sono ficou perto de ${virgula(media)} horas; a noite mais longa foi a de ${noite}, ` +
      `com ${virgula(maior.h)} horas.`
    );
  }

  function comida(c: PedidoCarta, d: string[]) {
    const porDia = d.map(x =>
      Object.values(c.docs)
        .filter(v => v.type == 'meal' && v.date == x && !v.bebida)
        .flatMap(v => v.items as ItemRefeicao[]),
    );
    const anotados = porDia.filter(l => l.length).length;
    if (!anotados) return '';
    const bateu = c.meta ? porDia.filter(l => l.reduce((s, x) => s + x.p, 0) >= c.meta!).length : 0;
    return bateu
      ? `A proteína bateu a meta em ${dias(bateu)}.`
      : `Você anotou refeição em ${dias(anotados)}.`;
  }

  /* ligação com a semana que vem: evento marcado */
  function adiante(c: PedidoCarta, seg: string) {
    const depois = Datas.soma(seg, 7);
    const e = Object.values(c.docs)
      .filter(v => v.type == 'evento' && v.date! >= depois && v.date! <= Datas.soma(depois, 6))
      .sort((a, b) => a.date!.localeCompare(b.date!))[0];
    if (!e) return '';
    const dia = Datas.NOME[Datas.semana(e.date!)];
    return `${maiuscula(dia)} tem ${e.palavra}, e o plano já conta com isso.`;
  }

  /* repetições a mais num exercício, contra o mês anterior */
  function melhora(c: PedidoCarta, seg: string) {
    if (!window.Comparar) return '';
    const fim = Datas.soma(seg, 6);
    const ids = new Set(
      Object.values(c.docs)
        .filter(v => v.type == 'carga')
        .map(v => v.id as string),
    );
    for (const id of ids) {
      const e = Comparar.evolucao(c.docs, id, fim);
      if (e && c.nome(id)) return Comparar.frase(c.nome(id), e);
    }
    return '';
  }

  /* com menos de 3 dias anotados, não há carta */
  function montar(c: PedidoCarta, seg: string) {
    const d = da(c.docs, seg);
    const comRegistro = d.filter(x =>
      Object.values(c.docs).some(
        v => v.date == x && ['treino', 'sono', 'meal', 'agua'].includes(v.type!),
      ),
    ).length;
    if (comRegistro < 3) return null;
    const l = [treino(c, d), melhora(c, seg), sono(c, d), comida(c, d), adiante(c, seg)].filter(
      Boolean,
    );
    if (l.length < 2) l.push(`Você anotou algo em ${dias(comRegistro)}.`);
    return l.length < 2 ? null : l.slice(0, 4);
  }

  window.Carta = { janela, montar };
})();
