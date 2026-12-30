// Meus padrões: contas sobre os registros. Funções puras, sem tocar na tela.
(() => {
  const soma = (dia: string, n: number) => SonoAnalise.somaDia(dia, n);
  const dias = (de: string, n: number) => Array.from({ length: n }, (_, i) => soma(de, i));
  const pesado = (t: Registro) => t.fb === 'dificil' || t.fb === 'dor';
  const avaliado = (t?: Registro) => !!t && ['facil', 'bom', 'dificil', 'dor'].includes(t.fb);
  const media = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);

  const refeicoes = (docs: Record<string, Registro>) => {
    const m: Record<string, Registro[]> = {};
    for (const x of Object.values(docs))
      if (x.type === 'meal' && !x.bebida) (m[x.date!] ??= []).push(x);
    return m;
  };
  // dia de comida só vale com 2 refeições ou mais anotadas
  const proteina = (l?: Registro[]) =>
    !l || l.length < 2
      ? null
      : l
          .flatMap(x => x.items as ItemRefeicao[])
          .reduce((s, i) => s + i.p * ((i as { q?: number }).q ?? 1), 0);

  // As 8 semanas até ontem. `n` é quantos registros há em cada período de 4 semanas.
  function tendencias(docs: Record<string, Registro>, hoje: string, semNum: boolean) {
    const comida = refeicoes(docs);
    const semanas = Array.from({ length: 8 }, (_, s) => dias(soma(hoje, -56 + s * 7), 7));
    const linha = <T>(valor: (dia: string) => T | null) => {
      const s = semanas.map(l => l.map(valor).filter((v): v is T => v !== null));
      return [s, s.slice(0, 4).flat(), s.slice(4).flat()] as const;
    };
    const treino = (d: string) => docs['treino-' + d] ?? null;
    const monta = <T>(
      [s, antes, agora]: readonly [T[][], T[], T[]],
      altura: (l: T[]) => number | null,
      total: (l: T[]) => number | null,
    ): Tendencia => ({
      barras: s.map(l => (l.length ? altura(l) : null)),
      antes: { n: antes.length, v: total(antes) },
      agora: { n: agora.length, v: total(agora) },
    });
    const nums = (l: number[]) => media(l);
    return {
      comida: semNum
        ? monta(
            linha(d => (comida[d] ? 1 : null)),
            l => l.length,
            l => l.length,
          )
        : monta(
            linha(d => proteina(comida[d])),
            nums,
            nums,
          ),
      exercicio: monta(
        linha(treino),
        l => l.length,
        l => l.length / 4,
      ),
      sono: monta(
        linha(d => (docs['sono-' + d]?.h as number) || null),
        nums,
        nums,
      ),
      recuperacao: monta(
        linha(d => (avaliado(docs['treino-' + d]) ? +pesado(docs['treino-' + d]) : null)),
        l => l.filter(Boolean).length / l.length,
        l => l.filter(Boolean).length,
      ),
    };
  }

  // Quantos registros há nas últimas 12 semanas, para dizer o que falta juntar.
  function juntados(docs: Record<string, Registro>, hoje: string) {
    const comida = refeicoes(docs);
    const l = dias(soma(hoje, -83), 84);
    return {
      noites: l.filter(d => docs['sono-' + d]?.como || docs['sono-' + d]?.h).length,
      treinos: l.filter(d => avaliado(docs['treino-' + d])).length,
      comida: l.filter(d => proteina(comida[d]) !== null).length,
    };
  }

  // Para cada padrão: `a` de `n` no grupo observado e `b` de `m` no outro.
  // O intervalo vale para o dia do resultado (o treino, o "cansado" ou a noite).
  function pares(docs: Record<string, Registro>, c: PedidoPares): Par[] {
    const comida = refeicoes(docs);
    const noite = (d: string) => {
      const r = docs['sono-' + d] as NoiteAnotada | undefined;
      return r && (r.como || r.h) ? r : undefined;
    };
    const n = Math.round((Date.parse(c.ate) - Date.parse(c.de)) / 864e5) + 1;
    const lista = dias(c.de, Math.max(0, n));
    const par = (id: number, ver: (d: string) => [boolean, boolean] | null): Par => {
      const x = { id, a: 0, n: 0, b: 0, m: 0 };
      for (const d of lista) {
        const v = ver(d);
        if (!v) continue;
        if (v[0]) {
          x.n++;
          x.a += +v[1];
        } else {
          x.m++;
          x.b += +v[1];
        }
      }
      return x;
    };
    /* a diferença só entre dias iguais da semana: domingo com domingo */
    const mesmoDia = (ver: (d: string) => [boolean, boolean] | null) => {
      let soma = 0,
        peso = 0;
      for (let wd = 0; wd < 7; wd++) {
        const x = par(0, d => (new Date(d + 'T12:00Z').getUTCDay() == wd ? ver(d) : null));
        if (!x.n || !x.m) continue;
        const w = (x.n * x.m) / (x.n + x.m);
        soma += w * (x.a / x.n - x.b / x.m);
        peso += w;
      }
      /* sem dias comparáveis, não dá para afirmar */
      return peso >= 2 ? soma / peso : 0;
    };
    const semTreinoNaVespera = (d: string): [boolean, boolean] | null => {
      const r = noite(d);
      return r ? [!docs['treino-' + soma(d, -1)], Sono.ruim(r)] : null;
    };
    const treino = (d: string) => {
      const t = docs['treino-' + d];
      return avaliado(t) && !(c.semDor && t.fb === 'dor') ? t : null;
    };
    return [
      par(1, d => {
        const t = treino(d),
          r = noite(d);
        return t && r ? [Sono.ruim(r), pesado(t)] : null;
      }),
      par(2, d => {
        const h = docs['humor-' + d],
          r = noite(d);
        return h && r ? [Sono.ruim(r), h.v === 'cansado'] : null;
      }),
      { ...par(3, semTreinoNaVespera), semana: mesmoDia(semTreinoNaVespera) },
      par(4, d => {
        const r = noite(d);
        // sem 2 refeições anotadas na véspera, não dá para saber
        if (!r || proteina(comida[soma(d, -1)]) === null) return null;
        const cama = SonoAnalise.valida(r.deitou) ? r.deitou! : c.deitar;
        return [!!SonoAnalise.perto(docs, d, cama).jantar, Sono.ruim(r)];
      }),
      par(5, d => {
        const t = treino(d),
          p = proteina(comida[soma(d, -1)]);
        return c.meta && t && p !== null ? [p < c.meta, pesado(t)] : null;
      }),
    ];
  }

  // Fisher bicaudal: chance de uma diferença assim aparecer por acaso.
  function fisher(a: number, n: number, b: number, m: number) {
    const comb = (x: number, k: number) => {
      let r = 1;
      for (let i = 1; i <= k; i++) r = (r * (x - k + i)) / i;
      return r;
    };
    const k = a + b,
      t = comb(n + m, k),
      p = (x: number) => (comb(n, x) * comb(m, k - x)) / t;
    let s = 0;
    for (let x = Math.max(0, k - m); x <= Math.min(n, k); x++)
      if (p(x) <= p(a) * 1.0000001) s += p(x);
    return Math.min(1, s);
  }

  const diferenca = (x: Par) => (x.n && x.m ? x.a / x.n - x.b / x.m : 0);
  // pelo menos 5 de cada lado, 30 pontos de diferença e acaso até 5%
  const vale = (x: Par) =>
    x.n >= 5 &&
    x.m >= 5 &&
    Math.abs(diferenca(x)) >= 0.3 - 1e-9 &&
    fisher(x.a, x.n, x.b, x.m) <= 0.05 &&
    (x.semana === undefined || x.semana * Math.sign(diferenca(x)) >= 0.3 - 1e-9);

  globalThis.PadroesContas = { tendencias, juntados, pares, fisher, diferenca, vale };
})();
