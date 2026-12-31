/* Uma música de rock anos 80 para cada exercício (arranjos em banda/anos80.ts).
   Riffs, acordes e solos próprios: nada copiado de música existente.
   Linha: [exercício, nome, frase] */
(() => {
  /* riffs de 2 compassos por arranjo: [tempo, semitons sobre o tom, duração, 1 se abafada] */
  const RIFFS: Nota[][][] = [
    /* arena */
    [
      [
        [0, 0, 1.4],
        [1.5, 0, 0.4, 1],
        [2, -2, 0.9],
        [3, 3, 0.9],
      ],
      [
        [0, 5, 1.4],
        [1.5, 3, 0.4],
        [2.5, -2, 0.4],
        [3, 0, 0.9],
      ],
    ],
    [
      [
        [0.5, 7, 0.4],
        [1, 5, 0.9],
        [2, 0, 0.4, 1],
        [2.5, 0, 0.4, 1],
        [3, 8, 0.9],
      ],
      [
        [0, 7, 1.4],
        [1.5, 5, 0.4],
        [2, 3, 1.9],
      ],
    ],
    [
      [
        [0, 0, 0.4],
        [0.5, 0, 0.2, 1],
        [1, 0, 0.2, 1],
        [1.5, 8, 0.9],
        [3, 10, 0.9],
      ],
      [
        [0, 0, 0.4],
        [0.5, 0, 0.2, 1],
        [1, 0, 0.2, 1],
        [1.5, 7, 0.9],
        [3, 5, 0.9],
      ],
    ],
    /* galope */
    [
      [
        [0, 0, 0.4],
        [1, 0, 0.4],
        [2, 8, 0.4],
        [3, 10, 0.4],
      ],
      [
        [0, 0, 0.4],
        [1, 7, 0.4],
        [2, 5, 0.4],
        [3, -2, 0.4],
      ],
    ],
    [
      [
        [0, 0, 0.4],
        [1, 5, 0.4],
        [2, 7, 0.4],
        [3, 5, 0.4],
      ],
      [
        [0, 8, 0.4],
        [1, 7, 0.4],
        [2, 3, 0.4],
        [3, 2, 0.4],
      ],
    ],
    [
      [
        [0, -4, 0.4],
        [1, -2, 0.4],
        [2, 0, 0.4],
        [3, 0, 0.4],
      ],
      [
        [0, 3, 0.4],
        [1, 2, 0.4],
        [2, 0, 0.4],
        [3, -5, 0.4],
      ],
    ],
    /* festa */
    [
      [
        [0, 0, 0.5],
        [0.75, 0, 0.3],
        [1.5, 10, 0.4],
        [2, 0, 0.5],
        [2.75, 5, 0.7],
      ],
      [
        [0, 0, 0.5],
        [0.75, 0, 0.3],
        [1.5, 7, 0.4],
        [2.5, 5, 0.4],
        [3.5, -2, 0.4],
      ],
    ],
    [
      [
        [0, 7, 0.3],
        [0.5, 7, 0.3],
        [1.25, 10, 0.6],
        [2.5, 0, 0.4],
        [3.25, 2, 0.6],
      ],
      [
        [0, 7, 0.3],
        [0.5, 7, 0.3],
        [1.25, 5, 0.6],
        [2.5, 2, 0.4],
        [3.25, 0, 0.6],
      ],
    ],
    [
      [
        [0, -5, 0.7],
        [1, 0, 0.3],
        [1.75, 0, 0.3],
        [2.5, 2, 0.4],
        [3, 4, 0.9],
      ],
      [
        [0, 5, 0.7],
        [1, 4, 0.3],
        [1.75, 2, 0.3],
        [2.5, 0, 1.4],
      ],
    ],
    /* noite */
    [[[0, 0, 3.8]], [[0, -4, 3.8]]],
    [
      [[0, -2, 3.8]],
      [
        [0, 3, 1.9],
        [2, 2, 1.9],
      ],
    ],
    [
      [
        [0, 0, 1.9],
        [2, 5, 1.9],
      ],
      [
        [0, 8, 1.9],
        [2, 7, 1.9],
      ],
    ],
  ];
  /* acordes dos 4 compassos do refrão, em semitons sobre o tom */
  const REFRAOS = [
    [8, 10, 0, 0],
    [0, -4, -2, 0],
    [5, 8, 10, 7],
    [0, 10, 8, 7],
    [-4, -2, 0, 3],
    [8, 3, 10, 0],
  ];
  type Frase = Musica['solo'][number];
  const FRASES: Frase[] = [
    [
      [0, 12, 1.5],
      [1.5, 10, 0.5],
      [2, 7, 1],
      [3, 10, 1],
    ],
    [
      [0, 7, 0.75],
      [0.75, 10, 0.75],
      [1.5, 15, 2.4],
    ],
    [
      [0.5, 15, 0.5],
      [1, 12, 0.5],
      [1.5, 15, 0.5],
      [2, 17, 1.9],
    ],
    [
      [0, 17, 1],
      [1, 15, 0.5],
      [1.5, 12, 0.5],
      [2, 10, 2],
    ],
    [
      [0, 3, 0.5],
      [0.5, 5, 0.5],
      [1, 7, 0.5],
      [1.5, 10, 0.5],
      [2, 12, 1.9],
    ],
    [
      [0, 12, 0.75],
      [1, 12, 0.25],
      [1.5, 15, 0.75],
      [2.5, 10, 0.5],
      [3, 7, 1],
    ],
    [
      [0, 10, 2],
      [2, 12, 0.5],
      [2.5, 15, 0.5],
      [3, 12, 1],
    ],
  ];
  const M: [string, string, string][] = [
    ['agachamento', 'Trovão de Base', 'Firme como um refrão de estádio.'],
    ['cadeira', 'Levanta a Arena', 'Levantar também é vitória.'],
    ['parede', 'Amplificador', 'Segure: o som segura junto.'],
    ['joelhos', 'Estrada Elétrica', 'Um passo alto de cada vez.'],
    ['flexao', 'Ferro e Brasa', 'O chão empurra de volta.'],
    ['remada', 'Motor de Popa', 'Puxe no tempo da bateria.'],
    ['ponte', 'Viaduto', 'Quadril no alto, sem pressa.'],
    ['ponte1', 'Ponte de Um Só', 'Uma perna leva, o corpo todo ajuda.'],
    ['terra', 'Alta Tensão do Sertão', 'Força que sobe do chão.'],
    ['afundo', 'Queda Livre', 'Desça firme, volte maior.'],
    ['desenvolvimento', 'Céu de Vinil', 'Mais alto que ontem.'],
    ['prancha', 'Nota Sustentada', 'Aguente até o fim da nota.'],
    ['pranchaj', 'Cabo Esticado', 'Parado por fora, forte por dentro.'],
    ['goblet', 'Troféu de Lata', 'Abrace o peso e vá.'],
    ['inseto', 'Besouro de Couro', 'Braço e perna no contratempo.'],
    ['panturrilha', 'Salto Alto Volume', 'Suba na ponta do pé.'],
    ['perdigueiro', 'Mira Calma', 'Equilíbrio também é força.'],
    ['marcha', 'Jaqueta Nova', 'Entre na avenida marchando.'],
    ['caminhada', 'Rodovia das Sete', 'A estrada é sua.'],
    ['legpress', 'Pistão Vermelho', 'Empurre com o corpo todo.'],
    ['supino', 'Peito de Aço Azul', 'Potência no tempo certo.'],
    ['puxada', 'Sino da Torre', 'Puxe o alto para perto.'],
    ['remadabaixa', 'Cais do Porto', 'Traga para casa.'],
    ['extensora', 'Pontapé Inicial', 'Estique com vontade.'],
    ['flexora', 'Marcha à Ré', 'Volte devagar, volte forte.'],
    ['alongar', 'Fim de Fita', 'Vire o lado e respire.'],
    ['agachaparede', 'Muralha Acesa', 'Encoste e encare.'],
    ['degrau', 'Escadaria do Palco', 'Degrau por degrau até o show.'],
    ['agachaafastado', 'Pé de Palco', 'Base larga, coragem larga.'],
    ['pelvica', 'Grave no Quadril', 'Aperte no alto.'],
    ['coice', 'Faísca no Salto', 'Chute o cansaço para trás.'],
    ['flexajoelho', 'Disco Riscado Não', 'Repita com capricho.'],
    ['extensaojoelho', 'Guindaste Cromado', 'Devagar na volta.'],
    ['marchasentada', 'Poltrona Elétrica', 'Sentado também se avança.'],
    ['bicicleta', 'Corrente Solta', 'Gire sem parar.'],
    ['flexaoinclinada', 'Rampa de Lançamento', 'Comece de onde dá.'],
    ['supinochao', 'Porão do Ensaio', 'No chão nasce a força.'],
    ['mergulho', 'Mergulho do Palco', 'Desça com controle.'],
    ['rosca', 'Manivela', 'Dobre o braço, não a vontade.'],
    ['triceps', 'Três Acordes', 'Três vozes no mesmo braço.'],
    ['elevacaofrontal', 'Bandeira da Turnê', 'Erga e mostre.'],
    ['superman', 'Voo de Jaqueta', 'Decole do colchão.'],
    ['remadaunilateral', 'Canal Esquerdo', 'Um lado de cada vez.'],
    ['pullover', 'Arco do Trovão', 'Abra o peito e respire.'],
    ['bomdia', 'Rádio Relógio', 'Acorde com o volume certo.'],
    ['anjoparede', 'Asa de Neon', 'Ombros soltos, costas firmes.'],
    ['pranchaalta', 'Holofote', 'Fique na luz mais um pouco.'],
    ['escalador', 'Morro Acima', 'Suba no ritmo do bumbo.'],
    ['abdominal', 'Refrão no Centro', 'O meio do corpo comanda.'],
    ['abdominalinverso', 'Lado B', 'O outro lado também toca.'],
  ];
  M.forEach(([id, nome, frase], i) => {
    const arranjo = 1 + (i % 4);
    /* 3 riffs de cada arranjo: A e B trocam, para duas músicas não andarem iguais */
    const k = Math.floor(i / 4);
    const a = (arranjo - 1) * 3 + (k % 3);
    const b = (arranjo - 1) * 3 + ((k + 1 + (Math.floor(k / 3) % 2)) % 3);
    Banda.cadastrar(id, {
      genero: 'anos80',
      arranjo,
      nome,
      frase,
      tom: 38 + ((i * 5 + k) % 8),
      a: RIFFS[a],
      b: RIFFS[b],
      refrao: REFRAOS[(k + arranjo) % REFRAOS.length],
      solo: [0, 1, 2, 3].map(s => FRASES[(k + arranjo + s * (1 + (i % 3))) % FRASES.length]),
      bateria: {
        a: { bu: [0, 2], cx: [1, 3], chimbal: 42 },
        refrao: { bu: [0, 2], cx: [1, 3], chimbal: 51 },
      },
      calma: REFRAOS[(k + 3) % REFRAOS.length],
    });
  });
})();
