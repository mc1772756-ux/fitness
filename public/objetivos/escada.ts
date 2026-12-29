// Fôlego para subir escada: subidas curtas, cada vez mais longas e fortes.
(() => {
  // Por semana: número de subidas e segundos de cada uma.
  const semanas = [
    [3, 20],
    [4, 20],
    [5, 20],
    [6, 20],
    [4, 30],
    [5, 30],
    [6, 30],
    [3, 20],
    [3, 30],
    [3, 40],
    [3, 50],
    [3, 60],
  ];
  const nomes = ['acostumar', 'subir mais tempo', 'subir mais forte'];
  const ritmos = ['sem pressa, ainda conseguindo falar', 'em ritmo firme', 'o mais firme que der'];
  const andar = { id: 't3', rotulo: 'Tempo para subir 3 andares', un: 's', min: 10, max: 600 };
  const ar = {
    id: 'ar',
    rotulo: 'Falta de ar depois de 3 andares',
    un: 'de 0 a 10',
    min: 0,
    max: 10,
  };
  const sessoes = semanas.flatMap(([n, seg], s) => {
    const f = Math.floor(s / 4);
    const descanso = f === 2 ? 120 : 90;
    const subidas = Array.from({ length: n }, (): Trecho[] => [
      ['Suba', seg],
      ['Desça devagar e descanse', descanso],
    ]).flat();
    const base: SessaoObjetivo = {
      titulo: `Semana ${s + 1} de 12: ${nomes[f]}`,
      blocos: [['Aquecimento', 300], ...subidas, ['Volta à calma', 180]],
      itens: [
        'Caminhe 5 minutos para aquecer.',
        `${n} vezes: suba a escada por ${seg} segundos, ${ritmos[f]}.`,
        'Desça devagar, segurando o corrimão, e recupere o fôlego.',
        'Caminhe 3 minutos para terminar.',
      ],
    };
    return [0, 1, 2].map(i => {
      const i12 = (s % 4) * 3 + i;
      if (!(s === 0 && i === 0) && i12 !== 11) return base;
      const aviso = 'Antes de aquecer, suba 3 andares em passo normal e anote.';
      return { ...base, testes: [andar, ar], itens: [...base.itens, aviso] };
    });
  });
  (globalThis.ObjPlanos ??= []).push({
    id: 'escada',
    impacto: true,
    nome: 'Fôlego para subir escada',
    resumo: 'Subidas curtas, 3 vezes por semana, em 12 semanas. Precisa de escada com corrimão.',
    folga: 2,
    idadeMin: 16,
    cuidaCom: ['joelho', 'coluna'],
    sessoes,
    sinais: [
      'Dor ou aperto no peito, desmaio, tontura ou falta de ar fora do normal.',
      'Dor no joelho ou no quadril acima de 3 numa escala de 0 a 10.',
    ],
    dicas: [
      'Se faltar fôlego antes do tempo, pare, descanse e siga na próxima subida.',
      'Use escada iluminada, seca e com corrimão. Suba sem carregar peso.',
      'Se uma semana foi difícil, repita antes de seguir.',
    ],
    fontes: [
      ['Subir escada e fôlego, 2017', 'https://doi.org/10.1249/MSS.0000000000001188'],
      ['OMS: atividade física, 2020', 'https://doi.org/10.1136/bjsports-2020-102955'],
    ],
  });
})();
