// Volta depois de lesão. Só começa com liberação de um profissional de saúde.
(() => {
  const regioes: Record<string, [string, string[]]> = {
    joelho: [
      'Joelho',
      [
        'Deitado, contraia a coxa com a perna esticada: 10 vezes de 5 segundos.',
        'Sentar e levantar de cadeira alta.',
        'Agachamento até onde for confortável, e ponte.',
        'Avanço, subida em degrau e, por último, saltos baixos.',
      ],
    ],
    tornozelo: [
      'Tornozelo ou pé',
      [
        'Desenhe círculos e letras com o pé, sem peso.',
        'Subir na ponta dos pés, com os dois, apoiado.',
        'Ponta de um pé só, e equilíbrio em um pé.',
        'Saltitos no lugar, depois para a frente e para os lados.',
      ],
    ],
    coluna: [
      'Coluna',
      [
        'Respiração e inclinação do quadril deitado: 10 vezes.',
        'Ponte e perdigueiro.',
        'Prancha, agachamento e levantar peso leve do chão dobrando o quadril.',
        'Levantar mais peso e voltar aos movimentos do seu esporte.',
      ],
    ],
    ombro: [
      'Ombro ou braço',
      [
        'Balance o braço solto em círculos pequenos, e deslize a mão na parede.',
        'Empurrar e puxar a parede parado, sem dor.',
        'Remada leve e flexão na parede.',
        'Flexão inclinada, desenvolvimento leve e arremessos leves.',
      ],
    ],
    musculo: [
      'Músculo (coxa ou panturrilha)',
      [
        'Contraia o músculo parado, leve: 10 vezes de 5 segundos.',
        'Ponte e subir na ponta dos pés.',
        'Força com descida lenta: ponte em uma perna ou ponta de um pé.',
        'Trote, depois corrida com arranques progressivos.',
      ],
    ],
  };
  const nomes = ['movimento', 'força leve', 'força', 'volta ao esporte'];
  const series = ['1 a 2 séries', '2 séries de 10', '3 séries de 8 a 12', '3 séries'];
  const sessoes = (regiao: string) =>
    nomes.flatMap((nome, i) =>
      Array.from({ length: 6 }, () => ({
        titulo: `Fase ${i + 1} de 4: ${nome}`,
        itens: [
          regioes[regiao][1][i],
          `Faça ${series[i]}, devagar, sem passar de 3 de dor numa escala de 0 a 10.`,
          'Caminhada ou bicicleta leve: 10 a 20 minutos, se não doer.',
        ],
      })),
    );
  (globalThis.ObjPlanos ??= []).push({
    id: 'lesao',
    nome: 'Volta depois de lesão',
    resumo: 'Retomar a carga aos poucos, guiado pela dor. Não diagnostica nem trata.',
    folga: 2,
    idadeMin: 13,
    libera: true,
    piora: true,
    cuidaCom: [],
    regioes: Object.entries(regioes).map(([id, [nome]]) => [id, nome]),
    sessoesDe: (regiao?: string) => sessoes(regioes[regiao!] ? regiao! : 'joelho'),
    sessoes: sessoes('joelho'),
    antes:
      'Algum destes agora: não consegue apoiar o peso, parte deformada, dormência, ' +
      'pele fria ou arroxeada, febre, inchaço e dor que só aumentam, fraqueza nas pernas, ' +
      'dormência na virilha, ou perda do controle da urina ou das fezes?',
    sinais: [
      'Estalo, deformação, dormência ou pele fria ou arroxeada.',
      'Não conseguir apoiar o peso ou dar mais que alguns passos.',
      'Inchaço ou dor que aumentam, ou febre.',
      'Na coluna: fraqueza nas pernas, dormência na virilha ou perda do controle da urina ou ' +
        'das fezes. Procure atendimento no mesmo dia.',
    ],
    dicas: [
      'Se o profissional passou outros exercícios, siga os dele.',
      'Dor até 3 que passa até o dia seguinte é aceitável.',
      'Corrida e esporte só na fase 4, sem dor e sem inchaço.',
    ],
    fontes: [
      [
        'Lesões de partes moles: PEACE e LOVE, 2020',
        'https://doi.org/10.1136/bjsports-2019-101253',
      ],
      ['NHS: entorses e distensões', 'https://www.nhs.uk/conditions/sprains-and-strains/'],
      [
        'NHS Manchester: limite de dor 3 de 10',
        'https://mft.nhs.uk/app/uploads/sites/4/2022/08/' +
          'Returning-to-exercise-postnatal-period.pdf',
      ],
    ],
  });
})();
