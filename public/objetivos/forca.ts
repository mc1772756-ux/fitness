// Primeira barra fixa e fortalecimento para o futebol.
(() => {
  const repetir = (n: number, s: { titulo: string; itens: string[] }) =>
    Array.from({ length: n }, () => s);
  const fase = (n: number, titulo: string, itens: string[]) => repetir(n, { titulo, itens });

  // Barra: 3 sessões por semana, 2 semanas por fase. A 6ª sessão de cada fase tem um teste.
  const pendurar = { id: 'pendurado', rotulo: 'Maior tempo pendurado', un: 's', min: 1, max: 300 };
  const alto = {
    id: 'alto',
    rotulo: 'Maior tempo com o queixo no alto',
    un: 's',
    min: 0,
    max: 180,
  };
  const remada = {
    id: 'remada',
    rotulo: 'Remadas inclinadas seguidas',
    un: 'reps',
    min: 0,
    max: 60,
  };
  const descida = { id: 'descida', rotulo: 'Descida mais lenta', un: 's', min: 0, max: 60 };
  const barras = { id: 'barras', rotulo: 'Barras completas seguidas', un: 'reps', min: 0, max: 60 };
  const comTeste = (sessoes: { titulo: string; itens: string[] }[]) => {
    const testes = [pendurar, pendurar, alto, remada, descida, barras];
    return sessoes.map((s, i: number) => {
      const semana = Math.floor(i / 3) + 1;
      const nome = s.titulo.split(': ')[1];
      const n = Math.floor(i / 6);
      const novo = { ...s, titulo: `Semana ${semana} de 12: ${nome}` };
      if (i % 6 !== 5) return novo;
      const t = testes[n];
      const aviso = `Teste da fase ${n + 1}: ${t.rotulo.toLowerCase()}. Pare antes de doer.`;
      return { ...novo, testes: [t], itens: [...s.itens, aviso] };
    });
  };
  const planos = (globalThis.ObjPlanos ??= []);

  planos.push({
    id: 'barra',
    nome: 'Primeira barra fixa',
    resumo:
      'Puxar, pendurar e descer até subir sozinho, 3 vezes por semana, em 12 semanas e 6 fases.',
    folga: 2,
    idadeMin: 13,
    cuidaCom: ['ombro', 'coluna'],
    sessoes: comTeste([
      ...fase(6, 'Fase 1 de 6: base', [
        'Remada com mochila (ou puxada na máquina): 3 séries de 8 a 12.',
        'Pendure-se na barra, com os pés perto do chão: 3 vezes de 10 a 20 segundos.',
        'Flexão na parede ou de joelhos: 2 séries de 8 a 12.',
      ]),
      ...fase(6, 'Fase 2 de 6: remada inclinada', [
        'Remada inclinada em barra baixa e firme, pés no chão: 3 séries de 6 a 10.',
        'Pendurado, abaixe os ombros sem dobrar os braços: 3 séries de 5.',
        'Pendure-se: 3 vezes de 20 a 30 segundos.',
      ]),
      ...fase(6, 'Fase 3 de 6: segurar no alto', [
        'Suba com um banco e segure com o queixo acima da barra: 4 vezes de 5 a 15 s.',
        'Remada inclinada, com o corpo mais deitado: 3 séries de 6 a 10.',
        'Pendure-se: 2 vezes de 30 segundos.',
      ]),
      ...fase(6, 'Fase 4 de 6: descer devagar', [
        'Suba com um banco e desça contando 3 a 5 segundos: 3 séries de 3 a 5.',
        'Remada inclinada: 3 séries de 8 a 10.',
      ]),
      ...fase(6, 'Fase 5 de 6: barra com ajuda', [
        'Barra com um pé no banco, ajudando o mínimo: 3 séries de 4 a 6.',
        'Descida lenta, de 5 segundos: 2 séries de 3.',
        'Remada inclinada: 2 séries de 10.',
      ]),
      ...fase(6, 'Fase 6 de 6: tentativa', [
        'Descansado, tente 1 barra completa, sem balanço. Até 3 tentativas, com 2 min.',
        'Descida lenta: 3 séries de 3.',
        'Barra com um pé no banco: 2 séries de 5.',
      ]),
    ]),
    sinais: ['Dor no ombro, no cotovelo ou no punho acima de 3 numa escala de 0 a 10.'],
    dicas: [
      'Descanse 2 minutos entre as séries.',
      'Use só barra própria e bem presa. Nada de porta, móvel ou galho.',
      'Mude de fase quando der o máximo das repetições com boa forma. Senão, repita.',
      'Não existe um caminho único comprovado. Este aumenta a dificuldade aos poucos.',
    ],
    fontes: [
      ['ACSM: progressão no treino de força, 2009', 'https://doi.org/10.1249/MSS.0b013e3181915670'],
    ],
  });

  const futebol = (nivel: number, nordico: string, adutor: string, agacho: string, salto: string) =>
    fase(8, `Nível ${nivel} de 3`, [
      'Corrida leve com giros de quadril e mudanças de direção: 8 minutos.',
      'Prancha: 3 vezes de 20 a 30 segundos. Prancha de lado: 3 vezes de cada lado.',
      `Nórdico (ajoelhado, pés presos, desça o tronco devagar): ${nordico}.`,
      `Adução de Copenhague (de lado, perna de cima apoiada): ${adutor}.`,
      `Equilíbrio em um pé: 2 vezes de 30 segundos cada. ${agacho}`,
      `${salto}: 2 vezes de 30 segundos, caindo macio, joelhos na direção dos pés.`,
      'Termine com 2 minutos de corrida com arranques e mudanças de direção.',
    ]);

  planos.push({
    id: 'futebol',
    impacto: true,
    nome: 'Fortalecimento para quem joga futebol',
    resumo: 'Aquecimento e força para proteger coxa, virilha e joelho. 2 vezes por semana.',
    folga: 3,
    idadeMin: 13,
    cuidaCom: ['joelho', 'coluna'],
    sessoes: [
      ...futebol(
        1,
        '1 série de 3 a 5',
        'com o joelho apoiado, 1 série de 3 a 5 por lado',
        'Agachamento na ponta dos pés: 2 vezes de 30 segundos.',
        'Saltos para cima',
      ),
      ...futebol(
        2,
        '1 série de 7 a 10',
        'com o pé apoiado, 1 série de 7 a 10 por lado',
        'Avanço andando: 2 vezes de 30 segundos.',
        'Saltos para os lados',
      ),
      ...futebol(
        3,
        '1 série de 12 a 15',
        'com o pé apoiado, 1 série de 12 a 15 por lado',
        'Agachamento em uma perna: 2 séries de 10 cada.',
        'Saltos para a frente',
      ),
    ],
    sinais: [
      'Estalo, fisgada ou dor forte na coxa, na virilha ou no joelho.',
      'Dor acima de 3 numa escala de 0 a 10: use a versão mais fácil ou pare.',
    ],
    dicas: [
      'Faça antes do treino de bola. Evite o nórdico na véspera do jogo.',
      'Depois dos 3 níveis, continue 1 vez por semana durante a temporada.',
    ],
    fontes: [
      ['11+: ensaio com jovens jogadoras, 2008', 'https://doi.org/10.1136/bmj.a2469'],
      ['Nórdico: revisão de estudos, 2019', 'https://doi.org/10.1136/bjsports-2018-100045'],
      ['Adutores: ensaio com jogadores, 2019', 'https://doi.org/10.1136/bjsports-2017-098937'],
    ],
  });
})();
