// Evolução das séries e repetições.
/* @evolucao: função pura, testada em tests/.
   Lê os treinos registrados e devolve o degrau (0 a 4) de cada exercício */
function evoluir(treinos: Registro[], { lento = false, hoje, zera = {} }: OpcoesEvoluir) {
  const R: Record<string, Grau> = {},
    n = (d: string) =>
      Date.UTC(
        ...(d.split('-').map((x, i) => (i == 1 ? (x as unknown as number) - 1 : +x)) as [
          number,
          number,
          number,
        ]),
      ) / 864e5,
    precisa = lento ? 4 : 2;
  const parado = (e: Grau, ate: string) => {
    const g = n(ate) - n(e.ult);
    if (g >= 21) {
      e.st = 0;
      e.f = 0;
    } else if (g >= 10) {
      e.st = Math.max(0, e.st - 1);
      e.f = 0;
    }
  };
  for (const t of [...treinos].sort((a, b) =>
    a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : a.at! - b.at!,
  ))
    for (const id of t.ids || []) {
      if (zera[id] >= t.at!) continue;
      const e = (R[id] ??= { st: 0, f: 0, dor: false, ult: t.date! });
      parado(e, t.date!);
      e.ult = t.date!;
      if (t.fb == 'dor') {
        e.al = false;
        e.f = 0;
        e.dor = (t.dor || []).includes(id);
        if (e.dor) e.st = Math.max(0, e.st - 2);
        continue;
      }
      /* sem resposta: o alívio do "difícil" já foi usado neste treino */
      if (!t.fb) {
        if (!t.curto) e.al = false;
        continue;
      }
      /* difícil alivia já no próximo: desce um degrau ou, no primeiro, tira 1 série (al).
         Se a pessoa disse qual, só aquele; falta de fôlego muda o descanso, não a dificuldade */
      if (t.fb == 'dificil' && t.falta != 'folego' && (!t.dif || t.dif.includes(id))) {
        e.dor = false;
        e.f = 0;
        e.al = !e.st;
        e.st = Math.max(0, e.st - 1);
        continue;
      }
      /* treino curto não muda o degrau; dor e difícil, acima, continuam valendo */
      if (t.curto) continue;
      e.al = false;
      e.dor = false;
      /* fácil em dia de sono ruim ou de cansaço não sobe o degrau */
      if ((t.leve || t.cansado) && t.fb == 'facil') continue;
      if (t.fb == 'facil') {
        e.d = 0;
        if (++e.f >= precisa) {
          e.st = Math.min(4, e.st + 1);
          e.f = 0;
        }
      } else e.f = 0;
    }
  for (const id in R) parado(R[id], hoje);
  return R;
}
