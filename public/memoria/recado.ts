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
      proposta: { h: h.h, acorda: pfDia(hoje).hacorda || pfDia(hoje).hcafe, duracao: 30 },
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

  /* refeição sem anotação, treino que passou da hora ou cansaço: propõe o resto do dia */
  function replano(hoje: string): Recado | null {
    const C = window.Cerebro;
    if (!C || docs['replano-' + hoje] || window.Nao?.calado('replano')) return null;
    /* no máximo 3 dias por semana: mais que isso vira cobrança */
    const ofertas = (docs.conselhos as MemoriaConselhos | undefined)?.l?.filter(
      x => x.id == 'replano' && x.d < hoje && diasEntre(x.d, hoje) < 7,
    );
    if ((ofertas?.length || 0) >= 3) return null;
    /* quem atravessa a meia-noite: o que foi anotado antes está no dia anterior */
    if (new Date().getHours() < 4) return null;
    const d = C.hoje(),
      p = pf(),
      agora = new Date(),
      min = agora.getHours() * 60 + agora.getMinutes();
    const R = window.CerebroRegras,
      acorda = C.ler(hoje).acorda,
      hh = `${agora.getHours()}`.padStart(2, '0') + ':' + `${agora.getMinutes()}`.padStart(2, '0');
    const passou = (h: string) => R.desde(hh, acorda) - R.desde(h, acorda);
    const ver = (m: MotivoReplano): BotaoMemoria => ({
      r: 'Ver proposta',
      a: 'faz',
      faz: () => window.MeuDia?.propor(m),
    });
    const deixar: BotaoMemoria = { r: 'Deixar como está', a: 'nao' };
    const nomes = ['Café', 'Almoço', 'Lanche', 'Jantar'];
    /* só pergunta a quem costuma anotar: senão viraria cobrança diária */
    const anota = Object.values(docs).filter(
      x => x.type == 'meal' && x.date! < hoje && diasEntre(x.date!, hoje) <= 7,
    ).length;
    const atrasada =
      anota >= 3 && d.refeicoes.find(r => r.estado == 'atrasada' && passou(r.h) < 300);
    const id = 'replano';
    if (atrasada && !p.care.hipo)
      return {
        id,
        pergunta: true,
        t: Frases.dizer('cerebro.refeicao', { r: nomes[atrasada.i] }, { hoje }),
        q: [`Era para as ${atrasada.h} e não há anotação.`],
        b: [
          { r: 'Comi', a: 'faz', faz: () => Memoria.ir('dieta') },
          { r: 'Vou comer agora', a: 'faz', faz: () => window.MeuDia?.propor('atraso') },
          { r: 'Pulei', a: 'faz', faz: () => window.MeuDia?.propor('pulou') },
        ],
      };
    const t = d.treino;
    /* quem ainda não usa o treino não é cobrado */
    const treina = treinosFeitos().some(x => x.date! < hoje && diasEntre(x.date!, hoje) <= 14);
    /* quem costuma treinar em outra hora recebe a pergunta do horário, não esta */
    if (t.h && !t.feito && !habitoHora(hoje) && treina && passou(t.h) >= 60 && passou(t.h) < 300)
      return {
        id,
        pergunta: true,
        t: Frases.dizer('cerebro.treino', { h: t.h }, { hoje }),
        q: ['A hora passou e o treino não foi marcado.'],
        b: [ver('atraso'), deixar],
      };
    if (humorDe(hoje) == 'cansado' && t.h && !t.feito)
      return {
        id,
        pergunta: true,
        t: Frases.dizer('cerebro.cansado', {}, { hoje }),
        q: ['Você marcou que está cansado.'],
        b: [ver('cansado'), deixar],
      };
    return null;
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
      ? [() => dor(hoje), () => (p.care.block ? null : sono(hoje, m)), () => carta(hoje), incomodo]
      : [
          () => dor(hoje),
          () => Dia.parecido(hoje) || sono(hoje, m),
          () => imprevisto(hoje),
          () => replano(hoje),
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
    const C = window.Cerebro,
      decisao = C?.hoje();
    const serve = (r: Recado) =>
      memoria().visto?.[r.id] != hoje &&
      !window.Conselhos?.descansa(r.id, hoje) &&
      (!decisao || C!.aceita(r.id, decisao, r.proposta));
    for (let i = 0; i < fontes.length; i++) {
      let r = fontes[i]();
      if (!r || !serve(r)) continue;
      /* entre os conselhos que disputam, o que mais tem dado certo vem primeiro */
      if (window.Conselhos?.NOMES[r.id]) {
        const outros = fontes
          .slice(i + 1)
          .map(f => f())
          .filter((o): o is Recado => !!o && !!window.Conselhos!.NOMES[o.id] && serve(o));
        r = window.Conselhos.ordenar([r, ...outros], hoje)[0];
      }
      if (travado) r.b = r.b.filter(b => b.a != 'treino' && b.a != 'normal');
      return r;
    }
    return null;
  }
  window.RecadoDia = { escolher, habitoHora };
})();
