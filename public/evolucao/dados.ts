// Linha do tempo: transforma os registros em eventos, do mais antigo ao mais novo.
(() => {
  const MARCOS = [1, 10, 25, 50, 100, 200, 300, 500];

  const num = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const quando = (a: Registro, b: Registro) => a.date!.localeCompare(b.date!) || a.at! - b.at!;
  const doTipo = (docs: Record<string, Registro>, tipo: string) =>
    Object.values(docs)
      .filter(v => v.type === tipo && v.date)
      .sort(quando);

  function pesos(docs: Record<string, Registro>) {
    const l = doTipo(docs, 'med').filter(v => v.k === 'peso' && v.a > 0);
    return l.map((v, i) => {
      const d = v.a - l[0].a;
      const sinal = d > 0 ? '+' : '−';
      return {
        tipo: 'peso',
        date: v.date!,
        kg: v.a,
        titulo: `${num(v.a)} kg`,
        nota: !i
          ? 'Primeiro peso registrado'
          : Math.abs(d) < 0.05
            ? 'Igual ao começo'
            : `${sinal}${num(Math.abs(d))} kg desde o começo`,
      };
    });
  }

  // Recorde: mais peso que antes, ou o mesmo peso com mais repetições.
  function cargas(docs: Record<string, Registro>, nomes: PedidoLinha['nomes']) {
    const melhor: Record<string, Registro> = {};
    const saida = [];
    for (const v of doTipo(docs, 'carga')) {
      const m = melhor[v.id];
      if (m && (v.kg < m.kg || (v.kg === m.kg && v.reps <= m.reps))) continue;
      melhor[v.id] = v;
      if (!m) continue;
      saida.push({
        tipo: 'recorde',
        date: v.date!,
        titulo: `${num(v.kg)} kg × ${v.reps}`,
        nome: nomes(v.id),
        nota: `Antes: ${num(m.kg)} kg × ${m.reps}`,
      });
    }
    return saida;
  }

  function marcos(docs: Record<string, Registro>) {
    return doTipo(docs, 'treino').flatMap((v, i) => {
      const n = i + 1;
      if (!MARCOS.includes(n)) return [];
      const titulo = n === 1 ? 'Primeiro treino' : `${n}º treino`;
      return [{ tipo: 'marco', date: v.date!, titulo, nota: `${v.min} minutos` }];
    });
  }

  // Várias fotos do mesmo dia viram um só ponto na linha.
  function albuns(fotos: FotoProgresso[]) {
    const dias: Record<string, FotoProgresso[]> = {};
    for (const f of fotos) (dias[f.data] ||= []).push(f);
    return Object.entries(dias).map(([date, lista]) => ({ tipo: 'foto', date, lista }));
  }

  function eventos({ docs, fotos = [], nomes, semPeso = false }: PedidoLinha): EventoLinha[] {
    return [
      ...marcos(docs),
      ...(semPeso ? [] : pesos(docs)),
      ...albuns(fotos),
      ...cargas(docs, nomes),
    ].sort((a, b) => a.date.localeCompare(b.date));
  }

  globalThis.LinhaDados = { eventos, num };
})();
