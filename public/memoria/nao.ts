// Aprender com o "não": 3 recusas do mesmo tipo de sugestão em 60 dias e o app para.
(() => {
  const memoria = () => (docs.memoria || {}) as MemoriaApp;
  const NOMES: Record<TipoNao, string> = {
    dia: 'passar o treino de dia',
    hora: 'mudar o horário do treino',
    curto: 'o treino curto',
    troca: 'trocar exercício',
    viagem: 'o treino leve na volta de viagem',
    replano: 'refazer o resto do dia',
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

  /* alimentos que contam como um só */
  const GRUPOS_COMIDA: Record<string, [string, string[]]> = {
    peixe: ['peixe', ['peixe', 'pintado', 'atum', 'sardinha']],
    ovo: ['ovo', ['ovo', 'ovof']],
  };
  /* o que costuma ser o motivo da recusa; o resto é acompanhamento */
  const PRINCIPAIS = 'peixe ovo frango coxa carne moida musculo porco linguica tofu'.split(' ');
  const grupo = (k: string) =>
    Object.keys(GRUPOS_COMIDA).find(g => GRUPOS_COMIDA[g][1].includes(k)) || k;
  const itens = (g: string) => GRUPOS_COMIDA[g]?.[1] || [g];

  /* O que explica as recusas: 3 pratos com o principal, ou 2 tipos dele (atum e sardinha).
     Acompanhamento (tomate) só quando os pratos não têm o mesmo principal. */
  function motivo(pratos: string[][], serve: (g: string) => boolean) {
    const com = (g: string) => pratos.filter(f => f.some(k => grupo(k) == g));
    const todos = [...new Set(pratos.flat().map(grupo))];
    const principal = todos
      .filter(g => PRINCIPAIS.includes(g) && serve(g))
      .filter(g => {
        const l = com(g);
        const tipos = new Set(l.flat().filter(k => grupo(k) == g));
        return l.length >= 3 || (l.length >= 2 && tipos.size >= 2);
      })
      .sort((a, b) => com(b).length - com(a).length)[0];
    if (principal) return principal;
    return todos.find(g => {
      const l = com(g);
      if (PRINCIPAIS.includes(g) || !serve(g) || l.length < 3) return false;
      const motivos = PRINCIPAIS.map(p => l.filter(f => f.some(k => grupo(k) == p)).length);
      return Math.max(...motivos) < 2;
    });
  }

  /* comida recusada em pratos diferentes: oferece marcar "não gosto" */
  function comida(hoje: string): Recado | null {
    const nomes = [...(window.Prato?.recusados() || [])] as string[];
    const todos = MENU.flatMap(([, l]) => l);
    const pratos = nomes.map(n => todos.find(x => x[0] === n)?.[4].split(' ') || []);
    const gosto = pf().food;
    const g = motivo(pratos, g => itens(g).some(k => FOOD[k] && !gosto[k]));
    if (!g || !Avisos.pode('k:' + g, hoje)) return null;
    const id = 'k:' + g,
      nome = GRUPOS_COMIDA[g]?.[0] || FOOD[g][0].toLowerCase();
    const n = pratos.filter(f => f.some(k => grupo(k) == g)).length;
    return {
      id,
      pergunta: true,
      t: Frases.dizer('perguntas.comida', { nome, n }, { hoje }),
      q: ['Vale por uns meses. Depois eu pergunto de novo.'],
      b: [
        {
          r: 'Marcar',
          a: 'faz',
          faz: () => {
            Avisos.respondeu(id);
            if (!ready()) return;
            const antes = { ...pf().food };
            const food = { ...antes };
            /* o que ela marcou que gosta continua */
            for (const k of itens(g)) if (FOOD[k] && !(food[k] > 0)) food[k] = -1;
            save('perfil', { ...(prof || {}), food });
            toast('Anotado.', 'Desfazer', () => save('perfil', { ...(prof || {}), food: antes }));
          },
        },
        { r: 'Não', a: 'faz', faz: () => (Avisos.respondeu(id), Memoria.adiar(id, 60)) },
      ],
    };
  }

  window.Nao = { anotar, calado, recado, comida, motivo };
})();
