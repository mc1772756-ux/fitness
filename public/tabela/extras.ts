/* Alimentos que a TACO não tem. Entram na mesma tabela: [nome, kcal, proteína, medidas] por 100 g.
   Queijo cheddar: USDA FoodData Central, FDC 173414.
   Cheddar cremoso e complementos: média aproximada de rótulos (o rótulo do seu vale mais).
   Tortas: conta feita aqui, somando os ingredientes da TACO numa receita comum. */
(() => {
  const linha = (nome: string) => window.TABELA.find(a => a[0] === nome)!;
  /* receita: gramas de cada ingrediente em 100 g do prato pronto (o resto é água) */
  function receita(nome: string, partes: [string, number][], fatia: number): AlimentoTaco {
    const soma = (i: 1 | 2) => partes.reduce((s, [n, g]) => s + (linha(n)[i] * g) / 100, 0);
    const p = Math.round(soma(2) * 10) / 10;
    return [nome, Math.round(soma(1)), p, [['fatia', fatia]]];
  }
  const FARINHA = 'Farinha, de trigo';
  const MARGARINA = 'Margarina, com óleo hidrogenado, sem sal (80% de lipídeos)';
  const OVO = 'Ovo, de galinha, inteiro, cru';
  const OLEO = 'Óleo, de soja';
  const CEBOLA = 'Cebola, crua';
  const TOMATE = 'Tomate, com semente, cru';
  const CARNE = 'Carne, bovina, acém, moído, cozido';
  const FRANGO = 'Frango, peito, sem pele, cozido';
  const empadao = (nome: string, recheio: string) =>
    receita(
      nome,
      [
        [FARINHA, 28],
        [MARGARINA, 13],
        [OVO, 5],
        [recheio, 35],
        [TOMATE, 8],
        [CEBOLA, 5],
        [OLEO, 2],
      ],
      150,
    );

  const LINHAS: AlimentoTaco[] = [
    ['Queijo, cheddar', 403, 22.9, [['fatia', 20]]],
    ['Queijo, cheddar cremoso', 270, 9, [['colher de sopa', 30]]],
    empadao('Empadão de frango', FRANGO),
    empadao('Empadão de carne', CARNE),
    receita(
      'Torta de carne',
      [
        [FARINHA, 20],
        /* a TACO só tem o leite em pó: 3 g dele valem 25 ml de leite */
        ['Leite, de vaca, integral, pó', 3],
        [OVO, 12],
        [OLEO, 8],
        [CARNE, 28],
        [TOMATE, 4],
        [CEBOLA, 3],
      ],
      120,
    ),
    ['Whey protein', 400, 80, [['medida', 30]]],
    ['Albumina (clara de ovo em pó)', 370, 80, [['medida', 30]]],
    ['Caseína', 370, 80, [['medida', 30]]],
    ['Proteína vegetal em pó', 390, 75, [['medida', 30]]],
    ['Hipercalórico', 380, 15, [['medida', 30]]],
    ['Barra de proteína', 370, 30, [['unidade', 45]]],
    ['Maltodextrina', 380, 0, [['colher de sopa', 15]]],
    /* sem medida pronta: o app não sugere quanto tomar */
    ['Creatina', 0, 0, []],
  ];
  window.TABELA.push(...LINHAS.filter(l => !window.TABELA.some(a => a[0] === l[0])));

  /* botões de "marcar alimentos na lista": [nome, kcal, proteína, porção, gramas] */
  const BOTOES: [string, string, string, number][] = [
    ['cheddar', 'Queijo, cheddar', '1 fatia', 20],
    ['cheddarc', 'Queijo, cheddar cremoso', '1 colher de sopa', 30],
    ['empadaof', 'Empadão de frango', '1 fatia', 150],
    ['empadaoc', 'Empadão de carne', '1 fatia', 150],
    ['tortac', 'Torta de carne', '1 fatia', 120],
    ['albumina', 'Albumina (clara de ovo em pó)', '1 medida', 30],
    ['caseina', 'Caseína', '1 medida', 30],
    ['vegetal', 'Proteína vegetal em pó', '1 medida', 30],
    ['hipercal', 'Hipercalórico', '1 medida', 30],
    ['barra', 'Barra de proteína', '1 unidade', 45],
  ];
  if (!window.FOOD) return;
  for (const [chave, nome, porcao, gramas] of BOTOES) {
    const [n, kcal, p] = linha(nome);
    window.FOOD[chave] = [n.replace(/^Queijo, /, 'Queijo '), kcal, p, porcao, gramas];
  }
  window.EXTRAS = BOTOES.map(b => b[0]);
})();
