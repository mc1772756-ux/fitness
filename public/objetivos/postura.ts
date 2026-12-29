// Para quem trabalha sentado: força e pausas. Não promete "consertar" a postura.
(() => {
  const fases: [string, string[]][] = [
    [
      'soltar',
      [
        'Queixo para trás, sem abaixar a cabeça: 2 séries de 8.',
        'Juntar as escápulas, ombros longe das orelhas: 2 séries de 10.',
        'Sentado, gire o tronco para cada lado: 8 vezes.',
        'Sentar e levantar da cadeira: 2 séries de 10.',
      ],
    ],
    [
      'fortalecer',
      [
        'Remada com mochila: 3 séries de 10 a 12.',
        'Elevar os braços de lado, com garrafas, até a altura do ombro: 3 séries de 10.',
        'Flexão na parede: 2 séries de 10 a 12.',
        'Ponte: 3 séries de 12. Perdigueiro: 2 séries de 8 por lado.',
      ],
    ],
    [
      'aguentar mais',
      [
        'Remada com mochila mais pesada: 3 séries de 8 a 12.',
        'Elevar os braços de lado, com garrafas: 3 séries de 12 a 15.',
        'Deitado de barriga para baixo, braços em Y: 3 séries de 8.',
        'Prancha: 3 vezes de 20 a 30 segundos. Ponte em uma perna: 2 séries de 8 por lado.',
      ],
    ],
  ];
  const dor = {
    id: 'incomodo',
    rotulo: 'Incômodo no pescoço ou nas costas',
    un: 'de 0 a 10',
    min: 0,
    max: 10,
  };
  const sessoes = fases.flatMap(([nome, itens], f) =>
    Array.from({ length: 12 }, (_, i) => {
      const s: SessaoObjetivo = {
        titulo: `Semana ${f * 4 + Math.floor(i / 3) + 1} de 12: ${nome}`,
        itens,
      };
      if (!(f === 0 && i === 0) && i !== 11) return s;
      const aviso = 'Anote quanto incomodou nesta semana, de 0 (nada) a 10.';
      return { ...s, testes: [dor], itens: [...itens, aviso] };
    }),
  );
  (globalThis.ObjPlanos ??= []).push({
    id: 'postura',
    nome: 'Postura para quem trabalha sentado',
    resumo: 'Força para pescoço, ombros e costas, 3 vezes por semana, em 12 semanas e 3 fases.',
    folga: 2,
    idadeMin: 13,
    cuidaCom: ['ombro', 'coluna'],
    sessoes,
    antes:
      'Algum destes agora: dor que desce pelo braço ou pela perna, formigamento, fraqueza, ' +
      'febre, ou dor que começou depois de queda ou batida?',
    sinais: [
      'Formigamento, fraqueza ou dor que desce pelo braço ou pela perna.',
      'Dor acima de 3 numa escala de 0 a 10.',
    ],
    dicas: [
      'A cada 30 a 60 minutos sentado, levante e ande um pouco.',
      'Não existe uma única postura certa. Mude de posição várias vezes no dia.',
      'Ajustar cadeira e tela ajuda no conforto, mas a prova disso é fraca.',
    ],
    fontes: [
      ['Dor no pescoço em escritório: revisão, 2018', 'https://doi.org/10.1093/ptj/pzx101'],
      ['Postura "certa": o que se sabe, 2019', 'https://doi.org/10.2519/jospt.2019.0610'],
    ],
  });
})();
