// Correr 10 km em 12 semanas, para quem já corre 30 minutos seguidos.
// A divisão das semanas é escolha do app: aumento aos poucos e semanas mais leves.
(() => {
  // Por semana: minutos leves, número de tiros, minutos de cada tiro e minutos do longo.
  const semanas = [
    [30, 4, 2, 35],
    [30, 5, 2, 40],
    [35, 6, 2, 45],
    [30, 4, 2, 35],
    [35, 5, 3, 50],
    [35, 6, 3, 55],
    [40, 5, 4, 60],
    [30, 4, 3, 45],
    [40, 4, 6, 65],
    [40, 3, 10, 70],
    [40, 4, 5, 60],
    [30, 4, 2, 75],
  ];
  const treino = (blocos: Trecho[]): Trecho[] => [
    ['Aquecimento', 300],
    ...blocos,
    ['Volta à calma', 300],
  ];
  const nome = (s: number) => (s <= 4 ? 'ganhar base' : s <= 8 ? 'aumentar' : 'chegar aos 10 km');
  const sessao = (semana: number, blocos: Trecho[], texto: string): SessaoObjetivo => ({
    titulo: `Semana ${semana} de 12: ${nome(semana)}`,
    blocos: treino(blocos),
    itens: ['Caminhe 5 minutos para aquecer.', texto, 'Caminhe 5 minutos para terminar.'],
  });
  const sessoes = semanas.flatMap(([leve, n, tiro, longo], i) => {
    const tiros = Array.from({ length: n }, (): Trecho[] => [
      ['Acelere', tiro * 60],
      ['Trote leve', 120],
    ]).flat();
    return [
      sessao(i + 1, [['Corra', leve * 60]], `Corrida leve: ${leve} min, em ritmo de conversa.`),
      sessao(
        i + 1,
        [['Corra', 600], ...tiros],
        `10 min leves. Depois ${n} vezes: ${tiro} min mais rápido e 2 min de trote.`,
      ),
      sessao(i + 1, [['Corra', longo * 60]], `Corrida longa: ${longo} min, sem pressa.`),
    ];
  });
  const km = { id: 'km', rotulo: 'Distância de hoje', un: 'km', min: 0.5, max: 30 };
  const tempo = { id: 't10k', rotulo: 'Tempo para 10 km', un: 'min', min: 28, max: 150 };
  const testar = (i: number, testes: NonNullable<SessaoObjetivo['testes']>, dica: string) => {
    sessoes[i] = { ...sessoes[i], testes, itens: [...sessoes[i].itens, dica] };
  };
  testar(11, [km], 'Teste da fase 1: anote a distância, se o celular ou relógio marcar.');
  testar(23, [km], 'Teste da fase 2: anote a distância no mesmo percurso.');
  testar(35, [tempo, km], 'Teste final: tente fazer 10 km e anote o tempo. Sem pressa.');
  (globalThis.ObjPlanos ??= []).push({
    id: 'dez',
    impacto: true,
    nome: 'Correr 10 km',
    resumo: 'Para quem já corre 30 minutos seguidos. 3 vezes por semana, em 12 semanas.',
    folga: 2,
    idadeMin: 16,
    cuidaCom: ['joelho', 'coluna'],
    sessoes,
    sinais: [
      'Dor ou aperto no peito, desmaio, tontura ou falta de ar fora do normal.',
      'Dor em osso ou articulação que faz você mancar.',
    ],
    dicas: [
      'Se ainda não corre 30 minutos seguidos, faça antes o plano de 5 km.',
      'Se uma semana foi difícil, repita antes de seguir.',
      'Leve água nos treinos longos e evite o sol forte.',
    ],
    fontes: [
      ['Aumento da distância e lesões, 2014', 'https://doi.org/10.2519/jospt.2014.5164'],
      ['OMS: atividade física, 2020', 'https://doi.org/10.1136/bjsports-2020-102955'],
    ],
  });
})();
