/* O destaque do Início: uma coisa só, a próxima do dia. Só a escolha, sem tela. */
(() => {
  const minutos = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  /* a refeição ainda conta como próxima até uma hora e meia depois do horário */
  const TOLERANCIA = 90;

  function escolher(e: EstadoInicio): ProximoInicio {
    if (e.semPerfil) return { tipo: 'perfil' };
    if (e.perguntaSono) return { tipo: 'sono' };
    let refeicao = -1,
      hora = Infinity;
    e.refeicoes.forEach((r, i) => {
      if (!r.faz || r.anotada || minutos(r.hora) + TOLERANCIA <= e.agora) return;
      if (minutos(r.hora) < hora) {
        refeicao = i;
        hora = minutos(r.hora);
      }
    });
    if (e.treino && minutos(e.treino) <= hora) return { tipo: 'treino', hora: e.treino };
    if (refeicao >= 0) return { tipo: 'refeicao', refeicao, hora: e.refeicoes[refeicao].hora };
    return { tipo: 'fim' };
  }

  window.Proximo = { escolher };
})();
