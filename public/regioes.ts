/* Cardápios das cinco regiões. Nutrientes: TACO 4ª ed. (NEPA/UNICAMP, 2011).
   O preço de cada ingrediente é estimativa do app. O ajuste por região é a média do custo da cesta básica
   nas capitais (DIEESE/Conab, outubro de 2026) dividida pela média das 27 capitais.
   Fonte: https://www.dieese.org.br/analisecestabasica/2026/202610cestabasica.pdf */
window.REGIOES = {
  nomes: { n: 'Norte', ne: 'Nordeste', co: 'Centro-Oeste', se: 'Sudeste', s: 'Sul' },
  preco: { n: 0.93, ne: 0.9, co: 1.1, se: 1.14, s: 1.16 },
  /* ingrediente: nome, kcal e proteína por 100 g, porção, gramas, custo em R$ da porção, popularidade */
  food: {
    cara: ['Cará cozido', 78, 1.5, '2 pedaços', 120, 0.8, 2],
    acai: ['Açaí sem açúcar (polpa)', 58, 0.8, '1 pacote', 100, 2.5, 2],
    cupuacu: ['Cupuaçu (polpa)', 49, 0.8, '1 pacote', 100, 2, 3],
    pintado: ['Peixe pintado grelhado', 152, 30.8, '1 posta', 120, 6, 3],
    tucupi: ['Tucupi', 27, 2.1, '1 concha', 100, 1.5, 3],
    maxixe: ['Maxixe', 14, 1.4, '1 xícara', 100, 0.8, 3],
    quiabo: ['Quiabo', 30, 1.9, '1 xícara', 80, 0.8, 2],
    caju: ['Caju', 43, 1, '2 unidades', 150, 1.2, 2],
    goiaba: ['Goiaba', 54, 1.1, '1 unidade', 150, 0.9, 1],
    pequi: ['Pequi', 205, 2.3, '3 caroços', 40, 1.5, 3],
    musculo: ['Carne bovina (músculo)', 194, 31.2, '3 pedaços', 100, 5.5, 2],
    polenta: ['Polenta', 103, 2.3, '2 fatias', 150, 0.5, 1],
    pinhao: ['Pinhão cozido', 174, 3, '10 unidades', 80, 1.6, 3],
  },
  /* por região: café da manhã, almoço, lanche, jantar. Linha: nome | ingrediente:gramas | preparo */
  menu: {
    n: [
      [
        'Tapioca com ovo e banana|tapioca:60 ovo:100 banana:70 azeite:4|Espalhe a goma de ' +
          'tapioca na frigideira quente. Mexa os ovos no azeite com pouco sal. Recheie a ' +
          'tapioca. Sirva com a banana.',
        'Açaí com banana e aveia|acai:200 banana:70 aveia:20|Bata a polpa de açaí com a ' +
          'banana, sem açúcar. Cubra com a aveia.',
        'Mandioca com ovo e mamão|mandioca:120 ovo:100 mamao:150 azeite:4|Cozinhe a mandioca ' +
          'em água com pouco sal. Frite os ovos no azeite. Sirva com a mandioca. Coma o mamão ' +
          'em seguida.',
      ].join('\n'),
      [
        'Peixe no tucupi com arroz|peixe:150 tucupi:150 arroz:100 couve:45 azeite:8 ' +
          'cebola:30|Refogue a cebola e o alho no azeite. Junte o tucupi e ferva por 10 ' +
          'minutos. Junte o peixe e cozinhe por 15 minutos. Junte a couve e cheiro-verde. ' +
          'Sirva com arroz.',
        'Pintado grelhado com feijão fradinho|pintado:130 fradinho:120 arroz:80 tomate:80 ' +
          'azeite:4|Tempere o pintado com limão, alho e pouco sal. Grelhe no azeite. Pique o ' +
          'tomate. Sirva com o feijão fradinho, o arroz e o tomate.',
        'Frango com tucupi e mandioca|coxa:120 tucupi:100 mandioca:120 couve:45 azeite:8 ' +
          'cebola:30|Tempere o frango com alho e pouco sal e doure no azeite. Junte a ' +
          'cebola e refogue. Junte o tucupi e cozinhe até amaciar. Junte a couve. ' +
          'Cozinhe a mandioca em água. Sirva com a mandioca.',
      ].join('\n'),
      [
        'Creme de cupuaçu com iogurte|cupuacu:100 iogurte:170|Bata a polpa de cupuaçu com o ' +
          'iogurte. Sirva gelado.',
        'Açaí com castanha|acai:150 castanha:15|Bata a polpa de açaí. Cubra com a castanha ' +
          'picada.',
      ].join('\n'),
      [
        'Caldeirada de peixe|peixe:150 batata:100 tomate:100 cebola:40 azeite:8|Tempere ' +
          'o peixe com limão, alho e pouco sal. Faça camadas de cebola, tomate, batata ' +
          'em rodelas finas e peixe. Regue com o azeite e um pouco de água. Cozinhe ' +
          'tampado por 20 minutos. Finalize com cheiro-verde.',
        'Pintado assado com cará|pintado:120 cara:150 salada:60 azeite:8|Tempere o pintado ' +
          'com limão, alho e pouco sal. Asse regado com o azeite. Cozinhe o cará em água. ' +
          'Sirva com o cará e a salada.',
      ].join('\n'),
    ],
    ne: [
      [
        'Cuscuz com frango e queijo branco|cuscuz:120 frango:60 queijo:30 azeite:4|Hidrate o ' +
          'cuscuz com água e cozinhe no vapor. Refogue o frango já cozido e desfiado no ' +
          'azeite. Cubra o cuscuz com o frango e o queijo branco.',
        'Macaxeira com ovo|mandioca:150 ovo:100 azeite:4|Cozinhe a macaxeira em água com ' +
          'pouco sal. Mexa os ovos no azeite. Sirva os ovos com a macaxeira.',
        'Cará com ovo e café sem açúcar|cara:150 ovo:100 azeite:4|Cozinhe o cará em água ' +
          'com pouco sal. Frite os ovos no azeite. Sirva com o cará e café sem açúcar.',
      ].join('\n'),
      [
        'Baião de fradinho com frango|arroz:80 fradinho:120 frango:100 cebola:30 tomate:50 ' +
          'azeite:8|Doure o frango em cubos no azeite com alho e pouco sal. Junte a cebola e o ' +
          'tomate e refogue. Junte o arroz e o feijão fradinho já cozidos. Finalize com ' +
          'cheiro-verde.',
        'Peixe com maxixe e fradinho|peixe:140 maxixe:100 arroz:80 fradinho:80 azeite:8 ' +
          'cebola:30 tomate:60|Tempere o peixe com limão, alho e pouco sal. Refogue a cebola e ' +
          'o tomate no azeite. Junte o maxixe, o peixe e um pouco de água e cozinhe. Sirva com ' +
          'arroz e feijão fradinho.',
        'Carne cozida com maxixe e macaxeira|musculo:100 maxixe:100 mandioca:120 ' +
          'feijao:80 azeite:8 cebola:30|Doure o músculo no azeite. Junte a cebola e o ' +
          'alho e refogue. Junte água e cozinhe na pressão. Junte o maxixe e cozinhe até ' +
          'amaciar. Cozinhe a macaxeira à parte. Sirva com feijão.',
        'Galinha guisada com cuscuz|coxa:130 cuscuz:120 tomate:80 cebola:30 azeite:8|Tempere ' +
          'o frango com alho, colorau e pouco sal e doure no azeite. Junte a cebola e o tomate ' +
          'e refogue. Junte água aos poucos até amaciar. Cozinhe o cuscuz no vapor. Sirva com ' +
          'o cuscuz.',
      ].join('\n'),
      [
        'Caju e castanha|caju:150 castanha:20|Lave os cajus. Corte os cajus em fatias e ' +
          'descarte a ponta dura. Sirva com as castanhas torradas.',
        'Goiaba com queijo branco|goiaba:150 queijo:40|Lave a goiaba. Fatie a goiaba e o ' +
          'queijo branco.',
      ].join('\n'),
      [
        'Cuscuz com ovo, cebola e tomate|cuscuz:120 ovo:100 cebola:30 tomate:60 ' +
          'azeite:4|Hidrate o cuscuz com água e cozinhe no vapor. Refogue a cebola e o tomate ' +
          'no azeite. Junte os ovos e mexa. Sirva sobre o cuscuz.',
        'Sopa de macaxeira com carne|mandioca:120 musculo:90 tomate:60 cebola:30 ' +
          'azeite:8|Doure o músculo no azeite. Junte a cebola, o tomate e alho e refogue. ' +
          'Junte a macaxeira, água e pouco sal. Cozinhe na pressão. Amasse parte da macaxeira.',
      ].join('\n'),
    ],
    co: [
      [
        'Pão integral com ovo e goiaba|pao:50 ovo:100 goiaba:150 azeite:4|Mexa os ovos no ' +
          'azeite com pouco sal. Monte o pão integral. Sirva com a goiaba.',
        'Mandioca com queijo e leite|mandioca:120 queijo:40 leite:200|Cozinhe a mandioca em ' +
          'água. Cubra com o queijo branco. Sirva com o leite.',
      ].join('\n'),
      [
        'Arroz com pequi e frango|arroz:100 pequi:30 coxa:130 salada:60 azeite:8 ' +
          'cebola:30|Tempere o frango com alho e pouco sal e doure no azeite. Junte a cebola e ' +
          'refogue. Junte o pequi, o arroz e água. Cozinhe até secar. Sirva com salada. Não ' +
          'morda o caroço do pequi, que tem espinhos.',
        'Pintado com mandioca e salada|pintado:130 mandioca:120 salada:80 azeite:8|Tempere o ' +
          'pintado com limão, alho e pouco sal. Grelhe no azeite. Cozinhe a mandioca em água. ' +
          'Sirva com a mandioca e a salada.',
        'Galinhada com pequi|arroz:120 frango:100 pequi:30 cenoura:60 azeite:8 ' +
          'cebola:30|Doure o frango em cubos no azeite com alho. Junte a cebola e refogue. ' +
          'Junte o pequi, o arroz, a cenoura, água e pouco sal. Cozinhe até secar. Não morda o ' +
          'caroço do pequi, que tem espinhos.',
        'Carne com quiabo, arroz e feijão|musculo:100 quiabo:80 arroz:100 feijao:80 azeite:8 ' +
          'cebola:30|Doure o músculo no azeite. Junte a cebola e o alho e refogue. Junte água ' +
          'e cozinhe na pressão. Refogue o quiabo à parte e junte à carne. Sirva com arroz e ' +
          'feijão.',
      ].join('\n'),
      [
        'Goiaba com iogurte|goiaba:150 iogurte:170|Lave e pique a goiaba. Misture ao iogurte.',
        'Milho cozido com queijo|milho:100 queijo:30|Aqueça o milho. Sirva com o queijo ' +
          'branco.',
      ].join('\n'),
      [
        'Caldo de pintado|pintado:120 mandioca:100 tomate:80 cebola:30 azeite:8|Cozinhe a ' +
          'mandioca em água e amasse. Refogue a cebola e o tomate no azeite. Junte a mandioca, ' +
          'água e o pintado em cubos. Cozinhe por 10 minutos. Finalize com cheiro-verde.',
        'Arroz de carne com abóbora|musculo:90 arroz:90 abobora:120 cebola:30 ' +
          'azeite:8|Cozinhe o músculo na pressão e desfie. Refogue a cebola e o alho no ' +
          'azeite. Junte a abóbora e um pouco de água e cozinhe até amaciar. Junte a ' +
          'carne e o arroz já cozido. Finalize com cheiro-verde.',
      ].join('\n'),
    ],
    se: [
      [
        'Pão com queijo branco e mamão|pao:50 queijo:40 mamao:150 leite:200|Monte o pão ' +
          'integral com o queijo branco. Sirva com o mamão e o leite.',
        'Cará com queijo e ovo|cara:120 queijo:30 ovo:50 azeite:4|Cozinhe o cará em água. ' +
          'Frite o ovo no azeite. Sirva com o queijo branco.',
      ].join('\n'),
      [
        'Frango com quiabo e polenta|coxa:130 quiabo:80 polenta:150 feijao:80 azeite:8 ' +
          'cebola:30|Tempere o frango com alho, colorau e pouco sal e doure no azeite. Junte a ' +
          'cebola e refogue. Junte água e cozinhe até amaciar. Refogue o quiabo à parte e ' +
          'junte. Aqueça a polenta. Sirva com polenta e feijão.',
        'Tutu de feijão com ovo e couve|feijao:150 ovo:100 couve:45 arroz:80 laranja:140 ' +
          'azeite:8 cebola:30|Bata o feijão já cozido. Refogue a cebola e o alho no ' +
          'azeite. Junte o feijão e engrosse no fogo. Cozinhe os ovos por 10 minutos. ' +
          'Refogue a couve. Sirva com arroz e laranja.',
        'Carne de panela com batata e cenoura|musculo:110 batata:120 cenoura:60 arroz:80 ' +
          'azeite:8 cebola:30|Doure o músculo no azeite. Junte a cebola e o alho e refogue. ' +
          'Junte a batata, a cenoura, água e pouco sal. Cozinhe na pressão. Sirva com arroz.',
        'Virado paulista leve|porco:90 feijao:100 arroz:80 couve:45 laranja:140 azeite:8 ' +
          'cebola:30|Tempere o lombo com alho, limão e pouco sal. Grelhe no azeite até ' +
          'cozinhar por dentro. Refogue a cebola, junte o feijão e engrosse. Refogue a couve. ' +
          'Sirva com arroz e laranja.',
      ].join('\n'),
      [
        'Goiaba com queijo minas|goiaba:150 queijo:30|Lave a goiaba. Fatie a goiaba e o ' +
          'queijo branco.',
        'Vitamina de goiaba|goiaba:150 leite:200|Bata a goiaba com o leite no ' +
          'liquidificador. Coe as sementes.',
      ].join('\n'),
      [
        'Polenta com carne desfiada|polenta:200 musculo:90 couve:45 azeite:8 ' +
          'cebola:30|Cozinhe o músculo na pressão e desfie. Refogue a cebola e o alho no ' +
          'azeite. Junte a carne e a couve. Aqueça a polenta. Sirva a carne sobre a polenta.',
        'Sopa de cará com frango|cara:150 frango:90 cenoura:60 cebola:30 azeite:8|Refogue a ' +
          'cebola e o alho no azeite. Junte o cará, a cenoura, água e pouco sal e cozinhe. ' +
          'Amasse parte do cará. Junte o frango já cozido e desfiado. Finalize com ' +
          'cheiro-verde.',
      ].join('\n'),
    ],
    s: [
      [
        'Pão integral com queijo e maçã|pao:50 queijo:40 maca:130 leite:200|Monte o pão ' +
          'integral com o queijo branco. Sirva com a maçã e o leite.',
        'Polenta com ovo|polenta:150 ovo:100 azeite:4|Grelhe fatias de polenta. Frite os ' +
          'ovos no azeite com pouco sal. Sirva os ovos sobre a polenta.',
      ].join('\n'),
      [
        'Arroz carreteiro magro|arroz:100 musculo:100 tomate:80 cebola:40 salada:60 ' +
          'azeite:8|Cozinhe o músculo na pressão e desfie. Refogue a cebola, o tomate e alho ' +
          'no azeite. Junte a carne e o arroz já cozido. Finalize com cheiro-verde. Sirva com ' +
          'salada.',
        'Polenta com frango ao molho|polenta:200 coxa:130 tomate:100 salada:60 azeite:8 ' +
          'cebola:30|Tempere o frango com alho e pouco sal e doure no azeite. Junte a cebola e ' +
          'o tomate e refogue. Junte água e cozinhe até amaciar. Aqueça a polenta. Sirva o ' +
          'molho sobre a polenta, com salada.',
        'Arroz, feijão preto e peixe|arroz:100 preto:120 peixe:130 repolho:80 ' +
          'azeite:8|Tempere o peixe com limão, alho e pouco sal. Asse regado com metade do ' +
          'azeite. Refogue o repolho no restante. Sirva com arroz e feijão preto.',
        'Entrevero de pinhão com carne|pinhao:80 carne:90 cebola:40 tomate:80 arroz:80 ' +
          'azeite:8|Cozinhe o pinhão na pressão e descasque. Doure a carne em tiras no azeite. ' +
          'Junte a cebola e o tomate e refogue. Junte o pinhão. Sirva com arroz.',
      ].join('\n'),
      [
        'Pinhão cozido e laranja|pinhao:80 laranja:140|Cozinhe o pinhão na pressão por 30 ' +
          'minutos. Descasque e sirva com a laranja.',
        'Iogurte com maçã|iogurte:170 maca:130|Pique a maçã. Misture ao iogurte.',
      ].join('\n'),
      [
        'Sopa de massa com frango|macarrao:100 frango:100 cenoura:60 cebola:30 ' +
          'azeite:8|Refogue a cebola e o alho no azeite. Junte o frango, água e pouco ' +
          'sal e cozinhe. Desfie o frango. Junte o frango, a cenoura e o macarrão e ' +
          'cozinhe até amaciar. Finalize com cheiro-verde.',
        'Sopa de músculo com legumes|musculo:90 batata:100 cenoura:60 repolho:80 azeite:8 ' +
          'cebola:30|Doure o músculo no azeite. Junte a cebola e o alho e refogue. Junte água ' +
          'e cozinhe na pressão. Junte a batata, a cenoura, o repolho e pouco sal. Cozinhe até ' +
          'amaciar.',
      ].join('\n'),
    ],
  },
};
