// Quanto o app conhece a pessoa, de 0 a 100: até 70 pelo que ela anota e 30 quando acerta. Puro.
(() => {
  const PARTES: Record<IdParte, [number, string, string, string, string]> = {
    base: [20, 'Seu plano', 'Responda objetivo, dias, horário, lugar e refeições', 'perfil', ''],
    treino: [20, 'Treinos', 'Responda "Como foi?" no fim do treino', 'exercicio', 'seus treinos'],
    hora: [5, 'Horário', 'Marque o treino no dia em que ele acontece', 'exercicio', 'seu horário'],
    comida: [15, 'Refeições', 'Anote uma refeição por dia', 'dieta', 'o que você come'],
    sono: [10, 'Sono', 'Diga como dormiu', 'dormir', 'seu sono'],
    exercicios: [
      10,
      'Gosto no treino',
      'Marque "Gosto" ou "Não quero ver" em 4 exercícios',
      'exercicio',
      '',
    ],
    pratos: [12, 'Gosto na comida', 'Diga o que gosta ou não em 8 comidas', 'perfil', ''],
    respostas: [8, 'Suas respostas', 'Responda 4 recados ou perguntas do app', 'inicio', ''],
  };

  const local = (at: number) => {
    const d = new Date(at);
    const dois = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  };
  /* vale 1 até 56 dias, cai em linha reta e zera em 112; data futura não vale */
  const peso = (n: number) => (n < 0 ? 0 : n <= 56 ? 1 : Math.max(0, 1 - (n - 56) / 56));
  const idade = (de: string, hoje: string) =>
    Math.round((Date.parse(hoje) - Date.parse(de)) / 864e5);

  const emMinutos = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);

  /* Nas últimas 4 semanas com registro, o app acertou? Cada conta vai de 0 a 1, pede um mínimo
     de registros e perde força se o registro mais novo tem mais de 2 semanas. */
  function acertos(e: PedidoConhece) {
    const D = Object.values(e.docs);
    function janela(tipo: string) {
      const l = D.filter(x => x.type == tipo && !x.bebida && x.date && x.date <= e.hoje);
      const novo = Math.min(...l.map(x => idade(x.date!, e.hoje)));
      return {
        l: l.filter(x => idade(x.date!, e.hoje) < novo + 28),
        novo,
        forca: l.length ? Math.max(0, Math.min(1, (56 - novo) / 42)) : 0,
      };
    }
    /* ninguém acerta tudo: 85% já vale a parte inteira */
    const parte = (l: boolean[], minimo: number, forca: number) => {
      if (!l.length) return 0;
      const certo = Math.min(1, l.filter(Boolean).length / l.length / 0.85);
      return certo * Math.min(1, l.length / minimo) * forca;
    };
    const T = janela('treino'),
      C = janela('meal');
    const primeiro = D.filter(x => x.type == 'treino' && x.date)
      .map(x => x.date!)
      .sort()[0];
    const marcados: boolean[] = [];
    for (let i = 1; primeiro && T.l.length && i <= 28; i++) {
      const t = new Date(Date.parse(e.hoje + 'T12:00Z') - (i + (T.novo || 0)) * 864e5);
      const d = t.toISOString().slice(0, 10);
      if (d >= primeiro && e.dias.includes(t.getUTCDay())) marcados.push(!!e.docs['treino-' + d]);
    }
    const pulou = new Set(D.filter(x => x.type == 'pulo').map(x => x.date));
    const sugerido = new Set(e.sugestoes);
    const naHora = T.l
      .filter(x => x.at && local(x.at) == x.date)
      .map(x => {
        const d = new Date(x.at!);
        /* salvo no fim do treino: de 15 min antes até 2 h depois do horário */
        const atraso = d.getHours() * 60 + d.getMinutes() - emMinutos(e.hora);
        return atraso >= -15 && atraso <= 120;
      });
    /* acerto: comeu o sugerido, ou o "de sempre" que o app já sabe (5 vezes iguais) */
    const igual = (x: Registro) =>
      x.name +
      ((x.items || []) as ItemRefeicao[])
        .map(i => i.n)
        .sort()
        .join('|');
    const vezes: Record<string, number> = {};
    for (const x of C.l) vezes[igual(x)] = (vezes[igual(x)] || 0) + 1;
    const comeu = C.l.map(
      x =>
        vezes[igual(x)] >= 5 ||
        ((x.items || []) as ItemRefeicao[]).some(i =>
          sugerido.has(String(i.n).replace(/ \(sem [^)]*\)$/, '')),
        ),
    );
    const medida = T.l
      .filter(x => x.fb)
      .map(x => ['facil', 'bom'].includes(x.fb) && !pulou.has(x.date));
    return {
      hora: parte(naHora, 8, T.forca),
      dias: parte(marcados, 8, T.forca),
      comida: parte(comeu, 28, C.forca),
      medida: parte(medida, 8, T.forca),
    };
  }

  function conta(e: PedidoConhece) {
    const D = Object.values(e.docs);
    const soma = (datas: string[]) =>
      datas.reduce((s, d) => s + (d ? peso(idade(d, e.hoje)) : 0), 0);
    const treinos = D.filter(x => x.type == 'treino' && x.date);
    const comida = [
      ...new Set(D.filter(x => x.type == 'meal' && !x.bebida && x.date).map(x => x.date!)),
    ];
    const noites = D.filter(x => x.type == 'sono' && (x.como || x.h)).map(x => x.date!);
    const fr: Record<IdParte, number> = {
      /* quem treina há 8 vezes com o plano de fábrica confirmou que ele serve */
      base: treinos.length >= 8 ? 1 : e.base / 5,
      treino: soma(treinos.filter(x => x.fb).map(x => x.date!)) / Math.min(16, 5 * (e.nDias || 3)),
      hora: soma(treinos.filter(x => x.at && local(x.at) == x.date).map(x => x.date!)) / 8,
      comida: soma(comida) / 28,
      sono: soma(noites) / 21,
      exercicios: e.exercicios / 4,
      pratos: e.pratos / 8,
      respostas: e.respostas / 4,
    };
    const vale = (Object.keys(PARTES) as IdParte[]).filter(k => !e.fora.includes(k));
    const max = vale.reduce((s, k) => s + PARTES[k][0], 0);
    const a = acertos(e);
    const conferem = (Object.keys(a) as (keyof typeof a)[]).filter(
      k => !e.fora.includes(k == 'comida' ? 'pratos' : 'treino'),
    );
    const teto = conferem.length ? 70 : 100;
    const acerto = conferem.length
      ? (conferem.reduce((s, k) => s + a[k], 0) / conferem.length) * 30
      : 0;
    const partes = vale.map(id => {
      const [pontos, nome, como, aba, sei] = PARTES[id];
      return { id, f: Math.min(1, fr[id]), pts: (pontos / max) * teto, nome, como, aba, sei };
    });
    const anotado = partes.reduce((s, x) => s + x.f * x.pts, 0);
    const total = e.salvo ? Math.floor(anotado + acerto + 1e-9) : 0;
    const falta = partes.filter(x => x.f < 1).sort((a, b) => b.pts * (1 - b.f) - a.pts * (1 - a.f));
    /* o que já foi registrado e está ficando velho */
    const datas: Partial<Record<IdParte, string[]>> = {
      treino: treinos.map(x => x.date!),
      comida,
      sono: noites,
    };
    const velho = partes.filter(x => {
      const l = datas[x.id];
      return !!l?.length && x.f < 1 && l.every(d => idade(d, e.hoje) > 56);
    });
    return { total, partes, falta, velho, acerto };
  }

  const frase = (n: number) =>
    n <= 24
      ? 'Ainda te conheço pouco'
      : n <= 59
        ? 'Estou pegando seu jeito'
        : n <= 89
          ? 'Já conheço sua rotina'
          : 'Conheço sua rotina e gostos';

  window.Conhece = { conta, frase };
})();
