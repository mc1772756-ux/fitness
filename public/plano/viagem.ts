// Modo viagem / sem tempo: treinos de 5 ou 10 minutos, sem aparelho.
// Só escolhe os exercícios; quem toca o treino é o app.
(() => {
  // Cada grupo vai do mais fácil ao mais difícil (um nível por posição).
  const GRUPOS = [
    ['cadeira', 'agachamento', 'afundo'],
    ['parede', 'joelhos', 'flexao'],
    ['ponte', 'ponte', 'ponte1'],
    ['pranchaj', 'inseto', 'prancha'],
    ['panturrilha', 'panturrilha', 'panturrilha'],
  ];
  // Entram quando as regras de saúde ou uma dor tiram um grupo inteiro.
  const RESERVA = ['perdigueiro', 'marcha'];

  // O nível da pessoa, ou o mais fácil permitido do mesmo grupo.
  const doGrupo = (grupo: string[], nivel: number, pode: Serve) =>
    grupo
      .slice(0, nivel + 1)
      .reverse()
      .find(pode);

  const candidatos = (nivel: number, pode: Serve): string[] => {
    const lista = GRUPOS.map(g => doGrupo(g, nivel, pode)).filter(Boolean) as string[];
    return [...new Set([...lista, ...RESERVA.filter(pode)])];
  };

  // Segundos de uma série, na mesma conta que o app usa para prever a duração.
  const serie = (ex: Exercicio) => (ex.side ? 65 : 42);

  /**
   * minutos: 5 ou 10. nivel: 0, 1 ou 2. cuidado: pressão, coração ou 70+.
   * pode(id), dose(id) e EX vêm do app.
   */
  function montar(minutos: number, { nivel, cuidado, pode, dose, EX }: PedidoViagem) {
    const sets = minutos > 5 ? 2 : 1;
    const aquecer = minutos > 5 || cuidado ? 120 : 60;
    const alongar = 60;
    let sobra = minutos * 60 - aquecer - alongar;
    const ids: string[] = [];
    let rest = 30;
    for (const id of candidatos(nivel, pode)) {
      // Com pressão alta ou coração, o descanso do plano (90 s) não encurta.
      const descanso = cuidado ? dose(id).rest : Math.min(30, dose(id).rest);
      const custo = sets * (serie(EX[id]) + descanso);
      // Aceita passar até meio minuto, e sempre leva ao menos 2 exercícios.
      if (ids.length >= 2 && custo > sobra + 30) continue;
      ids.push(id);
      rest = descanso;
      sobra -= custo;
    }
    return { ids, opcoes: { sets, rest, aquecer, alongar, semPeso: true } };
  }

  const botoes = () =>
    [5, 10]
      .map(m => `<button class="ghost" data-viagem="${m}">Sem aparelho, ${m} min</button>`)
      .join('');

  globalThis.Viagem = { montar, botoes };
})();
