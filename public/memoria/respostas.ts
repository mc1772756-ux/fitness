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
  const botao = (r: string, faz: () => void) => ({ r, faz });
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

  function comer(): RespostaLupa {
    const p = pf();
    if (p.care.d.renal)
      return nada('Comida com cuidado nos rins', 'Combine o prato com sua nutricionista.');
    const d = new Date(),
      agora = d.getHours() * 60 + d.getMinutes(),
      horas = [p.hcafe || '07:00', p.halm || '12:30', p.hlan || '16:00', p.hjan || '19:30'],
      comidas = mealsOf(today()).map(x => x[1].name as string);
    const i = horas.findIndex(
      (h, n) => emMin(h) + 90 > agora && !comidas.includes(MENU[n][0]) && !!pickOf(n)[0],
    );
    const b = [botao('Ver na dieta', () => Memoria.ir('dieta'))];
    if (i < 0) return { t: 'As refeições de hoje já passaram', linhas: [], b };
    const x = pickOf(i)[0]!;
    const linhas = [`Para ${REFEICAO[i]}, às ${horas[i]}.`];
    const meta = goals().p;
    if (p.nums != 'nao' && meta) {
      const comeu = sum(mealsOf(today()).flatMap(m => m[1].items as ItemRefeicao[])).p;
      linhas.push(`Tem cerca de ${R(x[2])} g de proteína.`);
      linhas.push(`Hoje você anotou ${R(comeu)} de ${R(meta)} g.`);
    }
    return { t: x[0], linhas, b };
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

  function proximo(): RespostaLupa {
    if (semTreino()) return liberar();
    for (let i = 0; i < 7; i++) {
      const dt = somaD(today(), i),
        d = planOf(dt),
        wd = new Date(dt + 'T12:00Z').getUTCDay();
      if (d.k != 'forca' || docs['treino-' + dt]) continue;
      const h = horaTreino(wd, mins(d.v!, wd, dt), dt);
      const dia = i == 0 ? 'Hoje' : i == 1 ? 'Amanhã' : DIA[wd][0].toUpperCase() + DIA[wd].slice(1);
      return {
        t: h ? `${dia}, às ${h.h}` : dia,
        linhas: [`Cerca de ${mins(d.v!, wd, dt)} minutos de força.`],
        b: [botao('Ver agenda', () => Memoria.ir('agenda'))],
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
    const chave = 'humor-' + today();
    if (docs[chave]?.v == 'cansado')
      return nada('Anotado: hoje é dia de pegar leve', textoHumor('cansado'));
    return {
      t: 'Quer pegar leve hoje?',
      linhas: ['Anotando, o treino fica com 1 série a menos onde der.'],
      b: [
        botao('Anotar cansaço', () => {
          if (!ready()) return;
          const antes = docs[chave] ? { ...docs[chave] } : null;
          save(chave, { type: 'humor', date: today(), v: 'cansado' });
          toast('Anotado.', 'Desfazer', () => save(chave, antes));
        }),
      ],
    };
  }

  const RESPOSTAS: Record<string, (texto: string) => RespostaLupa> = {
    mudou,
    comer,
    falta,
    quando: quandoTreinei,
    peso,
    proximo,
    quinze,
    cansado,
    dormi: () => ({
      t: 'Anote como foi a noite',
      linhas: ['Com noite ruim, o treino do dia fica mais leve.'],
      b: [botao('Abrir o Sono', () => Memoria.ir('dormir'))],
    }),
    sabe: () => ({
      t: 'O que você anotou, só neste aparelho',
      linhas: ['Em "Meus padrões" mostro o que aprendi, e dá para corrigir.'],
      b: [botao('Ver', () => Memoria.ir('inicio', 'padroes'))],
    }),
    ia: () => nada('Não.', 'Sigo regras e uso o que você anotou.', 'Só a foto do prato usa IA.'),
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
    const alergia = window.Alergia?.texto(pf(), e.comida) || [];
    return alergia.length
      ? nada('Atenção: alergia', `Você marcou alergia a: ${alergia.join(', ')}.`)
      : nada(
          'Não digo se pode ou não',
          'Confira os ingredientes e, na dúvida, pergunte ao médico.',
        );
  }

  function responder(id: string, texto: string) {
    return RESPOSTAS[id](Perguntas.limpo(texto));
  }
  window.Respostas = { responder, trava };
})();
