// Aprender o que funciona: compara o conselho com o que aconteceu. Só código e data.
(() => {
  const NOMES: Record<string, string> = {
    planob: 'Versão curta na hora do treino',
    antes: 'Passar o dia que costuma falhar',
    brecha: 'Ajustar o dia sem brecha',
    hora: 'Mudar o horário',
    replano: 'Refazer o resto do dia',
    parecido: 'Treino num dia difícil',
    deitar: 'Hora de deitar',
  };
  const MAX = 300,
    VALE = 180;
  const ORDENAVEIS = ['planob', 'antes', 'brecha', 'hora', 'replano'];

  const memoria = () => (docs.conselhos || {}) as MemoriaConselhos;
  const itens = (hoje: string) => (memoria().l || []).filter(x => diasEntre(x.d, hoje) < VALE);
  const gravar = (m: Partial<MemoriaConselhos>) =>
    save('conselhos', { ...memoria(), ...m, type: 'conselhos' } as unknown as Registro);

  /* um por conselho por dia */
  function mostrou(id: string, hoje = today(), extra: Partial<Conselho> = {}) {
    if (!NOMES[id]) return;
    const l = itens(hoje);
    if (l.some(x => x.id == id && x.d == hoje)) return;
    gravar({ l: [...l, { id, d: hoje, ...extra }].slice(-MAX) });
  }
  function respondeu(id: string, sim: boolean, hoje = today(), extra: Partial<Conselho> = {}) {
    if (!NOMES[id]) return;
    const l = itens(hoje),
      i = l.findIndex(x => x.id == id && x.d == hoje);
    const novo = { ...(i >= 0 ? l[i] : { id, d: hoje }), ...extra, r: sim ? 1 : 0 } as Conselho;
    gravar({ l: i >= 0 ? l.map((x, n) => (n == i ? novo : x)) : [...l, novo].slice(-MAX) });
  }

  const min = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const relogio = (a: number, b: number) => ((a - b + 2160) % 1440) - 720;
  const treinoBom = (dia: string) => {
    const t = docs['treino-' + dia];
    return !!t && t.fb != 'dificil' && t.fb != 'dor';
  };

  /* 1 certo, 0 errado, undefined quando não há como conferir */
  function confere(x: Conselho, hoje: string): 0 | 1 | undefined {
    const passou = (dia: string) => dia < hoje;
    const n = (v: boolean) => (v ? 1 : 0);
    if (x.id == 'planob' || x.id == 'parecido' || x.id == 'replano') {
      if (!passou(x.d)) return;
      return n(x.id == 'replano' ? !!docs['treino-' + x.d] : treinoBom(x.d));
    }
    if (x.id == 'antes' || x.id == 'brecha') {
      if (!x.para || !passou(x.para)) return;
      return n(!!docs['treino-' + x.para]);
    }
    if (x.id == 'deitar') {
      const s = docs['sono-' + window.SonoAnalise.somaDia(x.d, 1)];
      if (!x.h || !s?.deitou) return;
      return n(relogio(min(s.deitou as string), min(x.h)) <= 30);
    }
    if (x.id == 'hora') {
      if (!x.h || diasEntre(x.d, hoje) < 14) return;
      const fim = window.SonoAnalise.somaDia(x.d, 14);
      const l = Object.values(docs).filter(
        t => t.type == 'treino' && t.date! > x.d && t.date! <= fim && t.at,
      );
      if (l.length < 3) return;
      const perto = l.filter(t => {
        const q = new Date(t.at!);
        return Math.abs(relogio(q.getHours() * 60 + q.getMinutes(), min(x.h!))) <= 60;
      });
      return n(perto.length * 2 >= l.length);
    }
  }

  /* anota o resultado do que já dá para conferir */
  function fechar(hoje = today()) {
    let mudou = false;
    const l = itens(hoje).map(x => {
      /* recusado não é conselho que falhou: o "não" é contado em outro lugar */
      if (x.ok !== undefined || x.r === 0) return x;
      const ok = confere(x, hoje);
      if (ok === undefined) return x;
      mudou = true;
      return { ...x, ok };
    });
    if (mudou) gravar({ l });
    for (const id of Object.keys(NOMES)) descansar(id, hoje);
  }

  const conferidos = (id: string, hoje: string) =>
    itens(hoje).filter(x => x.id == id && x.ok !== undefined);

  function nota(id: string, hoje = today()): number | null {
    const l = conferidos(id, hoje);
    if (l.length < 5) return null;
    return (l.filter(x => x.ok).length + 1) / (l.length + 2);
  }

  /* 6 conferidos e quase nunca ajuda: 45 dias calado, depois uma chance */
  function descansar(id: string, hoje: string) {
    const m = memoria(),
      n = nota(id, hoje);
    if (n === null || conferidos(id, hoje).length < 6 || n >= 0.25) return;
    const ate = m.volta?.[id];
    if (ate && diasEntre(ate, hoje) <= 30) return;
    gravar({ volta: { ...m.volta, [id]: window.SonoAnalise.somaDia(hoje, 45) } });
  }
  const descansa = (id: string, hoje = today()) =>
    (memoria().volta?.[id] || '') > hoje || (memoria().menos?.[id] || '') > hoje;

  /* "Voltar a sugerir" também tira o descanso automático */
  const menos = (id: string, sim: boolean) =>
    gravar({
      menos: { ...memoria().menos, [id]: sim ? somaD(today(), 90) : '' },
      ...(sim ? {} : { volta: { ...memoria().volta, [id]: today() } }),
    });

  /* só contagem, sem dizer que o conselho causou */
  function lista(hoje = today()) {
    return Object.keys(NOMES)
      .map(id => {
        const l = itens(hoje).filter(x => x.id == id);
        const aceitos = l.filter(x => x.r === 1).length;
        const certos = l.filter(x => x.ok === 1).length;
        const vistos = l.filter(x => x.ok !== undefined).length;
        return { id, nome: NOMES[id], aceitos, certos, vistos, descansa: descansa(id, hoje) };
      })
      .filter(x => x.aceitos || x.vistos >= 3);
  }

  /* reordena só os conselhos que disputam entre si; o resto fica no lugar */
  function ordenar<T extends { id: string }>(l: T[], hoje = today()): T[] {
    const vaga = l.map((x, i) => (ORDENAVEIS.includes(x.id) ? i : -1)).filter(i => i >= 0);
    const peso = (x: T) => nota(x.id, hoje) ?? 0.5;
    const ord = vaga.map(i => l[i]).sort((a, b) => peso(b) - peso(a));
    const r = [...l];
    vaga.forEach((i, n) => (r[i] = ord[n]));
    return r;
  }

  window.Conselhos = { mostrou, respondeu, fechar, nota, descansa, menos, lista, ordenar, NOMES };
})();
