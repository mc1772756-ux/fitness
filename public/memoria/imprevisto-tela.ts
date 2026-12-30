// A proposta de um imprevisto, como cartão da lupa. Nada muda sem toque.
(() => {
  const nomeDia = (d: string) => (d == today() ? 'hoje' : Datas.extenso(d));
  /* "hoje", "no sábado, 3 de janeiro", "na terça, 6 de janeiro" */
  const noDia = (d: string) =>
    d == today() ? 'hoje' : (Datas.semana(d) % 6 ? 'na ' : 'no ') + Datas.extenso(d);
  const botao = (r: string, faz: () => void | RespostaLupa, fica?: boolean) => ({ r, faz, fica });
  const feito = (d: string) => !!docs['treino-' + d];
  const forca = (d: string) => planOf(d).k == 'forca';
  const temForca = (d: string) => forca(d) && !feito(d);
  const semAula = (d: string) =>
    !pfDia(d).compromissos.some(c => c.aula && c.dias.map(Number).includes(Datas.semana(d)));
  const livre = (d: string) => !feito(d) && semAula(d) && !!horaTreino(Datas.semana(d), 40, d);

  function diasDoEvento(x: Imprevisto) {
    const l: string[] = [];
    for (let d = x.de; d <= x.ate && l.length < 30; d = Datas.soma(d, 1)) l.push(d);
    return l;
  }

  const destinos = (x: Imprevisto, de: string) =>
    Imprevistos.destinos({
      de,
      hoje: today(),
      fora: d => d >= x.de && d <= x.ate,
      forca,
      livre,
    });

  function gravar(x: Imprevisto) {
    const chave = `evento-${x.de}-${x.tipo}`,
      antes = docs[chave] ? { ...docs[chave] } : null;
    save(chave, { type: 'evento', date: x.de, ate: x.ate, tipo: x.tipo, palavra: x.palavra });
    return () => save(chave, antes);
  }

  /* guarda o imprevisto e, se houver, troca o treino de dia */
  function aplicar(x: Imprevisto, de?: string, para?: string) {
    if (!ready()) return;
    const desfaz = gravar(x);
    if (de && para) return trocarDias(de, para, desfaz);
    toast('Anotado.', 'Desfazer', desfaz);
  }

  function descansar(x: Imprevisto) {
    if (!ready()) return;
    const desfaz = gravar(x),
      chave = 'dia-' + x.de,
      antes = docs[chave] ? { ...docs[chave] } : null;
    save(chave, { type: 'dia', date: x.de, k: 'descanso' });
    toast('Descanso hoje.', 'Desfazer', () => {
      save(chave, antes);
      desfaz();
    });
  }

  function escolherDia(x: Imprevisto, de: string): RespostaLupa {
    return {
      t: 'Para que dia vai o treino?',
      linhas: [],
      b: destinos(x, de)
        .slice(0, 4)
        .map(d => botao(nomeDia(d), () => aplicar(x, de, d))),
    };
  }

  function semDia(x: Imprevisto, texto: string): RespostaLupa {
    const hoje = today();
    const dias = [
      'hoje',
      'amanhã',
      ...[2, 3, 4, 5].map(i => Datas.NOME[Datas.semana(Datas.soma(hoje, i))]),
    ];
    return {
      t: 'Que dia é?',
      linhas: [],
      b: [],
      fichas: dias.map(d => `${texto} ${d}`),
    };
  }

  function doente(x: Imprevisto): RespostaLupa {
    const linhas = x.febre
      ? ['Com febre, não treine até passar.']
      : ['Descanse hoje. Amanhã pergunto se melhorou.'];
    const temHoje = temForca(today());
    if (temHoje) linhas.push('O treino de força de hoje vira descanso.');
    return {
      t: 'Melhoras',
      linhas,
      b: [botao('Pode ser', () => (temHoje ? descansar({ ...x, de: today() }) : aplicar(x)))],
    };
  }

  /* sem liberação médica, só anota: nenhum convite a treinar */
  function soAnota(x: Imprevisto): RespostaLupa {
    return {
      t: `Entendi: ${x.palavra}`,
      linhas: ['Antes de treinar, vale a liberação do seu médico.'],
      b: x.de ? [botao('Só anotar', () => aplicar(x))] : [],
    };
  }

  function cartao(x: Imprevisto, texto: string): RespostaLupa {
    if (pf().care.block || pf().pend) return soAnota(x);
    if (x.tipo == 'doente') return doente(x);
    if (!x.de) return semDia(x, texto);
    if (x.de < today()) return { t: 'Esse dia já passou', linhas: [], b: [] };
    if (diasEntre(x.de, x.ate) >= 30) return { t: 'Até 30 dias', linhas: [], b: [] };
    const t = `Entendi: ${x.palavra} ${x.de == x.ate ? noDia(x.de) : ''}`.trim();
    const linhas = x.de == x.ate ? [] : [`De ${nomeDia(x.de)} até ${nomeDia(x.ate)}.`];
    const so = botao('Só anotar', () => aplicar(x));
    if (x.tipo == 'viagem') {
      linhas.push('Nesses dias, ofereço o treino de 10 minutos sem aparelho.');
      return { t, linhas, b: [botao('Pode ser', () => aplicar(x)), so] };
    }
    if (x.tipo == 'semacademia') {
      linhas.push('Nesse período, o treino é o de casa.');
      return { t, linhas, b: [botao('Pode ser', () => aplicar(x)), so] };
    }
    if (x.tipo == 'festa')
      linhas.push('A refeição do dia abre em "Comer fora". As outras, iguais.');
    const chuva = x.tipo == 'chuva';
    if (chuva && planOf(x.de).k != 'caminhada')
      return { t, linhas: [...linhas, 'Nesse dia não há caminhada: nada muda.'], b: [so] };
    /* chuva: o dia de força vem para hoje; nos outros, o treino de força sai do dia */
    const de = chuva
      ? [1, 2, 3, -1, -2, -3]
          .map(i => Datas.soma(x.de, i))
          .find(d => d >= today() && temForca(d) && semAula(x.de))
      : diasDoEvento(x).find(temForca);
    if (!de) {
      if (chuva) linhas.push('Faça a marcha em casa, no mesmo tempo da caminhada.');
      else linhas.push('Não há treino de força para mudar.');
      return { t, linhas, b: [botao('Pode ser', () => aplicar(x))] };
    }
    const serveChuva = () =>
      Imprevistos.destinos({ de: de!, hoje: today(), fora: () => false, forca, livre }).includes(
        x.de,
      );
    const para = chuva ? (serveChuva() ? x.de : undefined) : destinos(x, de)[0];
    if (!para) return { t, linhas: [...linhas, 'Melhor deixar passar. O plano segue.'], b: [so] };
    linhas.push(
      chuva
        ? `A força de ${nomeDia(de)} vem para ${nomeDia(x.de)}, e a caminhada vai para lá.`
        : `O treino de ${nomeDia(de)} passa para ${nomeDia(para)}.`,
    );
    const outros = !chuva && destinos(x, de).length > 1;
    return {
      t,
      linhas,
      b: [
        botao('Pode ser', () => aplicar(x, de, para)),
        ...(outros ? [botao('Outro dia', () => escolherDia(x, de), true)] : []),
        so,
      ],
    };
  }

  window.ImprevistoTela = { cartao };
})();
