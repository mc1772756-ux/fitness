// Aprender com o "não": 3 recusas do mesmo tipo de sugestão em 60 dias e o app para.
(() => {
  const memoria = () => (docs.memoria || {}) as MemoriaApp;
  const NOMES: Record<TipoNao, string> = {
    dia: 'passar o treino de dia',
    hora: 'mudar o horário do treino',
    curto: 'o treino curto',
    troca: 'trocar exercício',
    viagem: 'o treino leve na volta de viagem',
  };

  const recentes = (tipo: TipoNao, hoje: string) =>
    (memoria().naos?.[tipo] || []).filter(d => diasEntre(d, hoje) < 60);

  function anotar(tipo: TipoNao) {
    const hoje = today();
    Memoria.gravar({ naos: { ...memoria().naos, [tipo]: [...recentes(tipo, hoje), hoje] } });
  }

  /* sem resposta à pergunta, vale parar */
  const calado = (tipo: TipoNao) => recentes(tipo, today()).length >= 3;

  function recado(hoje: string): Recado | null {
    for (const tipo of Object.keys(NOMES) as TipoNao[]) {
      const id = 'k:' + tipo;
      if (recentes(tipo, hoje).length < 3 || !Avisos.pode(id, hoje)) continue;
      if (memoria().certo?.[tipo] && diasEntre(memoria().certo![tipo]!, hoje) < 60) continue;
      const fim = (campos: Partial<MemoriaApp>) => () => {
        Avisos.respondeu(id);
        Memoria.gravar(campos);
      };
      return {
        id,
        pergunta: true,
        t: Frases.dizer('perguntas.naoParar', { o: NOMES[tipo] }, { hoje }),
        q: ['Você disse não 3 vezes nos últimos 60 dias.'],
        b: [
          { r: 'Certo', a: 'faz', faz: fim({ certo: { ...memoria().certo, [tipo]: hoje } }) },
          {
            r: 'Pode continuar',
            a: 'faz',
            faz: fim({ naos: { ...memoria().naos, [tipo]: [] } }),
          },
        ],
      };
    }
    return null;
  }

  /* comida recusada em 3 pratos diferentes: oferece marcar "não gosto" */
  function comida(hoje: string): Recado | null {
    const nomes = [...(window.Prato?.recusados() || [])] as string[];
    const contagem: Record<string, number> = {};
    for (const n of nomes) {
      const prato = MENU.flatMap(([, l]) => l).find(x => x[0] === n);
      for (const k of new Set(prato?.[4].split(' ') || [])) contagem[k] = (contagem[k] || 0) + 1;
    }
    const k = Object.keys(contagem).find(k => contagem[k] >= 3 && FOOD[k] && !pf().food[k]);
    if (!k || !Avisos.pode('k:' + k, hoje)) return null;
    const id = 'k:' + k,
      nome = FOOD[k][0].toLowerCase();
    return {
      id,
      pergunta: true,
      t: Frases.dizer('perguntas.comida', { nome }, { hoje }),
      q: ['Dá para mudar quando quiser no Perfil.'],
      b: [
        {
          r: 'Marcar',
          a: 'faz',
          faz: () => {
            Avisos.respondeu(id);
            if (!ready()) return;
            const antes = { ...pf().food };
            save('perfil', { ...(prof || {}), food: { ...antes, [k]: -1 } });
            toast('Anotado.', 'Desfazer', () => save('perfil', { ...(prof || {}), food: antes }));
          },
        },
        { r: 'Não', a: 'faz', faz: () => (Avisos.respondeu(id), Memoria.adiar(id, 60)) },
      ],
    };
  }

  window.Nao = { anotar, calado, recado, comida };
})();
