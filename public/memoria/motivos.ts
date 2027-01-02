// Por que o treino mudou: pergunta a quem decide (doseDe, session, Ajuste), sem repetir a regra.
(() => {
  const nomes = (ids: string[]) => [...new Set(ids)].map(x => EX[x].n.toLowerCase()).join(', ');

  const CORTES: Record<string, (dt: string) => string> = {
    cansado: () => 'Você marcou que está cansado hoje.',
    plano: () => plano()!.motivo,
    pausa: dt => {
      const v = Pausa.volta(dt);
      return v ? `Faz ${v.dias} dias do último treino de força.` : 'Esta semana é mais leve.';
    },
    dificil: () => 'Você achou o último treino difícil.',
    viagem: () => 'É o primeiro treino depois da viagem.',
    forca: () => 'Você disse que faltou força.',
    recuperando: () => 'Um músculo de hoje ainda está se recuperando do último treino.',
    folego: () => 'Faltou fôlego: o descanso cresceu e saiu uma série.',
    sono: dt => {
      const h = docs['sono-' + dt]?.h as number | undefined;
      return h ? `Você anotou cerca de ${h} horas de sono.` : 'Você anotou que dormiu mal.';
    },
  };

  /* linhas com o que mudou hoje em relação ao treino normal; vazia quando nada mudou */
  function hoje(dt: string) {
    const d = planOf(dt);
    const wd = new Date(dt + 'T12:00Z').getUTCDay();
    if (d.k != 'forca') return { forca: false, linhas: [] as string[], ids: [] as string[] };
    const ids = session(d.v!, wd);
    const saiu = [...tirados, ...poupados].filter(x => !ids.includes(x));
    const E = evo();
    const doses = ids.map(id => ({ id, q: doseDe(id, E, dt) }));
    const linhas: string[] = [];
    const cortes = [...new Set(doses.flatMap(x => x.q.cortes || []))];
    if (cortes.length) {
      const n = doses.filter(x => x.q.cortes!.length).length;
      linhas.push(`Há menos séries em ${n} de ${ids.length} exercícios.`);
      linhas.push(...cortes.map(c => CORTES[c](dt)));
    }
    if (saiu.length) linhas.push(`Por causa da dor, ficou de fora: ${nomes(saiu)}.`);
    for (const id of ids) {
      const a = Ajuste.de(id);
      for (const l of a.linhas)
        if (l.o != 'Mais leve') linhas.push(`${EX[id].n}: ${l.o.toLowerCase()}. ${l.porque}`);
    }
    return { forca: true, linhas, ids };
  }
  window.Motivos = { hoje };
})();
