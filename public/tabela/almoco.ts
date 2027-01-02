/* Pratos comuns de almoço que a TACO não tem. Um prato por bloco: nome, nomes que a foto e a
   fala entendem, alergias que o nome não diz e a receita (gramas de cada alimento da TACO em
   100 g do prato pronto; o resto é água). Conta feita aqui, de uma receita comum. */
(() => {
  type Partes = [string, number][];
  /* [nome, apelidos separados por |, alergias, [medida, gramas], receita] */
  type Prato = [string, string, string, [string, number], Partes];

  const OLEO = 'Óleo, de soja';
  const CEBOLA = 'Cebola, crua';
  const TOMATE = 'Tomate, com semente, cru';
  const MOLHO = 'Tomate, molho industrializado';
  const BATATA = 'Batata, inglesa, cozida';
  const MANDIOCA = 'Mandioca, cozida';
  const ARROZ = 'Arroz, tipo 1, cozido';
  const FARINHA = 'Farinha, de trigo';
  const ROSCA = 'Farinha, de rosca';
  const OVO = 'Ovo, de galinha, inteiro, cru';
  const LEITE = 'Leite, de vaca, integral, pó';
  const MANTEIGA = 'Manteiga, com sal';
  const MOZARELA = 'Queijo, mozarela';
  const MOIDA = 'Carne, bovina, acém, moído, cozido';
  const CONTRA = 'Carne, bovina, contra-filé, sem gordura, grelhado';
  const COXA = 'Frango, coxa, sem pele, cozida';
  const PEITO = 'Frango, peito, sem pele, cozido';
  /* a TACO só tem o macarrão cru: 40 g viram 100 g cozidos */
  const MACARRAO = 'Macarrão, trigo, cru, com ovos';

  const PRATOS: Prato[] = [
    [
      'Bife à parmegiana',
      'bife parmegiana|carne parmegiana',
      'gluten leite ovo',
      ['bife', 180],
      [
        ['Carne, bovina, contra-filé, à milanesa', 65],
        [MOZARELA, 15],
        [MOLHO, 20],
      ],
    ],
    [
      'Frango à parmegiana',
      'frango parmegiana|file frango parmegiana|file parmegiana',
      'gluten leite ovo',
      ['filé', 180],
      [
        ['Frango, filé, à milanesa', 65],
        [MOZARELA, 15],
        [MOLHO, 20],
      ],
    ],
    [
      'Bife acebolado',
      'bife acebolado|carne acebolada',
      '',
      ['bife', 120],
      [
        [CONTRA, 70],
        [CEBOLA, 28],
        [OLEO, 4],
      ],
    ],
    [
      'Fígado acebolado',
      'figado acebolado|figado|bife figado|figado boi',
      '',
      ['bife', 120],
      [
        ['Carne, bovina, fígado, grelhado', 70],
        [CEBOLA, 28],
        [OLEO, 4],
      ],
    ],
    [
      'Bife rolê',
      'bife role|bife rolle|bife enrolado',
      '',
      ['unidade', 100],
      [
        ['Carne, bovina, coxão mole, sem gordura, cozido', 70],
        ['Cenoura, cozida', 10],
        [MOLHO, 12],
        [CEBOLA, 5],
        [OLEO, 3],
      ],
    ],
    [
      'Carne de panela com batata',
      'carne panela com batata|carne panela batata|carne com batata|picadinho|picadinho carne',
      '',
      ['concha', 140],
      [
        ['Carne, bovina, coxão duro, sem gordura, cozido', 38],
        [BATATA, 35],
        [TOMATE, 6],
        [CEBOLA, 5],
        [OLEO, 3],
      ],
    ],
    [
      'Frango ensopado',
      'frango ensopado|ensopado frango|frango molho',
      '',
      ['concha', 140],
      [
        [COXA, 60],
        [TOMATE, 10],
        [CEBOLA, 7],
        [OLEO, 3],
      ],
    ],
    [
      'Frango com quiabo',
      'frango com quiabo|frango quiabo',
      '',
      ['concha', 140],
      [
        [COXA, 48],
        ['Quiabo, cru', 30],
        [CEBOLA, 6],
        [TOMATE, 5],
        [OLEO, 4],
      ],
    ],
    [
      'Fricassê de frango',
      'fricasse|fricasse frango',
      'leite',
      ['colher de sopa', 30],
      [
        [PEITO, 40],
        ['Milho, verde, enlatado, drenado', 15],
        ['Queijo, requeijão, cremoso', 15],
        ['Creme de Leite', 12],
        [MOZARELA, 8],
      ],
    ],
    [
      'Galinhada',
      'galinhada|arroz com galinha',
      '',
      ['escumadeira', 90],
      [
        [ARROZ, 60],
        [COXA, 30],
        [CEBOLA, 4],
        [TOMATE, 4],
        [OLEO, 3],
      ],
    ],
    [
      'Escondidinho de carne seca',
      'escondidinho|escondidinho carne seca|escondidinho carne sol|escondidinho carne',
      'leite',
      ['porção', 200],
      [
        [MANDIOCA, 55],
        ['Carne, bovina, seca, cozida', 24],
        [MOZARELA, 8],
        [CEBOLA, 5],
        [MANTEIGA, 3],
        [LEITE, 2],
      ],
    ],
    [
      'Escondidinho de frango',
      'escondidinho frango',
      'leite',
      ['porção', 200],
      [
        [MANDIOCA, 55],
        [PEITO, 26],
        [MOZARELA, 8],
        [CEBOLA, 5],
        [MANTEIGA, 3],
        [LEITE, 2],
      ],
    ],
    [
      'Lasanha à bolonhesa',
      'lasanha|lasanha bolonhesa|lasanha carne|lasanha carne moida',
      'gluten leite ovo soja',
      ['pedaço', 200],
      [
        ['Lasanha, massa fresca, cozida', 38],
        [MOIDA, 18],
        [MOLHO, 20],
        [MOZARELA, 12],
        ['Presunto, sem capa de gordura', 5],
        [LEITE, 2],
        [FARINHA, 2],
        [MANTEIGA, 2],
      ],
    ],
    [
      'Macarrão ao alho e óleo',
      'macarrao alho e oleo|macarrao alho oleo',
      'gluten ovo',
      ['escumadeira', 110],
      [
        [MACARRAO, 40],
        [OLEO, 6],
        ['Alho, cru', 2],
      ],
    ],
    [
      'Panqueca de carne',
      'panqueca carne|panqueca carne moida|panqueca com carne|panqueca com carne moida',
      'gluten leite ovo',
      ['unidade', 110],
      [
        [MOIDA, 28],
        [MOLHO, 20],
        [FARINHA, 15],
        [OVO, 10],
        [OLEO, 4],
        [LEITE, 3],
      ],
    ],
    [
      'Bolo de carne',
      'bolo carne|bolo carne moida',
      'gluten leite ovo soja',
      ['fatia', 100],
      [
        [MOIDA, 75],
        [OVO, 8],
        [ROSCA, 8],
        [CEBOLA, 6],
        [OLEO, 2],
      ],
    ],
    [
      'Almôndegas ao molho',
      'almondega molho|almondega ao molho|almondega com molho',
      'gluten leite ovo soja',
      ['unidade', 40],
      [
        ['Carne, bovina, almôndegas, fritas', 65],
        [MOLHO, 30],
        [CEBOLA, 4],
      ],
    ],
    [
      'Moqueca de peixe',
      'moqueca|moqueca peixe|peixada',
      'peixe',
      ['concha', 140],
      [
        ['Merluza, filé, assado', 55],
        ['Leite, de coco', 12],
        [TOMATE, 12],
        [CEBOLA, 8],
        ['Pimentão, verde, cru', 6],
        ['Azeite, de dendê', 3],
      ],
    ],
    [
      'Purê de batata',
      'pure|pure batata',
      'leite',
      ['colher de sopa', 45],
      [
        [BATATA, 85],
        [MANTEIGA, 4],
        [LEITE, 3],
      ],
    ],
    [
      'Vinagrete',
      'vinagrete|molho vinagrete|molho campanha',
      '',
      ['colher de sopa', 30],
      [
        [TOMATE, 50],
        [CEBOLA, 25],
        ['Pimentão, verde, cru', 10],
        ['Azeite, de oliva, extra virgem', 4],
      ],
    ],
    [
      'Tutu de feijão',
      'tutu|tutu feijao|tutu mineiro',
      'gluten leite soja',
      ['concha', 120],
      [
        ['Feijão, carioca, cozido', 70],
        ['Farinha, de mandioca, torrada', 8],
        ['Lingüiça, porco, frita', 8],
        [OLEO, 3],
      ],
    ],
  ];

  window.ALERGIA_TABELA = window.ALERGIA_TABELA || {};
  const linhas = PRATOS.map(([nome, , alergias, medida, partes]): AlimentoTaco => {
    if (alergias) window.ALERGIA_TABELA[nome] = alergias;
    const soma = (i: 1 | 2) =>
      partes.reduce((s, [n, g]) => s + (window.TABELA.find(a => a[0] === n)![i] * g) / 100, 0);
    return [nome, Math.round(soma(1)), Math.round(soma(2) * 10) / 10, [medida]];
  });
  window.TABELA.push(...linhas.filter(l => !window.TABELA.some(a => a[0] === l[0])));
  window.ALMOCO = PRATOS.map(([nome, apelidos, , [, gramas]]): [string, string, number] => [
    nome,
    apelidos,
    gramas,
  ]);
})();
