/* Comer fora ou pedir: o que costuma vir em cada lugar. Calorias e proteína são uma estimativa
   do app, somando os ingredientes abaixo com os valores da TACO (tabela/dados.js). O peso real
   muda de um lugar para outro.
   Cada prato: [nome, ingredientes {apelido: gramas}, marcas].
   Marcas: carne, porco, frango, peixe, queijo, ovo, leite, trigo, cru (peixe cru), sal, frito, acucar. */
{
  const TACO: Record<string, string> = {
    arroz: 'Arroz, tipo 1, cozido',
    pao: 'Pão, trigo, francês',
    salmaoCru: 'Salmão, sem pele, fresco, cru',
    salmao: 'Salmão, sem pele, fresco, grelhado',
    atum: 'Atum, fresco, cru',
    pepino: 'Pepino, cru',
    oleo: 'Óleo, de soja',
    azeite: 'Azeite, de oliva, extra virgem',
    farinha: 'Farinha, de trigo',
    acucar: 'Açúcar, refinado',
    shoyu: 'Shoyu',
    mussarela: 'Queijo, mozarela',
    tomate: 'Tomate, com semente, cru',
    cebola: 'Cebola, crua',
    alface: 'Alface, crespa, crua',
    frango: 'Frango, peito, sem pele, grelhado',
    linguica: 'Lingüiça, porco, grelhada',
    presunto: 'Presunto, sem capa de gordura',
    ovo: 'Ovo, de galinha, inteiro, cozido/10minutos',
    hamburguer: 'Hambúrguer, bovino, grelhado',
    batata: 'Batata, inglesa, frita',
    maionese: 'Maionese, tradicional com ovos',
    refri: 'Refrigerante, tipo cola',
    moida: 'Carne, bovina, acém, moído, cozido',
    quibeFrito: 'Quibe, frito',
    quibe: 'Quibe, assado',
    grao: 'Grão-de-bico, cru',
    gergelim: 'Gergelim, semente',
    tabule: 'Tabule',
    picanha: 'Carne, bovina, picanha, com gordura, grelhada',
    contra: 'Carne, bovina, contra-filé, sem gordura, grelhado',
    farofa: 'Mandioca, farofa, temperada',
    coxinha: 'Coxinha de frango, frita',
    pastelCarne: 'Pastel, de carne, frito',
    pastelQueijo: 'Pastel, de queijo, frito',
    bolo: 'Bolo, pronto, chocolate',
    suco: 'Laranja, pêra, suco',
    feijao: 'Feijão, carioca, cozido',
  };
  const pizza = (extra: Record<string, number>) => ({ pao: 60, tomate: 30, azeite: 3, ...extra });
  const LUGARES: LugarFora[] = [
    {
      id: 'japones',
      nome: 'Japonês e sushi',
      dica: 'Os grelhados e sem fritura pesam menos. Vá com calma no shoyu, que tem muito sal.',
      pratos: [
        ['Sashimi de salmão, 8 fatias', { salmaoCru: 120 }, 'peixe cru'],
        ['Sashimi de atum, 8 fatias', { atum: 120 }, 'peixe cru'],
        ['Salmão grelhado', { salmao: 140 }, 'peixe'],
        ['Niguiri de salmão, 8 unidades', { arroz: 160, salmaoCru: 80, acucar: 5 }, 'peixe cru'],
        ['Temaki de salmão', { arroz: 80, salmaoCru: 60, pepino: 20 }, 'peixe cru leite'],
        ['Uramaki, 8 unidades', { arroz: 150, salmaoCru: 40, pepino: 20 }, 'peixe cru leite'],
        [
          'Hot roll, 8 unidades',
          { arroz: 130, salmao: 40, farinha: 15, oleo: 15 },
          'peixe trigo frito leite',
        ],
        ['Sunomono (salada de pepino)', { pepino: 100, acucar: 8 }, 'acucar'],
        ['Shoyu, 2 colheres', { shoyu: 24 }, 'sal trigo'],
      ],
    },
    {
      id: 'pizza',
      nome: 'Pizza',
      dica: 'Duas ou três fatias, com uma salada antes, costumam bastar.',
      pratos: [
        ['Fatia de mussarela', pizza({ mussarela: 35 }), 'queijo leite trigo'],
        ['Fatia de frango', pizza({ frango: 40, mussarela: 15 }), 'frango queijo leite trigo'],
        [
          'Fatia de calabresa',
          pizza({ linguica: 25, mussarela: 20, cebola: 10 }),
          'carne porco queijo leite trigo sal',
        ],
        [
          'Fatia portuguesa',
          pizza({ presunto: 25, ovo: 15, mussarela: 20 }),
          'carne porco ovo queijo leite trigo sal',
        ],
        ['Fatia de legumes, sem queijo', pizza({ cebola: 20, pepino: 20 }), 'trigo'],
      ],
    },
    {
      id: 'hamburguer',
      nome: 'Hambúrguer e lanchonete',
      dica: 'O sanduíche sem batata e sem refrigerante costuma valer mais que o combo.',
      pratos: [
        ['Hambúrguer simples', { pao: 60, hamburguer: 90, tomate: 20, alface: 10 }, 'carne trigo'],
        [
          'X-burguer',
          { pao: 60, hamburguer: 90, mussarela: 20, maionese: 10 },
          'carne queijo leite ovo trigo',
        ],
        [
          'X-burguer duplo',
          { pao: 60, hamburguer: 180, mussarela: 40 },
          'carne queijo leite trigo',
        ],
        [
          'Sanduíche de frango grelhado',
          { pao: 60, frango: 100, tomate: 20, alface: 10 },
          'frango trigo',
        ],
        ['Batata frita média', { batata: 110 }, 'frito sal'],
        ['Maionese, 1 colher', { maionese: 15 }, 'ovo'],
        ['Refrigerante, lata', { refri: 350 }, 'acucar'],
      ],
    },
    {
      id: 'arabe',
      nome: 'Comida árabe',
      dica: 'Os assados pesam menos que os fritos.',
      pratos: [
        ['Kafta, 2 espetos', { moida: 120, cebola: 20 }, 'carne'],
        ['Quibe assado, 1 pedaço', { quibe: 100 }, 'carne trigo'],
        ['Quibe frito, 1 unidade', { quibeFrito: 50 }, 'carne trigo frito'],
        ['Esfiha de carne', { pao: 40, moida: 30, tomate: 15 }, 'carne trigo'],
        ['Esfiha de queijo', { pao: 40, mussarela: 30 }, 'queijo leite trigo'],
        [
          'Shawarma de frango',
          { pao: 80, frango: 90, tomate: 30, maionese: 15 },
          'frango ovo trigo sal',
        ],
        ['Homus, 3 colheres', { grao: 25, gergelim: 8, azeite: 7 }, ''],
        ['Falafel, 4 bolinhos', { grao: 40, oleo: 10 }, 'frito'],
        ['Tabule', { tabule: 120 }, 'trigo'],
        ['Pão sírio, 1 unidade', { pao: 60 }, 'trigo'],
      ],
    },
    {
      id: 'churrasco',
      nome: 'Churrasco e rodízio',
      dica: 'Comece pela salada e faça pausas entre as rodadas.',
      pratos: [
        ['Carne magra, 1 bife', { contra: 100 }, 'carne'],
        ['Frango, 1 filé', { frango: 100 }, 'frango'],
        ['Picanha com gordura, 2 fatias', { picanha: 100 }, 'carne'],
        ['Linguiça, 1 gomo', { linguica: 60 }, 'carne porco sal'],
        ['Vinagrete', { tomate: 60, cebola: 30, azeite: 5 }, ''],
        ['Farofa, 3 colheres', { farofa: 45 }, 'sal'],
      ],
    },
    {
      id: 'festa',
      nome: 'Festa e salgados',
      dica: 'Coma uma refeição leve antes de sair e escolha o que você mais gosta.',
      pratos: [
        ['Coxinha média', { coxinha: 50 }, 'frango trigo frito leite'],
        ['Pastel de carne', { pastelCarne: 65 }, 'carne trigo frito'],
        ['Pastel de queijo', { pastelQueijo: 65 }, 'queijo leite trigo frito'],
        ['Bolo de chocolate, 1 fatia', { bolo: 60 }, 'ovo leite trigo acucar'],
        ['Suco de laranja, 1 copo', { suco: 240 }, 'acucar'],
      ],
    },
    {
      id: 'quilo',
      nome: 'Restaurante por quilo',
      dica: 'Metade do prato de salada, um quarto de proteína e um quarto de arroz e feijão.',
      pratos: [
        ['Arroz e feijão', { arroz: 100, feijao: 100 }, ''],
        ['Frango grelhado', { frango: 120 }, 'frango'],
        ['Carne magra', { contra: 100 }, 'carne'],
        ['Salada com azeite', { alface: 50, tomate: 60, azeite: 8 }, ''],
      ],
    },
  ];
  window.FORA_DADOS = { TACO, LUGARES };
}
