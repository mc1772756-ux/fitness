// Cérebro único: quem manda quando dois conselhos brigam. Contas puras, sem tela.
(() => {
  const min = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  /* minutos desde que a pessoa acorda: vale para quem deita depois da meia-noite */
  const desde = (h: string, acorda: string) => (min(h) - min(acorda) + 1440) % 1440;
  const FOLGA = 60; // o treino termina 1 hora antes de deitar

  function nivel(e: EstadoDia): DecisaoDia['treino']['nivel'] {
    if (e.travado || e.doente || e.tipo == 'descanso' || !e.hora) return 'nada';
    if (e.curto || e.replanoCurto) return 'curto';
    return e.cortes ? 'leve' : 'normal';
  }

  /* o treino de `duracao` minutos, começando em `h`, acaba antes da folga de deitar? */
  const cabe = (h: string, duracao: number, acorda: string, deitar: string) =>
    desde(h, acorda) + duracao <= desde(deitar, acorda) - FOLGA;

  function decidir(e: EstadoDia): DecisaoDia {
    const n = nivel(e);
    const refeicoes = e.refeicoes.map(r => ({
      i: r.i,
      h: r.h,
      estado: r.feita
        ? ('feita' as const)
        : r.pulada
          ? ('pulada' as const)
          : /* sem anotação não é pulada: só está atrasada */
            desde(r.h, e.acorda) + 90 <= desde(e.agora, e.acorda) && !e.semPergunta
            ? ('atrasada' as const)
            : ('vem' as const),
    }));
    const motivos = e.motivos.slice(0, 3);
    return {
      treino: {
        nivel: n,
        ...(n != 'nada' && e.hora ? { h: e.hora } : {}),
        feito: e.feito,
        min: n == 'curto' ? Math.min(15, e.duracao) : e.duracao,
      },
      refeicoes,
      deitar: e.deitar,
      motivos,
      compromisso: e.compromisso,
      doente: e.doente,
      replanejado: e.replanejado,
    };
  }

  const AJUSTES = ['ajuste', 'evolucao', 'carga'];
  const APOS_REPLANO = ['planob', 'volta', 'parecido'];
  const CONVITES = ['planob', 'parecido', 'volta', 'ajuste', 'carga', 'replano'];

  /* o recado cabe no dia decidido? `x` diz o que ele propõe */
  function aceita(id: string, d: DecisaoDia, x: PropostaRecado = {}) {
    const n = d.treino.nivel;
    if (AJUSTES.includes(id) && n != 'normal') return false; // C1
    if (APOS_REPLANO.includes(id) && (n == 'nada' || d.replanejado)) return false; // C2
    if ((id == 'antes' || id == 'brecha') && x.paraHoje)
      if (n == 'leve' || n == 'nada' || x.cabeHoje === false) return false; // C3
    if (id == 'hora' && x.h && x.acorda) {
      const fim = desde(x.h, x.acorda) + (x.duracao || 0);
      if (fim > desde(d.deitar, x.acorda) - FOLGA) return false; // C4
    }
    if (CONVITES.includes(id) && (d.doente || d.treino.feito)) return false; // C5
    return true;
  }

  window.CerebroRegras = { decidir, aceita, cabe, desde, FOLGA };
})();
