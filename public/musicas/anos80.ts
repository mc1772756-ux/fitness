/* Uma música de rock anos 80 para cada exercício. São 10 estilos (banda/anos80-*.ts) e cada
   música tem o seu riff. Composições próprias: nada copiado de música existente.
   Linha: [exercício, nome, frase] */
(() => {
  /* riffs de 2 compassos: [tempo, semitons sobre o tom, duração, 1 se abafada] */
  type Riff = Nota[][];
  /* dois acordes longos, um por compasso */
  const dois = (x: number, y: number): Riff => [[[0, x, 3.8]], [[0, y, 3.8]]];
  /* quatro acordes, meio compasso cada */
  const quatro = (x: number, y: number, z: number, w: number): Riff => [
    [
      [0, x, 1.9],
      [2, y, 1.9],
    ],
    [
      [0, z, 1.9],
      [2, w, 1.9],
    ],
  ];
  /* dois compassos com o mesmo ritmo: tempos e durações, depois as notas de cada um */
  const linha = (ritmo: [number, number][], x: number[], y: number[]): Riff =>
    [x, y].map(notas => ritmo.map(([q, dur], i) => [q, notas[i], dur]));

  const ARENA: [number, number][] = [
    [0, 1.4],
    [1.5, 0.4],
    [2, 0.9],
    [3, 0.9],
  ];
  const FESTA: [number, number][] = [
    [0, 0.5],
    [0.75, 0.3],
    [1.5, 0.4],
    [2.5, 0.4],
    [3.25, 0.6],
  ];
  const FUNK: [number, number][] = [
    [0, 0.5],
    [0.75, 0.2],
    [1.5, 0.4],
    [2.25, 0.2],
    [2.75, 0.4],
    [3.5, 0.4],
  ];
  const TOM: [number, number][] = [
    [0, 1.4],
    [1.5, 0.4],
    [2, 1.9],
  ];

  /* 5 riffs de cada estilo, na ordem de banda/anos80-classicos.ts e anos80-mais.ts */
  const RIFFS: Riff[][] = [
    [
      linha(ARENA, [0, 0, -2, 3], [5, 3, -2, 0]),
      linha(ARENA, [7, 5, 0, 8], [7, 5, 3, 3]),
      linha(ARENA, [0, 8, 10, 8], [0, 7, 5, -2]),
      linha(ARENA, [-4, -2, 0, 7], [3, 2, 0, 0]),
      linha(ARENA, [5, 5, 7, 10], [8, 7, 5, 0]),
    ],
    [
      quatro(0, 0, 8, 10),
      quatro(0, 5, 7, 5),
      quatro(-4, -2, 0, 0),
      quatro(0, 3, 2, -5),
      quatro(5, 8, 7, 0),
    ],
    [
      linha(FESTA, [0, 0, 10, 0, 5], [0, 0, 7, 5, -2]),
      linha(FESTA, [7, 7, 10, 0, 2], [7, 7, 5, 2, 0]),
      linha(FESTA, [-5, 0, 0, 2, 4], [5, 4, 2, 0, 0]),
      linha(FESTA, [0, 12, 10, 7, 5], [0, 12, 10, 3, 5]),
      linha(FESTA, [2, 2, 5, 0, -2], [2, 2, 7, 5, 4]),
    ],
    [dois(0, -4), dois(-2, 3), dois(0, 8), dois(5, -4), dois(0, -5)],
    [dois(0, -5), dois(0, 5), dois(5, 7), dois(0, -3), dois(-4, 3)],
    [dois(0, 5), dois(7, 5), dois(0, 9), dois(-2, 0), dois(5, -3)],
    [
      quatro(0, 8, 3, 10),
      quatro(0, -2, -4, -2),
      quatro(0, 7, 5, 3),
      quatro(0, 5, 10, 8),
      quatro(8, 10, 0, -5),
    ],
    [dois(0, 0), dois(0, 5), dois(5, 0), dois(0, -5), dois(-2, 0)],
    [
      linha(FUNK, [0, 0, 12, 10, 7, 5], [0, 0, 12, 3, 5, 7]),
      linha(FUNK, [0, 12, 0, 7, 8, 7], [0, 12, 0, 5, 3, 2]),
      linha(FUNK, [0, 3, 5, 0, 10, 7], [0, -2, 0, 0, 5, 3]),
      linha(FUNK, [0, 7, 10, 12, 0, -2], [0, 7, 5, 3, 0, 2]),
      linha(FUNK, [0, 0, -5, -2, 0, 3], [5, 5, 0, 3, 5, 7]),
    ],
    [
      linha(TOM, [0, 0, -4], [-2, -2, 0]),
      linha(TOM, [0, 3, 5], [7, 5, 3]),
      linha(TOM, [-4, -4, -2], [0, 2, 3]),
      linha(TOM, [0, 7, 8], [7, 3, 5]),
      linha(TOM, [5, 3, 0], [8, 10, 7]),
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
    [0, 7, 9, 5],
    [5, 0, 7, 7],
    [0, 5, -2, 0],
    [3, -2, 0, 0],
  ];

  type Frase = Musica['solo'][number];
  /* solos de cada estilo, um compasso por frase */
  const SOLOS: Frase[][] = [
    [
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
        [0, 15, 2],
        [2, 12, 1.9],
      ],
      [
        [0, 10, 1],
        [1, 12, 1],
        [2, 17, 1.9],
      ],
    ],
    [
      [
        [0, 12, 0.5],
        [0.5, 15, 0.5],
        [1, 17, 0.5],
        [1.5, 15, 0.5],
        [2, 12, 1.9],
      ],
      [
        [0, 7, 0.25],
        [0.25, 10, 0.25],
        [0.5, 12, 0.5],
        [1, 15, 1],
        [2, 10, 1.9],
      ],
      [
        [0, 17, 1],
        [1, 15, 0.5],
        [1.5, 12, 0.5],
        [2, 15, 2],
      ],
      [
        [0, 10, 0.75],
        [0.75, 12, 0.75],
        [1.5, 10, 0.5],
        [2, 7, 1.9],
      ],
    ],
    [
      [
        [0.5, 15, 0.5],
        [1.5, 15, 0.5],
        [2, 12, 0.5],
        [2.75, 10, 1],
      ],
      [
        [0, 7, 0.3],
        [0.75, 7, 0.3],
        [1.5, 12, 1.4],
        [3.5, 10, 0.4],
      ],
      [
        [0, 17, 0.75],
        [0.75, 15, 0.75],
        [1.5, 12, 2],
      ],
      [
        [1, 10, 0.5],
        [1.5, 12, 0.5],
        [2, 15, 0.5],
        [2.5, 12, 1.4],
      ],
    ],
    [
      [
        [0, 12, 3],
        [3, 15, 1],
      ],
      [
        [0, 10, 1.5],
        [1.5, 7, 2.4],
      ],
      [
        [0, 7, 1],
        [1, 10, 1],
        [2, 12, 1.9],
      ],
      [
        [0.5, 15, 1.5],
        [2, 17, 1.9],
      ],
    ],
    [
      [
        [0, 7, 2],
        [2, 10, 1],
        [3, 12, 1],
      ],
      [[0, 15, 3.8]],
      [
        [0, 12, 1.5],
        [1.5, 10, 2.4],
      ],
      [
        [1, 5, 1],
        [2, 7, 1],
        [3, 3, 1],
      ],
    ],
    [
      [
        [0, 12, 0.4],
        [0.5, 12, 0.4],
        [1.5, 10, 0.4],
        [2, 7, 1.5],
      ],
      [
        [0, 3, 0.5],
        [0.75, 7, 0.5],
        [1.5, 12, 0.5],
        [2.5, 10, 1],
      ],
      [
        [0, 15, 0.75],
        [1, 12, 0.75],
        [2, 10, 0.4],
        [2.5, 12, 1.4],
      ],
      [
        [0.5, 7, 0.5],
        [1, 10, 0.5],
        [1.5, 7, 0.5],
        [2, 5, 2],
      ],
    ],
    [
      [
        [0, 12, 0.5],
        [0.5, 12, 0.5],
        [1, 12, 0.5],
        [1.5, 10, 0.5],
        [2, 7, 1.9],
      ],
      [
        [0, 15, 1],
        [1, 15, 1],
        [2, 17, 0.5],
        [2.5, 15, 1.4],
      ],
      [
        [0, 7, 0.5],
        [0.5, 10, 0.5],
        [1, 7, 0.5],
        [1.5, 10, 0.5],
        [2, 12, 2],
      ],
      [
        [0, 10, 2],
        [2, 7, 1.9],
      ],
    ],
    [
      [
        [0, 0, 0.75],
        [0.75, 3, 0.25],
        [1, 5, 1],
        [2, 7, 0.75],
        [2.75, 10, 1],
      ],
      [
        [0, 12, 0.75],
        [0.75, 10, 0.25],
        [1, 7, 0.75],
        [1.75, 5, 0.25],
        [2, 3, 1.9],
      ],
      [
        [0, 7, 0.75],
        [0.75, 7, 0.25],
        [1, 10, 0.75],
        [1.75, 7, 0.25],
        [2, 12, 2],
      ],
      [
        [1, 5, 0.75],
        [1.75, 6, 0.25],
        [2, 7, 0.75],
        [3, 3, 1],
      ],
    ],
    [
      [
        [0, 12, 0.25],
        [0.75, 12, 0.25],
        [1.25, 10, 0.25],
        [1.75, 7, 1],
      ],
      [
        [2, 15, 0.25],
        [2.25, 12, 0.25],
        [2.5, 10, 0.5],
        [3.25, 12, 0.7],
      ],
      [
        [0.5, 7, 0.25],
        [0.75, 10, 0.25],
        [1.5, 12, 0.5],
        [2.5, 7, 0.5],
      ],
      [
        [0, 3, 0.5],
        [0.75, 5, 0.25],
        [1.25, 7, 0.5],
        [2.75, 10, 0.5],
      ],
    ],
    [
      [
        [0, 7, 1.4],
        [1.5, 7, 0.4],
        [2, 12, 1.9],
      ],
      [
        [0, 10, 1.4],
        [1.5, 10, 0.4],
        [2, 7, 1.9],
      ],
      [
        [0, 12, 1.4],
        [1.5, 15, 0.4],
        [2, 10, 1.9],
      ],
      [
        [0, 5, 1.4],
        [1.5, 7, 0.4],
        [2, 3, 1.9],
      ],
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
    /* exercícios seguidos pegam estilos diferentes; k é a vez de cada estilo, de 0 a 4 */
    const e = i % 10;
    const k = Math.floor(i / 10);
    Banda.cadastrar(id, {
      genero: 'anos80',
      arranjo: e + 1,
      nome,
      frase,
      tom: 38 + ((e * 3 + k * 5) % 8),
      a: RIFFS[e][k],
      b: RIFFS[e][(k + 2) % 5],
      refrao: REFRAOS[(k * 3 + e) % REFRAOS.length],
      solo: [0, 1, 2, 3].map(s => SOLOS[e][(s * (k % 2 ? 3 : 1) + k) % 4]),
      bateria: {
        a: { bu: [0, 2], cx: [1, 3], chimbal: 42 },
        refrao: { bu: [0, 2], cx: [1, 3], chimbal: 51 },
      },
      calma: REFRAOS[(k + e + 3) % REFRAOS.length],
    });
  });
})();
