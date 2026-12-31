/* Receitas na air fryer, no mesmo formato de receitas.js: nome | ingrediente:gramas | preparo.
   A ordem é café da manhã, almoço, lanche e jantar. Os tempos variam com o aparelho; carne,
   frango e peixe só saem
   quando cozidos por dentro. Ponto seguro (USDA FSIS): frango 74 °C, carne moída 71 °C,
   porco e peixe 63 °C. */
(() => {
  const air = [
    [
      'Pão francês com queijo na air fryer|paof:50 queijo:40 tomate:60|Recheie o pão francês ' +
        'com o queijo branco e o tomate. Asse na air fryer a 180 °C por 5 minutos.',
      'Banana na air fryer com aveia e iogurte|banana:100 aveia:20 iogurte:120|Corte a banana ' +
        'ao meio. Asse na air fryer a 180 °C por 8 minutos. Sirva com o iogurte e a aveia.',
    ],
    [
      'Frango na air fryer com batata-doce|frango:120 doce:130 salada:60 azeite:4|Corte a ' +
        'batata-doce em cubos e passe no azeite. Asse na air fryer a 200 °C por 10 minutos. ' +
        'Tempere o frango com alho e limão. Asse o frango junto na air fryer a 190 °C por 18 ' +
        'minutos, virando na metade, até o meio chegar a 74 °C no termômetro (sem ele, corte a ' +
        'parte mais grossa: nada de carne rosada ou brilhante, e o caldo sai claro). Se faltar, ' +
        'volte por mais 5 minutos. Sirva com a salada.',
      'Coxa de frango na air fryer com arroz e salada|coxa:130 arroz:100 salada:60 ' +
        'tomate:60|Tempere as coxas com alho, limão e pouco sal. Asse na air fryer a 190 °C por ' +
        '30 minutos, virando na metade, até o meio, perto do osso, chegar a 74 °C no termômetro ' +
        '(sem ele, corte até o osso: nada de carne rosada ou brilhante, e o caldo sai claro). Se ' +
        'faltar, volte por mais 5 minutos. Sirva com o arroz, a salada e o tomate.',
      'Peixe na air fryer com legumes|peixe:150 batata:150 cenoura:70 azeite:8|Corte a batata e' +
        ' a cenoura em rodelas finas e passe no azeite. Asse na air fryer a 200 °C por 12 ' +
        'minutos. Tempere o peixe com limão. Asse o peixe junto na air fryer a 180 °C por 12 ' +
        'minutos, até o meio chegar a 63 °C no termômetro (sem ele, a carne fica branca, sem ' +
        'transparência, e solta em lascas com o garfo). Sirva.',
      'Lombo na air fryer com abóbora|porco:100 abobora:150 arroz:80 azeite:4|Corte o lombo em ' +
        'cubos e tempere com alho. Corte a abóbora em cubos e passe no azeite. Asse tudo na air ' +
        'fryer a 190 °C por 20 minutos, mexendo na metade, até o meio do maior cubo chegar a 63 ' +
        '°C no termômetro (sem ele, corte o maior: firme e com caldo claro). Deixe descansar 3 ' +
        'minutos. Sirva com arroz.',
      'Bolinhas de carne na air fryer com salada|moida:100 aveia:15 cebola:30 salada:80 ' +
        'arroz:80|Misture a carne moída, a aveia e a cebola ralada. Faça bolinhas. Asse na air ' +
        'fryer a 180 °C por 15 minutos, virando na metade, até o meio chegar a 71 °C no ' +
        'termômetro (sem ele, abra a maior: nada de parte rosada). Se faltar, volte por mais 3 ' +
        'minutos. Sirva com arroz e salada.',
    ],
    [
      'Grão-de-bico crocante na air fryer|grao:100 azeite:4|Seque o grão-de-bico já cozido. ' +
        'Misture com o azeite e páprica. Asse na air fryer a 200 °C por 15 minutos.',
      'Chips de batata-doce na air fryer|doce:130 azeite:4|Fatie a batata-doce bem fina. Passe ' +
        'no azeite. Asse na air fryer a 180 °C por 15 minutos, virando na metade.',
      'Palitos de abobrinha na air fryer com iogurte|abobrinha:150 aveia:15 iogurte:80|Corte a ' +
        'abobrinha em palitos. Passe na aveia com orégano. Asse na air fryer a 200 °C por 12 ' +
        'minutos. Sirva com o iogurte.',
    ],
    [
      'Frango na air fryer com brócolis|frango:110 brocolis:100 cenoura:60 azeite:8|Tempere o ' +
        'frango com alho e limão. Asse na air fryer a 190 °C por 18 minutos, virando na metade, ' +
        'até o meio chegar a 74 °C no termômetro (sem ele, corte a parte mais grossa: nada de ' +
        'carne rosada ou brilhante, e o caldo sai claro). Se faltar, volte por mais 5 minutos. ' +
        'Passe o brócolis e a cenoura no azeite. Asse na air fryer a 180 °C por 10 minutos. Sirva' +
        ' junto.',
      'Peixe na air fryer com salada|peixe:150 salada:100 tomate:80 azeite:8|Tempere o peixe ' +
        'com limão e alho. Asse na air fryer a 180 °C por 12 minutos, até o meio chegar a 63 °C ' +
        'no termômetro (sem ele, a carne fica branca, sem transparência, e solta em lascas com o ' +
        'garfo). Sirva com a salada, o tomate e o azeite.',
      'Batata recheada na air fryer|batata:200 atum:60 queijo:20 salada:50|Fure a batata com um' +
        ' garfo. Asse na air fryer a 200 °C por 40 minutos, até o garfo entrar fácil. Abra, ' +
        'recheie com o atum escorrido e o queijo. Sirva com a salada.',
      'Tofu dourado na air fryer com legumes|tofu:150 abobrinha:100 cenoura:60 azeite:8|' +
        'Corte o tofu, a abobrinha e a cenoura em cubos. Misture com o azeite. Asse na air ' +
        'fryer a 200 °C por 15 minutos, mexendo na metade.',
    ],
  ];
  window.RECEITAS.novas ??= [];
  air.forEach((linhas, i) => {
    window.RECEITAS.menu[i] += '\n' + linhas.join('\n');
    window.RECEITAS.novas!.push(...linhas.map(l => l.split('|')[0]));
  });
})();
