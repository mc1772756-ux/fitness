// Quanto o app conhece a pessoa, de 0 a 100. Só conta o que ela já registrou. Puro.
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
      base: e.base / 5,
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
    const partes = vale.map(id => {
      const [pontos, nome, como, aba, sei] = PARTES[id];
      return { id, f: Math.min(1, fr[id]), pts: (pontos / max) * 100, nome, como, aba, sei };
    });
    const total = e.salvo ? Math.floor(partes.reduce((s, x) => s + x.f * x.pts, 0) + 1e-9) : 0;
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
    return { total, partes, falta, velho };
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
