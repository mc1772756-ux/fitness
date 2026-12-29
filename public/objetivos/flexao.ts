// Primeira flexão no chão: a inclinação diminui aos poucos.
(() => {
  const teste = (id: string, rotulo: string, un: string, max: number) => ({
    id,
    rotulo,
    un,
    min: 0,
    max,
  });
  const fases: [string, string[], NonNullable<SessaoObjetivo['testes']>[number]][] = [
    [
      'parede',
      ['Flexão na parede: 3 séries de 8 a 12.', 'Prancha de joelhos: 3 vezes de 15 segundos.'],
      teste('parede', 'Flexões na parede seguidas', 'reps', 100),
    ],
    [
      'mesa',
      [
        'Flexão com as mãos numa mesa ou pia bem firme: 3 séries de 6 a 10.',
        'Prancha de joelhos: 3 vezes de 20 segundos.',
      ],
      teste('mesa', 'Flexões na mesa seguidas', 'reps', 100),
    ],
    [
      'degrau',
      [
        'Flexão com as mãos num degrau ou banco firme: 3 séries de 6 a 10.',
        'Prancha com os braços esticados: 3 vezes de 15 segundos.',
      ],
      teste('degrau', 'Flexões no degrau seguidas', 'reps', 100),
    ],
    [
      'joelhos',
      [
        'Flexão de joelhos no chão: 3 séries de 6 a 10.',
        'Flexão no degrau: 1 série de 8 a 12.',
        'Prancha com os braços esticados: 3 vezes de 20 segundos.',
      ],
      teste('joelhos', 'Flexões de joelhos seguidas', 'reps', 100),
    ],
    [
      'descer devagar',
      [
        'Na posição de flexão, desça em 3 a 5 segundos e suba de joelhos: 3 séries de 3 a 5.',
        'Flexão de joelhos: 2 séries de 8 a 12.',
      ],
      teste('descida', 'Tempo da descida mais lenta', 's', 60),
    ],
    [
      'no chão',
      [
        'Descansado, tente 1 flexão completa. Até 3 tentativas, com 2 minutos entre elas.',
        'Descida lenta: 3 séries de 3.',
        'Flexão de joelhos: 2 séries de 10.',
      ],
      teste('flexoes', 'Flexões no chão seguidas', 'reps', 200),
    ],
  ];
  const sessoes = fases.flatMap(([nome, itens, t], n) =>
    Array.from({ length: 6 }, (_, i) => {
      const s: SessaoObjetivo = {
        titulo: `Semana ${n * 2 + Math.floor(i / 3) + 1} de 12: ${nome}`,
        itens,
      };
      if (i < 5) return s;
      const aviso = `Teste da fase ${n + 1}: ${t.rotulo.toLowerCase()}. Pare antes de doer.`;
      return { ...s, testes: [t], itens: [...itens, aviso] };
    }),
  );
  (globalThis.ObjPlanos ??= []).push({
    id: 'flexao',
    nome: 'Primeira flexão',
    resumo: 'Da parede até o chão, 3 vezes por semana, em 12 semanas e 6 fases.',
    folga: 2,
    idadeMin: 13,
    cuidaCom: ['ombro', 'coluna'],
    sessoes,
    sinais: ['Dor no ombro, no cotovelo ou no punho acima de 3 numa escala de 0 a 10.'],
    dicas: [
      'Corpo reto, da cabeça aos joelhos ou aos pés.',
      'Descanse 1 a 2 minutos entre as séries.',
      'Apoie as mãos só em móvel pesado, que não escorregue.',
      'Mude de fase quando der o máximo das repetições com boa forma. Senão, repita.',
    ],
    fontes: [
      ['Treino progressivo de flexão, 2018', 'https://doi.org/10.1519/JSC.0000000000002345'],
      ['ACSM: progressão no treino de força, 2009', 'https://doi.org/10.1249/MSS.0b013e3181915670'],
    ],
  });
})();
