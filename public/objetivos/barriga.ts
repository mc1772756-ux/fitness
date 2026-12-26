// Reduzir barriga em 12 semanas: força no corpo todo e caminhada. Não promete perda localizada.
(() => {
  const forca = [
    [
      'Sentar e levantar da cadeira: 2 séries de 10.',
      'Flexão na parede: 2 séries de 10. Remada com mochila: 2 séries de 10.',
      'Ponte: 2 séries de 10.',
      'Prancha de joelhos: 2 vezes de 15 segundos. Perdigueiro: 2 séries de 6 por lado.',
    ],
    [
      'Agachamento: 3 séries de 10 a 12.',
      'Flexão de joelhos: 3 séries de 8 a 10. Remada com mochila: 3 séries de 10 a 12.',
      'Ponte: 3 séries de 12.',
      'Prancha: 3 vezes de 20 segundos. Inseto morto: 3 séries de 8 por lado.',
    ],
    [
      'Avanço (afundo): 3 séries de 8 por perna.',
      'Flexão: 3 séries de 8 a 12, na versão que conseguir. Remada: 3 séries de 12.',
      'Ponte em uma perna: 3 séries de 8 por lado.',
      'Prancha: 3 vezes de 30 a 45 segundos. Prancha de lado: 2 vezes de cada lado.',
    ],
  ];
  const nomes = ['aprender os movimentos', 'mais volume', 'mais intensidade'];
  const passeio = [20, 22, 25, 25, 30, 30, 35, 35, 40, 40, 45, 45];
  const cintura = { id: 'cintura', rotulo: 'Cintura', un: 'cm', min: 40, max: 200 };
  const prancha = { id: 'prancha', rotulo: 'Maior tempo de prancha', un: 's', min: 0, max: 600 };
  const medir = 'cintura com fita, na altura do umbigo, soltando o ar, e o tempo de prancha.';
  const sessoes = Array.from({ length: 36 }, (_, i) => {
    const semana = Math.floor(i / 3) + 1,
      f = Math.floor(i / 12);
    const rapido = f === 2 ? ' Alterne 1 minuto rápido e 2 normais.' : '';
    const s = {
      titulo: `Semana ${semana} de 12: ${nomes[f]}`,
      itens: [...forca[f], `Caminhada: ${passeio[semana - 1]} minutos, em ritmo firme.${rapido}`],
    };
    if (i !== 0 && i % 12 !== 11) return s;
    const quando = i === 0 ? 'Ponto de partida' : `Teste da fase ${f + 1}`;
    return { ...s, testes: [cintura, prancha], itens: [...s.itens, `${quando}: meça ${medir}`] };
  });
  (globalThis.ObjPlanos ??= []).push({
    id: 'barriga',
    nome: 'Reduzir a barriga',
    resumo:
      'Força e caminhada para perder gordura no corpo todo, 3 vezes por semana, ' +
      'em 12 semanas e 3 fases. Não existe queimar gordura só da barriga.',
    folga: 2,
    idadeMin: 18,
    perdaDePeso: true,
    impacto: true,
    cuidaCom: ['joelho', 'coluna', 'ombro'],
    sessoes,
    sinais: [
      'Dor ou aperto no peito, desmaio, tontura ou falta de ar fora do normal.',
      'Dor em músculo ou articulação acima de 3 numa escala de 0 a 10.',
    ],
    dicas: [
      'Abdominal fortalece, mas não tira sozinho a gordura da barriga.',
      'A alimentação pesa muito: use a aba Dieta.',
      'Some caminhadas nos outros dias, chegando a 150 a 300 minutos por semana.',
      'A cintura muda devagar e varia de um dia para o outro. Compare de mês em mês.',
    ],
    fontes: [
      ['Só abdominal não reduz a gordura, 2011', 'https://doi.org/10.1519/JSC.0b013e3181fb4a46'],
      ['Exercício aeróbico e cintura, 2024', 'https://doi.org/10.1001/jamanetworkopen.2024.52185'],
      ['OMS: atividade física, 2020', 'https://doi.org/10.1136/bjsports-2020-102955'],
    ],
  });
})();
