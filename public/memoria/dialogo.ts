// Respostas de conversa: por que o cansaço, se dá para treinar, a semana e a hora de deitar.
// Só diz o que está anotado. Não é diagnóstico.
(() => {
  const soma = (d: string, n: number) => somaD(d, n);
  const ultimos = (n: number) => Array.from({ length: n }, (_, i) => soma(today(), -i));
  const horas = (h: number) => String(Math.round(h * 10) / 10).replace('.', ',');
  const noite = (d: string) => docs['sono-' + d] as NoiteAnotada | undefined;
  const nada = (t: string, ...linhas: string[]): RespostaLupa => ({ t, linhas, b: [] });
  const ir = (r: string, aba: string) => ({ r, faz: () => Memoria.ir(aba) });

  const RISCO = new RegExp(
    '\\b(dor|doendo|doente|febre|gripad\\w|gripe|lesao|machucad\\w|gravida|cirurgia|' +
      'travad\\w|vomit\\w*|ansia|enjoo)\\b',
  );

  function motivosCansaco(): string[] {
    const l: string[] = [],
      hoje = today(),
      n = noite(hoje);
    if (n && Sono.ruim(n))
      l.push(n.h ? `Esta noite você dormiu ${horas(n.h)} h.` : 'Você anotou uma noite ruim.');
    const ruins = ultimos(7).filter(d => Sono.ruim(noite(d))).length;
    if (ruins >= 3) l.push(`Foram ${ruins} noites ruins nos últimos 7 dias.`);
    const treinos = ultimos(3)
      .map(d => docs['treino-' + d])
      .filter(Boolean);
    if (treinos.length >= 2) l.push(`Você treinou ${treinos.length} vezes em 3 dias.`);
    if (treinos.some(t => t.fb == 'dificil' || t.fb == 'dor'))
      l.push('Um treino recente foi marcado como pesado.');
    const meta = pf().care.noWater ? 0 : goals().water,
      ontem = Agua.doDia(docs, soma(hoje, -1));
    if (meta && ontem && ontem < meta / 2)
      l.push(`Ontem você anotou ${ontem} de ${meta} copos de água.`);
    if (window.Imprevistos?.no(docs, hoje)?.tipo == 'doente')
      l.push('Você marcou que está doente.');
    return l.slice(0, 4);
  }

  function porque(): RespostaLupa {
    const l = motivosCansaco();
    const linhas = l.length ? l : ['Anote o sono e a água por uns dias e pergunte de novo.'];
    return {
      t: l.length ? 'O que pode estar pesando' : 'No que você anotou não vejo um motivo',
      linhas: [...linhas, 'Se o cansaço durar semanas ou vier com outro sinal, procure um médico.'],
      b: [{ r: 'Pegar leve hoje', faz: () => window.Respostas!.responder('cansado', '') }],
    };
  }

  function treinar(texto = ''): RespostaLupa {
    if (pf().care.block || pf().pend)
      return nada('Antes, a saúde', 'Peça a liberação do seu médico ou complete o Perfil.');
    if (RISCO.test(texto))
      return nada('Com isso eu não respondo', 'Fale com um profissional antes de treinar.');
    const d = window.Cerebro.hoje(),
      t = d.treino;
    const b = [ir('Ver o treino', 'exercicio')];
    if (d.doente) return nada('Hoje é dia de descanso', 'Você marcou que está doente.');
    if (t.feito) return { t: 'Você já treinou hoje', linhas: [], b };
    if (t.nivel == 'nada') return { t: 'Hoje não há treino no plano', linhas: [], b };
    const nivel = { curto: 'curto', leve: 'leve', normal: 'normal' }[t.nivel];
    return {
      t: `No plano de hoje: treino ${nivel}`,
      linhas: [`${t.h ? `Às ${t.h}, c` : 'C'}erca de ${t.min} minutos.`, ...d.motivos],
      b,
    };
  }

  function semana(): RespostaLupa {
    const dias = ultimos(7);
    const feitos = dias.filter(d => docs['treino-' + d]).length;
    const h = dias.map(d => noite(d)?.h).filter((x): x is number => !!x);
    const comida = dias.filter(d => mealsOf(d).some(m => !m[1].bebida)).length;
    const agua = dias.filter(d => Agua.doDia(docs, d)).length;
    const media = horas(h.reduce((s, x) => s + x, 0) / (h.length || 1)),
      anotadas = `${h.length} ${h.length == 1 ? 'noite anotada' : 'noites anotadas'}`;
    const linhas = [
      `Treinos: ${feitos}.`,
      h.length
        ? `Sono: ${media} h por noite (${anotadas}).`
        : 'Sono: nenhuma noite com horas anotadas.',
      `Comida anotada em ${comida} de 7 dias.`,
      `Água anotada em ${agua} de 7 dias.`,
    ];
    return { t: 'Seus últimos 7 dias', linhas, b: [ir('Ver evolução', 'perfil')] };
  }

  const dormir = (): RespostaLupa => ({
    t: `Deitar às ${window.Cerebro.ler().deitar}`,
    linhas: ['É o horário do seu plano de hoje.'],
    b: [ir('Abrir o Sono', 'dormir')],
  });

  window.Dialogo = { porque, treinar, semana, dormir };
})();
