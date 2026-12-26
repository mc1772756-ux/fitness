// Primeira corrida de 5 km em 12 semanas. Semanas 1 a 9: plano Couch to 5K do NHS.
// Semanas 10 a 12: aumento leve, escolha do app, para chegar aos 5 km.
(() => {
  const C = (m: number): Trecho => ['Corra', Math.round(m * 60)];
  const A = (m: number): Trecho => ['Caminhe', Math.round(m * 60)];
  const vezes = <T>(n: number, bloco: T[]): T[] => Array.from({ length: n }, () => bloco).flat();
  const treino = (blocos: Trecho[]): Trecho[] => [
    ['Aquecimento', 300],
    ...blocos,
    ['Volta à calma', 300],
  ];
  const min = (s: number) => String(Math.round(s / 6) / 10).replace('.', ',') + ' min';
  const frase = (blocos: Trecho[]) =>
    blocos.map(([q, s]) => `${q.toLowerCase()} ${min(s)}`).join(', ');
  const maiuscula = (t: string) => t[0].toUpperCase() + t.slice(1) + '.';
  // Junta os pares repetidos do começo: "7 vezes: corra 1 min, caminhe 1,5 min".
  function texto(blocos: Trecho[]) {
    const par = frase(blocos.slice(0, 2));
    let n = 1;
    while (frase(blocos.slice(n * 2, n * 2 + 2)) === par) n++;
    if (n < 3) return maiuscula(frase(blocos));
    return `${n} vezes: ${par}. Depois ${frase(blocos.slice(n * 2))}.`;
  }
  const fase = (s: number) => (s <= 4 ? 'alternar' : s <= 8 ? 'correr seguido' : 'chegar aos 5 km');
  const sessao = (semana: number, blocos: Trecho[]): SessaoObjetivo => ({
    titulo: `Semana ${semana} de 12: ${fase(semana)}`,
    blocos: treino(blocos),
    itens: [
      'Caminhe 5 minutos para aquecer.',
      texto(blocos),
      'Caminhe 5 minutos para terminar. Corra devagar, em ritmo de conversa.',
    ],
  });
  const tres = (semana: number, blocos: Trecho[]) => vezes(3, [sessao(semana, blocos)]);
  const sessoes = [
    ...tres(1, [...vezes(7, [C(1), A(1.5)]), C(1)]),
    ...tres(2, [...vezes(5, [C(1.5), A(2)]), C(1.5)]),
    ...tres(3, [C(1.5), A(1.5), C(3), A(3), C(1.5), A(1.5), C(3)]),
    ...tres(4, [C(3), A(1.5), C(5), A(2.5), C(3), A(1.5), C(5)]),
    sessao(5, [C(5), A(3), C(5), A(3), C(5)]),
    sessao(5, [C(8), A(5), C(8)]),
    sessao(5, [C(20)]),
    sessao(6, [C(5), A(3), C(8), A(3), C(5)]),
    sessao(6, [C(10), A(3), C(10)]),
    sessao(6, [C(25)]),
    ...tres(7, [C(25)]),
    ...tres(8, [C(28)]),
    ...tres(9, [C(30)]),
    sessao(10, [C(30)]),
    sessao(10, [C(30)]),
    sessao(10, [C(32)]),
    sessao(11, [C(33)]),
    sessao(11, [C(33)]),
    sessao(11, [C(35)]),
    sessao(12, [C(35)]),
    sessao(12, [C(25)]),
    sessao(12, [C(40)]),
  ];
  // Testes no fim de cada fase. Os índices são os das sessões das semanas 4, 8 e 12.
  const km = { id: 'km', rotulo: 'Distância de hoje', un: 'km', min: 0.3, max: 20 };
  const tempo = { id: 't5k', rotulo: 'Tempo para 5 km', un: 'min', min: 14, max: 90 };
  const testar = (
    i: number,
    testes: { id: string; rotulo: string; un: string; min: number; max: number }[],
    dica: string,
  ) => {
    sessoes[i] = { ...sessoes[i], testes, itens: [...sessoes[i].itens, dica] };
  };
  const leve = 'Dia leve, para chegar descansado ao teste.';
  sessoes[34] = { ...sessoes[34], itens: [...sessoes[34].itens, leve] };
  testar(11, [km], 'Teste da fase 1: anote a distância, se o celular ou relógio marcar.');
  testar(23, [km], 'Teste da fase 2: anote a distância no mesmo percurso.');
  testar(35, [tempo, km], 'Teste final: tente fazer 5 km e anote o tempo. Sem pressa.');
  (globalThis.ObjPlanos ??= []).push({
    id: 'corrida',
    impacto: true,
    nome: 'Primeira corrida de 5 km',
    resumo: 'De caminhar até correr 5 km, 3 vezes por semana, em 12 semanas e 3 fases.',
    folga: 2,
    idadeMin: 13,
    cuidaCom: ['joelho', 'coluna'],
    sessoes,
    sinais: [
      'Dor ou aperto no peito, desmaio, tontura ou falta de ar fora do normal.',
      'Dor em osso ou articulação que faz você mancar.',
    ],
    dicas: [
      'Se uma semana foi difícil, repita antes de seguir.',
      'Use um tênis confortável e leve água nos dias quentes.',
      'Em 30 minutos muita gente faz de 3 a 5 km. Para chegar aos 5 km, aumente aos poucos.',
    ],
    fontes: [
      [
        'NHS: Couch to 5K',
        'https://www.nhs.uk/better-health/get-active/' +
          'get-running-with-couch-to-5k/couch-to-5k-running-plan',
      ],
    ],
  });
})();
