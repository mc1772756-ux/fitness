// Recado do dia: um por vez, o de maior peso. Sem dado, sem frase.
(() => {
  const virgula = (x: number | string) => String(x).replace('.', ',');
  const dias = (de: string, ate: string) => diasEntre(de, ate);
  const memoria = () => (docs.memoria || {}) as MemoriaApp;
  const recusado = (id: string, hoje: string) =>
    !!memoria().nunca?.includes(id) || (memoria().nao?.[id] || '') > hoje;

  function habitoHora(hoje: string) {
    const p = pf();
    if (p.care.hipo || recusado('hora', hoje) || window.Nao?.calado('hora')) return null;
    return Habitos.hora(docs, p.hora, mins('A', 1) || 40);
  }

  const verTreino: BotaoMemoria = { r: 'Ver treino', a: 'treino' };
  const entendi: BotaoMemoria = { r: 'Entendi', a: 'fechar' };

  function dor(hoje: string): Recado | null {
    const v = Object.values(docs)
      .filter(
        x =>
          ((x.type == 'treino' && x.fb == 'dor' && x.dor?.length) || x.type == 'dor') &&
          x.date! <= hoje &&
          dias(x.date!, hoje) <= 14,
      )
      /* a dor de hoje só vale a partir de amanhã (doeuHaPouco) */
      .filter(x => x.date != hoje)
      .sort((a, b) => b.date!.localeCompare(a.date!))[0];
    const id = v && ((v.dor as string[] | undefined)?.[0] ?? (v.id as string));
    if (!id || !EX[id]) return null;
    return {
      id: 'dor',
      t: FrasesRecado.dizer('dor', hoje, { ex: EX[id].n.toLowerCase() }),
      q: [
        `Você marcou dor há ${dias(v.date!, hoje)} dias.`,
        'Por 2 semanas, o exercício sai ou dá lugar a um mais fácil.',
        'Se a dor continuar, procure um profissional.',
      ],
      b: [verTreino, { r: 'Já passou', a: 'fechar' }],
    };
  }

  function sono(hoje: string, m: MotivosHoje): Recado | null {
    // a noite curta avisada na véspera já tem o aviso dela no Exercício
    if (!Sono.leve(docs, hoje) || !Sono.ruim(docs['sono-' + hoje])) return null;
    if (!m.forca || docs['treino-' + hoje]) return null;
    if (!m.ids.some(id => doseDe(id, evo(), hoje).cortes!.includes('sono'))) return null;
    const h = docs['sono-' + hoje]?.h as number | undefined;
    return {
      id: 'sono',
      t: h
        ? FrasesRecado.dizer('sono', hoje, { h: h + ' horas' })
        : FrasesRecado.dizer('sonoRuim', hoje),
      q: m.linhas.slice(0, 3),
      b: [
        { r: 'Está bom assim', a: 'fechar' },
        { r: 'Quero o normal', a: 'normal' },
      ],
    };
  }

  function volta(hoje: string, m: MotivosHoje): Recado | null {
    if (!m.forca || docs['treino-' + hoje]) return null;
    const usou = m.ids.some(id => doseDe(id, evo(), hoje).cortes!.includes('pausa'));
    if (!usou) return null;
    const v = Pausa.volta(hoje);
    return {
      id: 'volta',
      t: v ? FrasesRecado.dizer('volta', hoje, { dias: v.dias }) : FrasesRecado.dizer('leve', hoje),
      q: m.linhas.slice(0, 3),
      b: [{ r: 'Está bom assim', a: 'fechar' }, verTreino],
    };
  }

  function ajuste(hoje: string, m: MotivosHoje): Recado | null {
    if (!m.forca || docs['treino-' + hoje]) return null;
    for (const id of m.ids) {
      const a = Ajuste.de(id);
      const chave = a.reps ? 'reps' : a.rest ? 'descanso' : '';
      if (!chave) continue;
      const linha = a.linhas.find(l => l.o != 'Mais leve')!;
      return {
        id: 'ajuste',
        t: FrasesRecado.dizer(chave, hoje, { ex: EX[id].n.toLowerCase() }),
        q: [linha.porque, `Mudou: ${linha.o.toLowerCase()} em ${EX[id].n.toLowerCase()}.`],
        b: [verTreino, entendi],
      };
    }
    return null;
  }

  function horario(hoje: string): Recado | null {
    const ultima = memoria().horaVista;
    /* no máximo uma vez por semana */
    if (ultima && ultima != hoje && dias(ultima, hoje) < 7) return null;
    const h = habitoHora(hoje);
    if (!h) return null;
    return {
      id: 'hora',
      t: FrasesRecado.dizer('hora', hoje, { h: h.h }),
      q: [
        `${h.perto} dos últimos ${h.de} treinos foram perto desse horário.`,
        `No plano está ${pf().hora}.`,
      ],
      b: [
        { r: 'Mudar para ' + h.h, a: 'hora', v: h.h },
        { r: 'Deixar como está', a: 'nao' },
      ],
    };
  }

  function carga(hoje: string, m: MotivosHoje): Recado | null {
    if (!m.forca || docs['treino-' + hoje]) return null;
    for (const id of m.ids) {
      const u = cargas(id)
        .filter(c => c.date! < hoje)
        .at(-1);
      if (!u) continue;
      const d = { ex: EX[id].n.toLowerCase(), kg: virgula(u.kg), reps: u.reps };
      return {
        id: 'carga',
        t: FrasesRecado.dizer('carga', hoje, d),
        q: [`Anotado há ${dias(u.date!, hoje)} dias.`, 'O treino de hoje tem esse exercício.'],
        b: [verTreino, entendi],
      };
    }
    return null;
  }

  /* comparação com você mesmo, no máximo 1 vez por semana */
  function evolucao(hoje: string): Recado | null {
    const p = pf();
    if (
      p.care.d.gest ||
      window.Pausa?.volta(hoje) ||
      plano()?.leve ||
      !Avisos.pode('evolucao', hoje)
    )
      return null;
    for (const id of Object.keys(EX)) {
      if (doeu(id)) continue;
      const e = Comparar.evolucao(docs, id, hoje);
      if (!e) continue;
      return {
        id: 'evolucao',
        pergunta: true,
        t: Frases.dizer('perguntas.evolucao', { ...e, ex: EX[id].n.toLowerCase() }, { hoje }),
        q: ['Os dois números são seus.'],
        b: [{ r: 'Boa', a: 'faz', faz: () => Avisos.respondeu('evolucao') }],
      };
    }
    return null;
  }

  /* o que foi combinado para hoje */
  function imprevisto(hoje: string): Recado | null {
    const e = Imprevistos.no(docs, hoje);
    if (e) {
      const botoes: Record<string, BotaoMemoria[]> = {
        festa: [{ r: 'Comer fora', a: 'faz', faz: () => Memoria.ir('dieta', 'foraSec') }],
        viagem: [{ r: 'Treino de 10 min', a: 'faz', faz: () => Memoria.ir('exercicio', 'pouco') }],
      };
      return {
        id: 'imprevisto',
        t: Frases.dizer('perguntas.imprevisto', Imprevistos.partes(e, 'Hoje'), { hoje }),
        q: ['Você me contou, e ajustei o que era preciso.'],
        b: [...(botoes[e.tipo as string] || []), entendi],
      };
    }
    const ontem = Imprevistos.no(docs, Datas.soma(hoje, -1));
    if (ontem?.tipo != 'doente') return null;
    return {
      id: 'melhorou',
      t: 'Ontem você não estava bem. Melhorou?',
      q: ['Antes de voltar a treinar, quero saber.'],
      b: [
        { r: 'Melhorei', a: 'fechar' },
        {
          r: 'Ainda não',
          a: 'faz',
          faz: () => {
            if (!ready()) return;
            const chaves = ['dia-' + hoje, `evento-${hoje}-doente`];
            const antes = chaves.map(c => (docs[c] ? { ...docs[c]! } : null));
            toast('Descanso hoje.', 'Desfazer', () => chaves.forEach((c, n) => save(c, antes[n])));
            save(chaves[0], { type: 'dia', date: hoje, k: 'descanso' });
            save(chaves[1], {
              type: 'evento',
              date: hoje,
              ate: hoje,
              tipo: 'doente',
              palavra: 'doente',
            });
          },
        },
      ],
    };
  }

  function carta(hoje: string): Recado | null {
    const l = window.CartaTela?.atual(hoje);
    return l
      ? { id: 'carta', rot: 'Ler', t: 'Sua semana em poucas frases', q: l, b: [entendi] }
      : null;
  }

  /* o recado de hoje, ou nada */
  function escolher(hoje: string): Recado | null {
    const p = pf();
    if (memoria().off) return null;
    const travado = !!p.care.block || p.pend;
    const m = Motivos.hoje(hoje);
    const incomodo = () => VoltaPergunta.conto(hoje, 'incomodo');
    const fontes = travado
      ? [() => dor(hoje), () => sono(hoje, m), () => carta(hoje), incomodo]
      : [
          () => dor(hoje),
          () => Dia.parecido(hoje) || sono(hoje, m),
          () => imprevisto(hoje),
          () => Especiais.recado(hoje),
          () => VoltaPergunta.conto(hoje, 'data'),
          () => Dia.planoB(hoje),
          () => volta(hoje, m),
          () => carta(hoje),
          () => Antes.recado(hoje),
          () => VoltaPergunta.pulo(hoje),
          () => VoltaPergunta.ficaram(hoje),
          () => VoltaPergunta.conto(hoje),
          () => Nao.recado(hoje) || Nao.comida(hoje),
          () => window.Validade?.recado(hoje) || null,
          () => ajuste(hoje, m),
          () => evolucao(hoje),
          () => horario(hoje),
          () => carga(hoje, m),
        ];
    for (const f of fontes) {
      const r = f();
      if (!r || memoria().visto?.[r.id] == hoje) continue;
      if (travado) r.b = r.b.filter(b => b.a != 'treino' && b.a != 'normal');
      return r;
    }
    return null;
  }
  window.RecadoDia = { escolher, habitoHora };
})();
