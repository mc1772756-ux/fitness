// Primeira corrida de 5 km. Intervalos do plano Couch to 5K do NHS (9 semanas).
(() => {
  const C = m => ['Corra', Math.round(m * 60)];
  const A = m => ['Caminhe', Math.round(m * 60)];
  const vezes = (n, bloco) => Array.from({ length: n }, () => bloco).flat();
  const treino = blocos => [['Aquecimento', 300], ...blocos, ['Volta à calma', 300]];
  const min = s => String(Math.round(s / 6) / 10).replace('.', ',') + ' min';
  const frase = blocos => blocos.map(([q, s]) => `${q.toLowerCase()} ${min(s)}`).join(', ');
  const maiuscula = t => t[0].toUpperCase() + t.slice(1) + '.';
  // Junta os pares repetidos do começo: "7 vezes: corra 1 min, caminhe 1,5 min".
  function texto(blocos) {
    const par = frase(blocos.slice(0, 2));
    let n = 1;
    while (frase(blocos.slice(n * 2, n * 2 + 2)) === par) n++;
    if (n < 3) return maiuscula(frase(blocos));
    return `${n} vezes: ${par}. Depois ${frase(blocos.slice(n * 2))}.`;
  }
  const sessao = (semana, blocos) => ({
    titulo: `Semana ${semana} de 9`,
    blocos: treino(blocos),
    itens: [
      'Caminhe 5 minutos para aquecer.',
      texto(blocos),
      'Caminhe 5 minutos para terminar. Corra devagar, em ritmo de conversa.',
    ],
  });
  const tres = (semana, blocos) => vezes(3, [sessao(semana, blocos)]);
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
  ];
  (globalThis.ObjPlanos ??= []).push({
    id: 'corrida',
    impacto: true,
    nome: 'Primeira corrida de 5 km',
    resumo: 'De caminhar até correr 30 minutos seguidos, 3 vezes por semana, em 9 semanas.',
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
