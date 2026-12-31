// As respostas da lupa. Cada uma lê o que o app já sabe; nenhuma grava sem um toque.
(() => {
  const DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const REFEICAO = ['o café da manhã', 'o almoço', 'o lanche', 'o jantar'];
  /* palavra → letras de HL */
  const MUSCULOS: [RegExp, string][] = [
    [/\bpernas?\b/, 'tgk'],
    [/\bcoxas?\b/, 't'],
    [/\b(gluteos?|bumbum)\b/, 'g'],
    [/\bpanturrilhas?\b/, 'k'],
    [/\b(peito|peitoral)\b/, 'p'],
    [/\b(costas|dorsal)\b/, 'c'],
    [/\b(abdomen|abdominal|abdominais|barriga|abs)\b/, 'a'],
    [/\bombros?\b/, 's'],
    [/\b(bracos?|biceps|triceps)\b/, 'b'],
  ];
  const nada = (t: string, ...linhas: string[]): RespostaLupa => ({ t, linhas, b: [] });
  const botao = (r: string, faz: () => void, fica?: boolean) => ({ r, faz, fica });
  const semTreino = () => !!pf().care.block || pf().pend;
  const liberar = () =>
    nada('Antes, a saúde', 'Peça a liberação do seu médico ou complete o Perfil.');
  const quando = (d: string) => {
    const n = diasEntre(d, today());
    if (!n) return 'hoje';
    if (n == 1) return 'ontem';
    return n < 7 ? `${DIA[new Date(d + 'T12:00Z').getUTCDay()]}, há ${n} dias` : `há ${n} dias`;
  };
  const virgula = (x: number | string) => String(x).replace('.', ',');

  function mudou(): RespostaLupa {
    const m = Motivos.hoje(today());
    /* sem liberação ou sem perfil, nenhum convite a treinar */
    const b = semTreino() ? [] : [botao('Ver treino', () => Memoria.ir('exercicio'))];
    if (!m.forca) return { t: 'Hoje não tem treino de força', linhas: [], b };
    return m.linhas.length
      ? { t: 'O que mudou hoje', linhas: m.linhas.slice(0, 5), b }
      : { t: 'Hoje o treino está normal', linhas: ['Não cortei nem aumentei nada.'], b };
  }

  const HORAS = () => {
    const p = pfDia(today());
    return [p.hcafe || '07:00', p.halm || '12:30', p.hlan || '16:00', p.hjan || '19:30'];
  };
  /* a próxima refeição de hoje que ainda não foi anotada */
  function refeicaoAgora() {
    const d = new Date(),
      agora = d.getHours() * 60 + d.getMinutes(),
      horas = HORAS().map(emMin),
      /* quem trabalha à noite come depois da meia-noite: a ordem dá a volta no relógio */
      vira = horas.some(h => h < horas[0]!),
      dias = vira ? [somaD(today(), -1), today()] : [today()],
      comidas = dias
        .flatMap(x => mealsOf(x))
        .filter(x => !vira || d.getTime() - x[1].at! < 12 * 36e5)
        .map(x => x[1].name as string);
    /* minutos até o fim do prazo (90 min depois da hora) */
    const falta = (h: number) => (vira ? (h + 90 - agora + 1440) % 1440 : h + 90 - agora);
    let melhor = -1;
    horas.forEach((h, n) => {
      if (falta(h) <= 0 || comidas.includes(MENU[n][0]) || !pickOf(n)[0]) return;
      if (melhor < 0 || (vira && falta(h) < falta(horas[melhor]!))) melhor = n;
    });
    return melhor;
  }
  const diaNome = (d: string) => (d == today() ? 'hoje' : Datas.extenso(d));

  function comer(_t?: string, dia = today(), qual?: number): RespostaLupa {
    const p = pf();
    if (p.care.d.renal)
      return nada('Comida com cuidado nos rins', 'Combine o prato com sua nutricionista.');
    const horas = HORAS(),
      i = qual ?? (dia == today() ? refeicaoAgora() : 1);
    const b = [botao('Ver na dieta', () => Memoria.ir('dieta'))];
    if (i < 0) return { t: 'As refeições de hoje já passaram', linhas: [], b };
    const n = diasEntre(today(), dia);
    const o = n ? semana().dias[n]?.[i] : pickOf(i)[2];
    if (!o) return nada('Ainda não montei a comida desse dia');
    const x = n ? o.x : pickOf(i)[0]!;
    const linhas = [`Para ${REFEICAO[i]} de ${diaNome(dia)}, às ${horas[i]}.`];
    const meta = goals().p;
    if (p.nums != 'nao' && meta) {
      linhas.push(`Tem cerca de ${R(x[2])} g de proteína.`);
      if (!n) {
        const comeu = sum(mealsOf(today()).flatMap(m => m[1].items as ItemRefeicao[])).p;
        linhas.push(`Hoje você anotou ${R(comeu)} de ${R(meta)} g.`);
      }
    }
    Assunto.guardar({ id: 'comer', dia, refeicao: i, porque: linhas });
    return { t: x[0], linhas, b, fichas: ['E amanhã?', ...(n ? [] : ['Trocar'])] };
  }

  /* outro prato permitido para a mesma refeição, com "Usar este" */
  function trocarPrato(a: Assunto): RespostaLupa {
    const i = a.refeicao!;
    if (a.dia != today()) return nada('Troco quando o dia chegar', 'Peça de novo no dia.');
    const atual = pickOf(i);
    const fixo = atual[2]?.fixa || atual[2]?.marmita || window.Troca?.prato(i);
    const lista = fixo || pf().care.d.renal ? [] : opts(i);
    const n = (lista.findIndex(o => o.x[0] == atual[0]?.[0]) + 1) % (lista.length || 1);
    const o = lista[n];
    if (!o || o.x[0] == atual[0]?.[0]) return nada('Não há outra opção para essa refeição');
    return {
      t: o.x[0],
      linhas: [
        `Outra opção para ${REFEICAO[i]}.`,
        ...(atual[0]
          ? [
              Comparar.prato(atual[0], o.x, {
                semNumeros: pf().nums == 'nao' || !!pf().care.d.renal,
                emCasa: () => false,
                safra: k => !!window.Safra?.tem(k, today()),
                nome: k => (FOOD[k]?.[0] || k).toLowerCase(),
                favorito: !!window.Favoritos?.tem(o.x[0]),
              }),
            ].filter(Boolean)
          : []),
      ],
      b: [
        botao('Usar este', () => {
          window.Prato?.soltar(i);
          menuPick[i] = n;
          renderMenu();
          Memoria.ir('dieta');
        }),
      ],
      fichas: ['E amanhã?'],
    };
  }

  function falta(): RespostaLupa {
    const p = pf(),
      G = goals(),
      T = sum(mealsOf(today()).flatMap(m => m[1].items as ItemRefeicao[]));
    const linhas: string[] = [];
    const resta = (nome: string, meta: number, feito: number, un: string) =>
      linhas.push(
        feito >= meta
          ? `${nome}: a meta de hoje já foi alcançada.`
          : `${nome}: faltam ${R(meta - feito)} ${un}.`,
      );
    if (p.nums != 'nao') {
      if (G.kcal) resta('Calorias', G.kcal, T.kcal, 'kcal');
      if (G.p && !p.care.d.renal) resta('Proteína', G.p, T.p, 'g');
    }
    if (G.water && !p.care.noWater) resta('Água', G.water, Agua.doDia(docs, today()), 'copos');
    if (!linhas.length) return nada('Sem meta para mostrar', 'Pelo seu perfil, não faço contas.');
    return {
      t: 'Para hoje',
      linhas,
      b: [botao('Ver na dieta', () => Memoria.ir('dieta'))],
    };
  }

  function quandoTreinei(texto: string): RespostaLupa {
    const achou = MUSCULOS.find(([re]) => re.test(texto));
    const serve = (id: string) => !achou || [...achou[1]].some(g => (HL[id] || '').includes(g));
    const t = treinosFeitos()
      .filter(x => x.kind == 'forca' && x.ids?.some(serve))
      .sort((a, b) => b.date!.localeCompare(a.date!))[0];
    if (!t) return nada('Não achei treino anotado com isso');
    const nomes = (t.ids as string[]).filter(id => EX[id] && serve(id)).map(id => EX[id].n);
    return {
      t: 'Foi ' + quando(t.date!),
      linhas: nomes.slice(0, 4),
      b: [botao('Ver na agenda', () => Memoria.ir('agenda'))],
    };
  }

  function peso(texto: string): RespostaLupa {
    const com = [
      ...new Set(
        Object.values(docs)
          .filter(v => v.type == 'carga')
          .map(v => v.id!),
      ),
    ]
      .filter(id => EX[id as string])
      .map(id => id as string);
    if (!com.length) return nada('Ainda não há carga anotada');
    const palavras = (id: string) =>
      Perguntas.limpo(EX[id].n)
        .split(' ')
        .filter(w => w.length > 3);
    const pontos = (id: string) => palavras(id).filter(w => texto.includes(w)).length;
    const id = [...com].sort((a, b) => pontos(b) - pontos(a))[0];
    if (!pontos(id))
      return nada(
        'De qual exercício?',
        ...com.slice(0, 5).map(x => `${EX[x].n}: ${virgula(cargas(x).at(-1)!.kg)} kg`),
      );
    const l = cargas(id),
      u = l.at(-1)!,
      max = Math.max(...l.map(c => c.kg as number));
    return nada(
      `${EX[id].n}: ${virgula(u.kg)} kg × ${u.reps}`,
      `Foi ${quando(u.date!)}.`,
      `Maior carga anotada: ${virgula(max)} kg.`,
    );
  }

  function proximo(_t?: string, dia?: string): RespostaLupa {
    if (semTreino()) return liberar();
    for (let i = 0; i < 7; i++) {
      const dt = dia || somaD(today(), i),
        d = planOf(dt),
        wd = new Date(dt + 'T12:00Z').getUTCDay();
      if (dia && d.k != 'forca') {
        Assunto.guardar({ id: 'proximo', dia: dt, porque: ['É o que está no plano.'] });
        return nada(diaNome(dt) + ': sem treino de força');
      }
      if (!dia && (d.k != 'forca' || docs['treino-' + dt])) continue;
      const h = horaTreino(wd, mins(d.v!, wd, dt), dt);
      const nome = dt == today() ? 'Hoje' : dt == somaD(today(), 1) ? 'Amanhã' : DIA[wd];
      const linhas = [`Cerca de ${mins(d.v!, wd, dt)} minutos de força.`];
      Assunto.guardar({ id: 'proximo', dia: dt, porque: linhas });
      const titulo = nome[0].toUpperCase() + nome.slice(1);
      return {
        t: h ? `${titulo}, às ${h.h}` : titulo,
        linhas,
        b: [botao('Ver agenda', () => Memoria.ir('agenda'))],
        fichas: ['E amanhã?'],
      };
    }
    return nada('Sem treino de força nos próximos 7 dias');
  }

  function quinze(): RespostaLupa {
    if (semTreino()) return liberar();
    const pode = planOf(today()).k == 'forca' && !docs['treino-' + today()];
    return pode
      ? {
          t: 'Tem o treino de 15 minutos',
          linhas: ['Ele fica em Exercício, em "Tenho pouco tempo".'],
          b: [
            botao('Abrir', () => {
              Memoria.ir('exercicio');
              setTimeout(() => {
                document.getElementById('pouco')?.click();
                document.getElementById('rapido')?.focus();
              }, 100);
            }),
          ],
        }
      : {
          t: 'Hoje não há treino de força pendente',
          linhas: [],
          b: [botao('Ver exercício', () => Memoria.ir('exercicio'))],
        };
  }

  function cansado(): RespostaLupa {
    if (semTreino()) return liberar();
    const chave = 'humor-' + today();
    if (docs[chave]?.v == 'cansado')
      return nada('Anotado: hoje é dia de pegar leve', textoHumor('cansado'));
    return {
      t: 'Quer pegar leve hoje?',
      linhas: ['Anotando, o treino fica com 1 série a menos onde der.'],
      b: [
        botao(
          'Anotar cansaço',
          () => {
            if (!ready()) return;
            const antes = docs[chave] ? { ...docs[chave] } : null;
            save(chave, { type: 'humor', date: today(), v: 'cansado' });
            toast('Anotado.', 'Desfazer', () => save(chave, antes));
          },
          true,
        ),
      ],
    };
  }

  const RESPOSTAS: Record<string, (texto: string) => RespostaLupa> = {
    mudou,
    comer,
    falta,
    quando: quandoTreinei,
    peso,
    proximo: texto => proximo('', Datas.achar(texto, today())?.de),
    quinze,
    cansado,
    dormi: () => ({
      t: 'Anote como foi a noite',
      linhas: ['Com noite ruim, o treino do dia fica mais leve.'],
      b: [botao('Abrir o Sono', () => Memoria.ir('dormir'))],
    }),
    sabe: () => ({
      t: 'O que você anotou, só neste aparelho',
      linhas: [
        'Em "Meus padrões" mostro o que aprendi, e dá para corrigir.',
        ...Contos.lista().map(c => Contos.frase(c)),
      ],
      b: [
        botao('Ver', () => Memoria.ir('inicio', 'padroes')),
        ...Contos.lista().map(c => ({
          r: 'Apagar: ' + Contos.frase(c).slice(0, 30),
          faz: () => Contos.apagar(c.chave),
          fica: true,
        })),
      ],
    }),
    porque: () => window.Dialogo!.porque(),
    treinar: texto => window.Dialogo!.treinar(texto),
    semana: () => window.Dialogo!.semana(),
    dormir: () => window.Dialogo!.dormir(),
    ia: () =>
      nada(
        'Não.',
        'Sigo regras e uso o que você anotou.',
        'IA só na foto do prato e, se você baixar, para sugerir onde ir.',
      ),
  };

  function trava(e: Entendido): RespostaLupa {
    if (e.trava == 'crise')
      return nada(
        'Você não precisa passar por isso sem ajuda',
        'CVV: ligue 188, de graça, a qualquer hora.',
        'Em perigo agora, ligue 192.',
      );
    if (e.trava == 'mal') return nada('Pare agora', Conversa.FALAS.alerta);
    if (e.trava == 'remedio') return nada('Isso é com seu médico ou farmacêutico');
    /* prato meu com esse nome: confere também os ingredientes dele */
    /* basta uma palavra em comum: na dúvida, avisa */
    const ditas = (e.comida || '').split(/\s+/).filter(p => p.length >= 4);
    const meus = [...new Set(ditas.flatMap(p => window.MeusPratos?.buscar(p) || []))];
    const itens = meus.map(x => ({ n: x.n, ing: x.ing.map(i => i.n) }));
    const alergia = [
      ...new Set([
        ...(window.Alergia?.texto(pf(), e.comida) || []),
        ...(window.Alergia?.itens(pf(), itens) || []),
      ]),
    ];
    const nao = window.Alergia?.duvidas(pf(), itens) || [];
    if (!alergia.length && nao.length)
      return nada('Não sei se tem o seu alérgeno', `Confira: ${nao.join(', ')}.`);
    return alergia.length
      ? nada('Atenção: alergia', `Você marcou alergia a: ${alergia.join(', ')}.`)
      : window.Posso?.responder(e.comida || '') ||
          nada(
            'Não digo se pode ou não',
            'Confira os ingredientes e, na dúvida, pergunte ao médico.',
          );
  }

  function responder(id: string, texto: string) {
    const limpo = Perguntas.limpo(texto);
    const r = RESPOSTAS[id](limpo);
    const serve = ['mudou', 'falta', 'quando', 'peso'];
    if (serve.includes(id)) Assunto.guardar({ id, dia: today(), porque: r.linhas });
    return r;
  }

  const SEM_ASSUNTO = (): RespostaLupa => ({
    t: 'Sobre o quê? Escolha uma:',
    linhas: [],
    b: [],
    fichas: ['O que eu como agora?', 'Posso treinar hoje?'],
  });

  function continuar(c: Continuacao): RespostaLupa {
    const a = Assunto.ler();
    if (!a) return SEM_ASSUNTO();
    if (c.tipo == 'porque')
      return nada('Por quê?', ...(a.porque?.length ? a.porque : ['É o que está anotado no app.']));
    if (c.tipo == 'troca') return a.id == 'comer' ? trocarPrato(a) : SEM_ASSUNTO();
    if (c.tipo == 'alvo') {
      if (a.id != 'quando' && a.id != 'peso') return SEM_ASSUNTO();
      return responder(a.id, c.texto!);
    }
    const dia = c.dia || a.dia!;
    if (a.id == 'comer') return comer('', dia, c.refeicao ?? a.refeicao);
    if (a.id == 'proximo' && c.tipo == 'dia') return proximo('', dia);
    return SEM_ASSUNTO();
  }

  /* qual função do app o código entendeu: a IA (entende/) compara com a dela */
  const FUNCAO: Record<string, string> = {
    mudou: 'por_que_mudou',
    comer: 'o_que_comer',
    falta: 'quanto_falta',
    quando: 'historico_treino',
    peso: 'historico_treino',
    proximo: 'proximo_treino',
    quinze: 'treino_curto',
    cansado: 'anotar',
    dormi: 'anotar',
    sabe: 'o_que_sabe',
    ia: 'o_que_sabe',
    porque: 'anotar',
    treinar: 'proximo_treino',
    semana: 'ver_evolucao',
    dormir: 'anotar',
  };
  const de = (f: string, r: RespostaLupa): RespostaLupa => ({ ...r, f });

  /* o que mostrar na lupa: pergunta completa ganha da continuação */
  function conversa(e: Entendido, texto: string): RespostaLupa[] {
    const t = e.t || '';
    if (!t) return [];
    const futuro = window.FuturoRespostas?.responder(t);
    if (futuro) return [de('simular_futuro', futuro)];
    /* "comi pão e dormi mal": vários fatos de uma vez, confirmados num cartão */
    const livre = window.Fala && window.FraseLivre?.ler(texto, new Date());
    /* "to com tontua": o alerta só aparece depois de desfazer o erro */
    if (livre?.trava == 'crise' || livre?.trava == 'mal')
      return [trava({ trava: livre.trava, ids: [] })];
    if (window.Jeitos.NAO_SEI.test(t)) return [];
    if (livre && livre.fatos.length >= 2) return [de('anotar', window.FraseLivre!.cartao(livre))];
    const hoje = today();
    const imp = Imprevistos.achar(t, hoje);
    const conto = Contos.achar(t, texto, hoje);
    /* data distante com "meu/minha" é lembrança, não imprevisto */
    if (conto?.a == 'data') return [de('anotar', Contos.cartao(conto))];
    if (imp && (imp.de || !e.ids.length))
      return [de('replanejar', ImprevistoTela.cartao(imp, texto.trim()))];
    if (e.ids.length) return e.ids.map(id => de(FUNCAO[id], responder(id, texto)));
    const c = Assunto.continuar(t, hoje);
    if (c) return [continuar(c)];
    if (conto) return [de('anotar', Contos.cartao(conto))];
    return livre?.fatos.length ? [de('anotar', window.FraseLivre!.cartao(livre))] : [];
  }
  window.Respostas = { responder, trava, conversa };
})();
