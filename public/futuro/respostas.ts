// "E se...?" na lupa: estimativa com o histórico da pessoa, sempre dita como estimativa.
(() => {
  const AVISO = 'É uma estimativa com o seu histórico. Pode sair diferente.';
  const nada = (t: string, ...linhas: string[]): RespostaLupa => ({ t, linhas, b: [] });
  const faixa = ([a, b]: [number, number]) => (a == b ? `${a}` : `entre ${a} e ${b}`);
  const NUM: Record<string, number> = {
    uma: 1,
    um: 1,
    duas: 2,
    dois: 2,
    tres: 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
  };
  const DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  const pedido = (semanas: 4 | 8 | 12, vezes?: number): PedidoFuturo => ({
    docs,
    hoje: today(),
    dias: pf().dias.map(Number),
    semanas,
    vezes,
    lento: lento(pf()),
    zera: pf().zera,
  });

  /* peso: só com ritmo medido e sem nenhuma das travas */
  function peso(): string[] {
    const p = pf(),
      imc = +p.peso / (+p.altura / 100) ** 2;
    if (p.nums == 'nao' || p.care.d.gest || p.care.noGoal || +p.idade < 18 || imc < 18.5) return [];
    const r = window.Energia?.ritmo(window.Energia.pesagens(docs, today()));
    if (r === null || r === undefined) return [];
    const kg = Math.round(((+p.peso * r) / 100) * 4 * 10) / 10;
    const quanto = String(Math.abs(kg)).replace('.', ',');
    return [
      Math.abs(kg) < 0.3
        ? 'Se o ritmo das pesagens seguir igual, o peso fica parecido em 4 semanas.'
        : `Se o ritmo das pesagens seguir igual: cerca de ${quanto} kg ` +
          `${kg < 0 ? 'a menos' : 'a mais'} em 4 semanas.`,
    ];
  }

  function usar(plano: number[]) {
    if (!ready()) return;
    const antes = prof!.dias;
    const texto = typeof antes?.[0] == 'string';
    const dias = (texto ? plano.map(String) : plano) as typeof antes;
    save('perfil', { ...prof!, dias });
    toast('Dias de treino trocados.', 'Desfazer', () => save('perfil', { ...prof!, dias: antes }));
  }

  function parar(semanas: number): RespostaLupa {
    const p = pedido(4),
      f = window.Futuro.falta(docs, today());
    if (f) return nada('Ainda não dá para estimar', f);
    const d = semanas * 7;
    if (d < 14) return nada(`Parando ${semanas} semana`, 'O treino volta como está hoje.', AVISO);
    const cortes = d >= 28 || +pf().idade >= 65 ? '50%, 30%, 20% e 10%' : '50% e depois 30%';
    const n = window.Futuro.parar(p, semanas);
    return nada(
      `Parando ${semanas} semanas`,
      `Na volta, o app tiraria séries: ${cortes} nas primeiras semanas.`,
      n ? `${n} ${n == 1 ? 'exercício voltaria' : 'exercícios voltariam'} um nível.` : '',
      AVISO,
    );
  }

  function treinar(vezes?: number): RespostaLupa {
    if (vezes && (vezes < 2 || vezes > 5))
      return nada('O plano vai de 2 a 5 dias', 'É o limite do seu Perfil.');
    const x = window.Futuro.simular(pedido(4, vezes));
    if ('falta' in x) return nada('Ainda não dá para estimar', x.falta);
    const [a, b] = x.sobem;
    const linhas = [
      `${faixa(x.feitos)} treinos de força em 4 semanas` +
        (vezes ? `; como está hoje seriam ${faixa(x.hoje)}.` : '.'),
      b ? `De ${a} a ${b} exercícios subiriam de nível no app.` : 'Os níveis ficariam como estão.',
      ...(vezes ? [] : peso()),
      AVISO,
    ];
    const r = nada(
      vezes ? `Treinando ${vezes} vezes` : 'Continuando assim',
      ...linhas.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
    );
    if (vezes && vezes != pf().dias.length) {
      r.linhas.push(`Dias sugeridos: ${x.plano.map(w => DIA[w]).join(', ')}.`);
      r.b.push({ r: `Usar ${vezes} dias`, faz: () => usar(x.plano) });
    }
    return r;
  }

  /* bebida ou caminhada na frase: quem responde é a tela "E se eu…" */
  function mudar(t: string, n: (s?: string) => number): RespostaLupa | null {
    const pedido: PedidoMudanca = {};
    const corta = /\b(cortar|tirar|parar de (tomar|beber)|ficar sem|diminuir|reduzir|menos)\b/.exec(
      t,
    );
    if (corta) {
      const como = /diminuir|reduzir|menos/.test(corta[1]) ? 'metade' : 'nenhuma';
      for (const [id, re] of [
        ['refri', /\brefri(gerante)?s?\b/],
        ['suco', /\bsucos?\b/],
        ['alcool', /\b(cervejas?|alcool|bebida alcoolica)\b/],
      ] as const)
        if (re.test(t)) (pedido.bebidas ||= {})[id] = como;
    }
    const anda = /\bcaminhar (mais )?(\d+) (min|minutos)\b/.exec(t);
    if (anda) pedido.caminhar = Math.min(60, +anda[2]);
    if (!pedido.bebidas && !pedido.caminhar) return null;
    if (window.FuturoTela.semPeso())
      return nada('Aqui eu simulo só os treinos', 'Pergunte: e se eu treinar 4 vezes?');
    const vezes = n(/\btreinar? (\d+|[a-z]+) (vez|vezes|x|dias)\b/.exec(t)?.[1]);
    if (vezes >= 2 && vezes <= 5) pedido.vezes = vezes;
    const r = nada('Dá para simular', 'Vejo a faixa provável daqui a 3 meses.');
    r.b.push({ r: 'Ver daqui a 3 meses', faz: () => window.FuturoTela.abrir(pedido) });
    return r;
  }

  /* `t` sem acento e minúsculo; null quando não é uma pergunta de futuro */
  function responder(t: string): RespostaLupa | null {
    if (!/^(e )?se (eu )?/.test(t)) return null;
    if (/\b(comer menos|pular|remedio|insulina|glicemia|pressao|jejum|dieta)\b/.test(t))
      return nada('Isso eu não simulo', 'Comida, remédio e exames: fale com quem cuida de você.');
    if (pf().care.block || pf().pend)
      return nada('Ainda não dá para estimar', 'Primeiro responda sobre a sua saúde no Perfil.');
    const n = (s?: string) => (s ? (NUM[s] ?? +s) : 0);
    const mudanca = mudar(t, n);
    if (mudanca) return mudanca;
    const vezes = /\btreinar? (\d+|[a-z]+) (vez|vezes|x|dias)\b/.exec(t);
    if (vezes && n(vezes[1])) return treinar(n(vezes[1]));
    const p = /\b(parar|ficar sem treinar) (por )?(\d+|[a-z]+) (semana|semanas|mes|meses)\b/.exec(
      t,
    );
    if (p && n(p[3])) return parar(Math.min(12, n(p[3]) * (p[4].startsWith('m') ? 4 : 1)));
    if (/\b(continuar|seguir) (assim|como estou|desse jeito)\b/.test(t)) return treinar();
    return null;
  }

  window.FuturoRespostas = { responder };
})();
