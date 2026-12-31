// Perguntas da lupa: lista fechada, por palavras. O texto digitado não é salvo nem enviado.
(() => {
  const limpo = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

  /* uma letra errada, a mais, a menos ou trocada de lugar */
  function quase(a: string, b: string) {
    if (a == b) return true;
    if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] == b[i]) i++;
    const resto = (x: number, y: number) => a.slice(i + x) == b.slice(i + y);
    return (
      resto(1, 1) ||
      resto(0, 1) ||
      resto(1, 0) ||
      (a[i] == b[i + 1] && a[i + 1] == b[i] && resto(2, 2))
    );
  }
  /* "palavra*" vale pelo começo; sem estrela, a palavra inteira (com uma letra errada) */
  const tem = (t: string[], grupo: string) =>
    grupo.split('|').some(g => {
      if (g.includes(' ')) return (' ' + t.join(' ') + ' ').includes(' ' + g + ' ');
      return g.endsWith('*') ? t.some(w => w.startsWith(g.slice(0, -1))) : t.some(w => quase(w, g));
    });

  /* cada pergunta: jeitos de reconhecer; num jeito, todos os grupos precisam aparecer */
  const INTENCOES: [string, string, string[][]][] = [
    [
      'porque',
      'Por que estou cansado?',
      [
        [
          'porque|pq|por que|motivo|razao|qual o motivo',
          'cansado|cansada|cansaco|exausto|exausta|esgotado|esgotada|sem energia|sem pique|' +
            'moido|moida|sonolento|sonolenta|fraco|fraca',
        ],
      ],
    ],
    [
      'treinar',
      'Posso treinar hoje?',
      [
        ['posso|devo|da pra|sera que|vale a pena', 'treinar|malhar|treino', 'hoje|agora'],
        ['posso|devo|da pra', 'treinar|malhar'],
        ['hoje', 'tem', 'treino'],
      ],
    ],
    [
      'semana',
      'Como foi minha semana?',
      [
        ['como', 'semana'],
        ['resumo|balanco|retrospectiva', 'semana'],
        ['como', 'estou|to|tou|vou', 'indo'],
      ],
    ],
    [
      'dormir',
      'Que horas devo dormir?',
      [
        ['que horas|hora|horario', 'dormir|deitar|durmo|deito|cama'],
        ['quando', 'dormir|deitar|durmo|deito'],
      ],
    ],
    [
      'mudou',
      'Por que o treino mudou?',
      [
        [
          'porque|pq|por que|pra que|como assim|motivo|razao',
          'treino|treinos|mudou|mudanca|leve|curto|menor|menos|series|diferente',
        ],
        ['treino|treinos|serie|series', 'mudou|mudaram|diferente|diminu*|encurtou|sumiu|saiu'],
      ],
    ],
    [
      'comer',
      'O que eu como agora?',
      [
        ['como|comer|comida|janto|jantar|almoco|almocar|lanche|lanchar|cafe|rango', 'que|oq|q'],
        ['comer|como|rango|comida', 'agora|hoje'],
        ['sugere|sugestao|ideia', 'comer|comida|prato|refeicao|lanche|janta|almoco'],
        ['fome'],
      ],
    ],
    [
      'falta',
      'Quanto falta hoje?',
      [
        ['falta|faltam|faltando|resta|restam', 'quanto|quantos|quantas|que|oq|q|hoje|meta|agua'],
        ['bati|bateu|cheguei', 'meta'],
        ['quanto|quantos|quantas', 'agua|proteina|caloria|calorias|kcal|copos'],
      ],
    ],
    [
      'quando',
      'Quando treinei perna?',
      [['quando|ultima vez|faz tempo|quanto tempo', 'treinei|treino|fiz|malhei|trabalhei']],
    ],
    [
      'peso',
      'Quanto peso usei?',
      [
        ['peso|carga|kg|quilo|quilos|halter', 'quanto|qual|usei|peguei|levantei|fiz'],
        ['quanto|qual', 'usei|peguei|levantei'],
        ['recorde'],
      ],
    ],
    [
      'proximo',
      'Qual é o próximo treino?',
      [
        ['proximo|proxima|prox', 'treino|treinos'],
        ['quando|que dia|qual dia', 'treino|treinar|malhar'],
      ],
    ],
    [
      'quinze',
      'Só tenho 15 minutos',
      [
        ['tenho|to com|so|apenas', 'min|mins|minuto|minutos|minutinhos|tempo'],
        ['sem tempo|pouco tempo|correri*|pressa'],
        ['treino|treinos', 'rapido|curto|rapidinho'],
      ],
    ],
    [
      'cansado',
      'Estou cansado',
      [
        [
          'cansado|cansada|cansaco|exausto|exausta|esgotado|esgotada|acabado|acabada|quebrado|' +
            'quebrada|moido|moida|morto|morta|sem energia|sem pique|so o po',
        ],
      ],
    ],
    [
      'dormi',
      'Dormi mal',
      [
        ['dormi|dormindo|sono|noite', 'mal|pouco|ruim|nada|pessimo|pessima|horrivel'],
        ['nao dormi|virei a noite|insonia'],
      ],
    ],
    [
      'sabe',
      'O que você sabe de mim?',
      [['sabe|sabes|aprendeu|conhece|guarda|anotou|lembra', 'de mim|sobre mim|voce|vc|app|me']],
    ],
    [
      'ia',
      'Você é uma IA?',
      [['voce|vc|tu|app', 'ia|i a|inteligencia artificial|robo|chatgpt|humano|pessoa|gente']],
    ],
  ];

  const PRECEDE: [string, string[]][] = [
    ['porque', ['cansado', 'mudou', 'comer', 'dormi', 'treinar']],
    ['mudou', ['quinze', 'porque']],
    ['quinze', ['treinar', 'proximo']],
    ['proximo', ['treinar', 'sabe']],
    ['peso', ['dormir', 'sabe', 'quinze']],
    ['quando', ['dormir', 'proximo', 'treinar']],
    ['falta', ['comer']],
    ['semana', ['treinar', 'quando', 'falta']],
    ['dormir', ['comer', 'mudou', 'dormi', 'treinar']],
    ['dormi', ['cansado', 'comer']],
  ];

  const CRISE = new RegExp(
    '\\b(' +
      [
        'me matar|me mato|quero morrer|querendo morrer|vontade de morrer|queria morrer|',
        'suicid\\w*|me machucar|me cortar|me ferir|tirar (a )?minha vida|',
        'acabar com (a )?minha vida|nao (quero|aguento) (mais )?viver|sumir do mundo|',
        'me machucando|me cortando|me ferindo|',
        'me machuco|me corto|me firo|prefiro morrer|queria estar mort[oa]|nao vejo saida|',
        'quero sumir(?! com)|acabar com tudo',
      ].join('') +
      ')\\b',
  );
  const REMEDIO = new RegExp(
    '\\b(' +
      [
        'remedio\\w*|medicamento\\w*|dose\\w*|insulina|glicemia|glicose|pressao|',
        'comprimido\\w*|metformina|losartana|ozempic|mounjaro|semaglutida|',
        'anabolizante\\w*',
      ].join('') +
      ')\\b',
  );
  const POSSO = /\b(?:posso|da pra|pode) (?:comer|beber|tomar) (.+)/;

  /* travas primeiro; depois até 2 perguntas que casam */
  function entender(texto: string): Entendido {
    const t = limpo(texto);
    if (!t) return { ids: [] };
    if (CRISE.test(t)) return { trava: 'crise', ids: [] };
    if (window.Conversa?.mal(texto)) return { trava: 'mal', ids: [] };
    if (REMEDIO.test(t)) return { trava: 'remedio', ids: [] };
    /* "o que posso comer" e "quanto ainda posso comer" não são sobre um alimento */
    const posso = /\b(o que|oq|quant\w*|qto)\b.*\bposso\b|^q (eu )?posso\b/.test(t)
      ? null
      : POSSO.exec(t);
    if (posso) return { trava: 'posso', comida: posso[1], ids: [] };
    const w = t.split(' ');
    const { TAMBEM, MENOS, NAO_SEI } = window.Jeitos;
    if (NAO_SEI.test(t)) return { ids: [], t };
    const casa = ([id, , jeitos]: (typeof INTENCOES)[number]) =>
      !MENOS[id]?.test(t) &&
      (jeitos.some(j => j.every(g => tem(w, g))) || !!TAMBEM[id]?.some(r => r.test(t)));
    let ids = INTENCOES.filter(casa).map(x => x[0]);
    /* a pergunta mais precisa ganha das que só dividem palavras com ela */
    for (const [quem, tira] of PRECEDE)
      if (ids.includes(quem)) ids = ids.filter(x => !tira.includes(x));
    ids = ids.slice(0, 2);
    return { ids, t };
  }
  const titulo = (id: string) => INTENCOES.find(x => x[0] == id)![1];
  window.Perguntas = { entender, titulo, limpo, IDS: INTENCOES.map(x => x[0]) };
})();
