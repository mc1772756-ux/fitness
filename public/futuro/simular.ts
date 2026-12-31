// Testar o futuro: sorteia as próximas semanas com o histórico da pessoa. Puro, sem tela.
// Sorteio fixo pela data: a mesma pergunta no mesmo dia dá a mesma resposta.
(() => {
  const RODADAS = 200;
  const soma = (d: string, n: number) =>
    new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
  const semana = (d: string) => new Date(d + 'T12:00Z').getUTCDay();
  const dias = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);

  function sorteio(texto: string) {
    let s = 0;
    for (const c of texto) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const treinos = (docs: Record<string, Registro>, hoje: string) =>
    Object.values(docs)
      .filter(v => v.type == 'treino' && v.kind != 'caminhada' && v.date! < hoje)
      .sort((a, b) => a.date!.localeCompare(b.date!));

  /* o que falta para a conta valer: 4 semanas de uso e 8 treinos avaliados */
  function falta(docs: Record<string, Registro>, hoje: string): string | null {
    const l = treinos(docs, hoje),
      n = l.filter(t => t.fb).length;
    if (n < 8) return `Ainda faltam ${8 - n} treinos avaliados.`;
    const uso = dias(l[0].date!, hoje);
    return uso < 28 ? `Ainda faltam ${28 - uso} dias de histórico.` : null;
  }

  /* chance de treinar em cada dia da semana, nas últimas 12 semanas sem viagem nem doença */
  function chances(docs: Record<string, Registro>, hoje: string, plano: number[]) {
    const eventos = Object.values(docs).filter(
      v => v.type == 'evento' && (v.tipo == 'viagem' || v.tipo == 'doente'),
    );
    const fora = (d: string) => eventos.some(e => e.date! <= d && String(e.ate || e.date) >= d);
    const primeiro = treinos(docs, hoje)[0]?.date || hoje;
    const feitos = Array<number>(7).fill(0),
      previstos = Array<number>(7).fill(0);
    for (let i = 1; i <= 84; i++) {
      const d = soma(hoje, -i),
        w = semana(d);
      if (d < primeiro || fora(d)) continue;
      const fez = !!docs['treino-' + d] && docs['treino-' + d]!.kind != 'caminhada';
      if (plano.includes(w) || fez) previstos[w]++;
      if (fez) feitos[w]++;
    }
    const total = previstos.reduce((a, b) => a + b, 0),
      media = total ? feitos.reduce((a, b) => a + b, 0) / total : 0;
    return previstos.map((p, w) => (p ? (feitos[w] + 2 * media) / (p + 2) : media));
  }

  /* os `n` dias da semana: os de hoje, mais os de maior chance, sem 3 seguidos quando der */
  function escolher(plano: number[], c: number[], n: number) {
    const r = [...plano].sort((a, b) => c[b] - c[a]).slice(0, n);
    const colado = (w: number) => {
      const l = [...r, w];
      return [0, 1, 2, 3, 4, 5, 6].some(i => [0, 1, 2].every(j => l.includes((i + j) % 7)));
    };
    const resto = [1, 2, 3, 4, 5, 6, 0].filter(w => !r.includes(w)).sort((a, b) => c[b] - c[a]);
    while (r.length < n && resto.length) {
      const i = resto.findIndex(w => !colado(w));
      r.push(resto.splice(Math.max(0, i), 1)[0]);
    }
    return r.sort((a, b) => ((a || 7) > (b || 7) ? 1 : -1));
  }

  /* larga de propósito: o hábito muda de semana para semana, e o sorteio não vê isso.
     Medido em 2 mil histórias inventadas (tests/simulador/aleatorio-futuro.mjs) */
  const faixa = (l: number[]) => {
    const o = [...l].sort((a, b) => a - b);
    return [o[Math.floor(o.length * 0.05)], o[Math.floor(o.length * 0.95)]] as [number, number];
  };

  function rodar(p: PedidoFuturo, plano: number[], c: number[]) {
    const l = treinos(p.docs, p.hoje);
    const recentes = l.filter(t => t.date! >= soma(p.hoje, -56));
    const respostas = l.filter(t => t.fb && t.fb != 'dor').slice(-20);
    const modelos = recentes.filter(t => t.kind == 'forca' && t.ids).slice(-4);
    const opcoes = { lento: p.lento, hoje: p.hoje, zera: p.zera };
    const agora = evoluir(recentes, opcoes);
    const r = sorteio(p.hoje + plano.join());
    const feitos: number[] = [],
      subiram: number[] = [];
    for (let k = 0; k < RODADAS; k++) {
      const novos: Registro[] = [];
      for (let i = 0; i < p.semanas * 7; i++) {
        const d = soma(p.hoje, i),
          w = semana(d);
        if (!plano.includes(w) || r() >= c[w]) continue;
        const m = modelos[novos.length % (modelos.length || 1)];
        const fb = respostas[Math.floor(r() * respostas.length)]?.fb;
        novos.push({
          type: 'treino',
          kind: 'forca',
          date: d,
          at: Date.parse(d + 'T12:00Z'),
          ids: m?.ids || [],
          fb: fb as string,
        });
      }
      feitos.push(novos.length);
      const fim = evoluir([...recentes, ...novos], {
        ...opcoes,
        hoje: soma(p.hoje, p.semanas * 7),
      });
      subiram.push(Object.keys(fim).filter(id => fim[id].st > (agora[id]?.st || 0)).length);
    }
    return { feitos: faixa(feitos), sobem: faixa(subiram) };
  }

  function simular(p: PedidoFuturo): Estimativa | { falta: string } {
    const f = falta(p.docs, p.hoje);
    if (f) return { falta: f };
    const c = chances(p.docs, p.hoje, p.dias);
    const n = p.vezes || p.dias.length;
    const plano = n == p.dias.length ? p.dias : escolher(p.dias, c, n);
    const x = rodar(p, plano, c);
    return { ...x, plano, hoje: rodar(p, p.dias, c).feitos };
  }

  /* parar: quantos exercícios voltariam um nível depois de `semanas` sem treinar */
  function parar(p: PedidoFuturo, semanas: number) {
    const l = treinos(p.docs, p.hoje);
    const opcoes = { lento: p.lento, hoje: p.hoje, zera: p.zera };
    const a = evoluir(l, opcoes),
      b = evoluir(l, { ...opcoes, hoje: soma(p.hoje, semanas * 7) });
    return Object.keys(a).filter(id => b[id].st < a[id].st).length;
  }

  window.Futuro = { simular, parar, falta, chances, escolher } as ModFuturo;
})();
