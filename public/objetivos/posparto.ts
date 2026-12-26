// Pós-parto. Só começa com liberação de um profissional de saúde.
(() => {
  const fase = (n: number, semanas: number, titulo: string, itens: string[]) =>
    Array.from({ length: n }, () => ({ titulo, semanas, itens }));
  const assoalho =
    'Assoalho pélvico: contraia como quem segura xixi e gases, e solte tudo. ' +
    '10 rápidas e 10 segurando até 6 segundos, sem prender a respiração.';
  (globalThis.ObjPlanos ??= []).push({
    id: 'posparto',
    nome: 'Pós-parto',
    resumo: 'Voltar a se mexer depois do parto, começando pelo assoalho pélvico.',
    folga: 1,
    idadeMin: 13,
    libera: true,
    parto: true,
    piora: true,
    cuidaCom: [] as any[],
    sessoes: [
      ...fase(6, 0, 'Fase 1 de 4: recomeço', [
        assoalho,
        'Deitada de costas, joelhos dobrados, incline o quadril devagar: 10 vezes.',
        'Caminhada leve: 10 a 20 minutos, se estiver confortável.',
      ]),
      ...fase(6, 6, 'Fase 2 de 4: força leve', [
        assoalho,
        'Sentar e levantar da cadeira: 2 séries de 8 a 10.',
        'Ponte: 2 séries de 8 a 10. Flexão na parede: 2 séries de 8.',
        'Caminhada: 20 a 30 minutos.',
      ]),
      ...fase(8, 8, 'Fase 3 de 4: força', [
        assoalho,
        'Agachamento e ponte: 3 séries de 10. Avanço curto: 2 séries de 8 por perna.',
        'Remada com mochila: 3 séries de 10. Perdigueiro: 2 séries de 8 por lado.',
        'Caminhada rápida: 30 minutos. A meta é somar 120 minutos na semana.',
      ]),
      ...fase(6, 12, 'Fase 4 de 4: preparar o impacto', [
        assoalho,
        'Força da fase 3.',
        'Sem peso, vazamento ou dor: trote no lugar por 1 minuto e 10 saltos para a frente.',
        'Depois: 10 saltos em cada perna e 10 subidas na ponta de um pé, por perna.',
        'Tudo tranquilo? Então pode começar o plano de 5 km, se o profissional concordar.',
      ]),
    ],
    antes:
      'Tem agora algum destes: dor forte na barriga, sangramento fora do esperado, ' +
      'pressão alta sem controle, dor ou inchaço na panturrilha, falta de ar parada, ' +
      'dor no peito, fratura ou lesão importante, ou problema no coração ou nos rins?',
    sinais: [
      'Sangramento forte, com coágulos, ou que aumenta com o exercício.',
      'Dor, inchaço ou vermelhidão em uma panturrilha.',
      'Dor no peito ou falta de ar.',
      'Febre, dor de cabeça forte, visão alterada, tontura ou desmaio.',
      'Peso na vagina, escape de xixi ou fezes, ou dor acima de 3 numa escala de 0 a 10.',
      'Corte da cesárea ou pontos doendo mais, abrindo ou vermelhos.',
    ],
    dicas: [
      'Fases 2 em diante só com pontos ou cortes cicatrizados.',
      'Cesárea ou parto com complicação costumam pedir mais tempo.',
      'Uma fisioterapeuta pélvica pode conferir se a contração está certa.',
    ],
    fontes: [
      [
        'Diretriz canadense do pós-parto, 2025',
        'https://csepguidelines.ca/wp-content/uploads/2025/03/2025-Canadian-Guideline-for-' +
          'Physical-Activity-Sedentary-Behaviour-and-Sleep-throughout-the-First-Year-' +
          'Postpartum_EN.pdf',
      ],
      [
        'NHS: exercício depois do parto',
        'https://www.nhs.uk/conditions/baby/' +
          'support-and-services/keeping-fit-and-healthy-with-a-baby/',
      ],
      [
        'NHS: sinais de alerta depois do parto',
        'https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/your-body/',
      ],
      [
        'NHS Manchester: volta ao exercício',
        'https://mft.nhs.uk/app/uploads/sites/4/2022/08/' +
          'Returning-to-exercise-postnatal-period.pdf',
      ],
    ],
  });
})();
