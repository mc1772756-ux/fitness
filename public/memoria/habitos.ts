// O que o app aprendeu: só contagem, sempre com o número. Funções puras, sem tela.
(() => {
  const soma = (dia: string, n: number) =>
    new Date(Date.parse(dia + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
  const semana = (dia: string) => new Date(dia + 'T12:00Z').getUTCDay();
  const minutos = (d: Date) => d.getHours() * 60 + d.getMinutes();
  const local = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-` +
    String(d.getDate()).padStart(2, '0');
  const hhmm = (m: number) =>
    String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const emMinutos = (h: string) => {
    const [a, b] = (h || '').split(':').map(Number);
    return a * 60 + b || 0;
  };
  const treinos = (docs: Record<string, Registro>) =>
    Object.values(docs)
      .filter(v => v.type == 'treino' && v.date)
      .sort((a, b) => b.date!.localeCompare(a.date!) || b.at! - a.at!);

  /* 6 dos 8 últimos a até 45 min do horário do meio, e 1 h ou mais longe do plano.
     `at` é a hora em que foi salvo, então desconta a duração */
  function hora(docs: Record<string, Registro>, plano: string, duracao: number) {
    const l = treinos(docs)
      .filter(t => t.at && local(new Date(t.at)) == t.date)
      .slice(0, 8)
      .map(t => minutos(new Date(t.at!)) - duracao)
      .sort((a, b) => a - b);
    if (l.length < 6) return null;
    const meio = l[l.length >> 1];
    const perto = l.filter(m => Math.abs(m - meio) <= 45).length;
    const ini = Math.round(meio / 30) * 30;
    if (perto < 6 || ini < 0 || ini >= 1440 || Math.abs(ini - emMinutos(plano)) < 60) return null;
    return { h: hhmm(ini), perto, de: l.length };
  }

  const chavePrato = (itens: ItemRefeicao[]) =>
    itens
      .map(x => x.n + '*' + (x.q ?? 1))
      .sort()
      .join('|');

  /* a mesma comida 5 vezes ou mais em 14 dias, na mesma refeição */
  function prato(docs: Record<string, Registro>, hoje: string, nome: string) {
    const l = Object.values(docs).filter(
      x =>
        x.type == 'meal' &&
        !x.bebida &&
        x.name == nome &&
        x.items?.length &&
        x.date! > soma(hoje, -14) &&
        x.date! <= hoje,
    );
    const c = new Map<string, { n: number; itens: ItemRefeicao[] }>();
    for (const x of l) {
      const k = chavePrato(x.items);
      const e = c.get(k) || { n: 0, itens: x.items as ItemRefeicao[] };
      e.n++;
      c.set(k, e);
    }
    const [chave, e] = [...c].sort((a, b) => b[1].n - a[1].n)[0] || [];
    return e && e.n >= 5
      ? {
          nome,
          chave: chave!,
          itens: e.itens.map(x => x.n),
          /* de todos os registros: o prato pode ter ganho ingrediente depois do primeiro */
          comida: l.filter(x => chavePrato(x.items) === chave).flatMap(x => x.items),
          n: e.n,
          de: l.length,
        }
      : null;
  }

  /* dia do plano feito em 2 ou menos das últimas 6 semanas, contadas só depois do 1º treino */
  function falha(docs: Record<string, Registro>, hoje: string, dias: number[]) {
    const primeiro = treinos(docs).at(-1)?.date;
    if (!primeiro) return null;
    const l = dias.map(wd => {
      const datas = Array.from({ length: 42 }, (_, i) => soma(hoje, -i - 1)).filter(
        d => semana(d) == wd,
      );
      return {
        wd,
        de: datas.filter(d => d >= primeiro).length,
        fez: datas.filter(d => docs['treino-' + d]).length,
      };
    });
    return l.filter(x => x.de == 6 && x.fez <= 2).sort((a, b) => a.fez - b.fez)[0] || null;
  }

  /* "difícil" 3 vezes ou mais nos últimos 6 treinos com o exercício */
  function pesa(docs: Record<string, Registro>) {
    const t = treinos(docs);
    const ids = [...new Set(t.flatMap(x => (x.dif as string[]) || []))];
    const l = ids.map(id => {
      const ult = t.filter(x => x.ids?.includes(id)).slice(0, 6);
      return { id, n: ult.filter(x => x.dif?.includes(id)).length, de: ult.length };
    });
    return l.filter(x => x.n >= 3).sort((a, b) => b.n - a.n)[0] || null;
  }

  window.Habitos = { hora, prato, falha, pesa, chavePrato };
})();
