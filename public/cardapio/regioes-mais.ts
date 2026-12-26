/* Mais pratos das cinco regiões, no mesmo formato de regioes.js. */
(() => {
  /* por região: café da manhã, almoço, lanche, jantar */
  const mais = {
    n: [
      [
        'Cará com ovo e banana|cara:150 ovo:100 banana:70 azeite:4|Cozinhe o cará em água ' +
          'com pouco sal. Frite os ovos no azeite. Sirva com o cará e a banana.',
        'Tapioca com castanha e banana|tapioca:60 castanha:15 banana:70 leite:200|Espalhe a ' +
          'goma de tapioca na frigideira quente. Recheie com a banana e a castanha picada. ' +
          'Sirva com o leite.',
        'Mingau de banana com castanha|leite:250 banana:100 aveia:20 castanha:10|Cozinhe a ' +
          'aveia no leite mexendo. Junte a banana amassada. Cubra com a castanha.',
      ],
      [
        'Peixe assado com mandioca e tucupi|peixe:150 mandioca:120 tucupi:80 salada:60 ' +
          'azeite:8|Tempere o peixe com limão e alho. Asse regado com o azeite. Cozinhe ' +
          'a mandioca em água. Ferva o tucupi por 10 minutos. Sirva com a salada.',
        'Frango com cará e couve|coxa:120 cara:150 couve:45 cebola:30 arroz:60 ' +
          'azeite:8|Doure o frango no azeite com alho. Junte a cebola e água e cozinhe. ' +
          'Junte o cará e cozinhe até amaciar. Refogue a couve. Sirva com arroz.',
        'Peixe cozido com couve e coentro|peixe:150 couve:60 tomate:80 arroz:100 ' +
          'azeite:8|Refogue o tomate no azeite. Junte o peixe e água e cozinhe. Junte a couve ' +
          'no fim. Sirva com arroz e coentro.',
      ],
      [
        'Cupuaçu batido com leite|cupuacu:100 leite:200|Bata a polpa de cupuaçu com o leite. ' +
          'Sirva gelado.',
        'Açaí com aveia e castanha|acai:150 aveia:20 castanha:10|Bata a polpa de açaí. Cubra ' +
          'com a aveia e a castanha picada.',
        'Macaxeira cozida com queijo|mandioca:100 queijo:40|Cozinhe a macaxeira em água com ' +
          'pouco sal. Sirva com o queijo branco.',
      ],
      [
        'Sopa de peixe com mandioca e tucupi|peixe:130 mandioca:100 tucupi:100 couve:30 ' +
          'azeite:8|Refogue o alho no azeite. Junte o tucupi, água e a mandioca e ' +
          'cozinhe até amaciar. Junte o peixe e a couve e cozinhe por 10 minutos.',
        'Frango desfiado com cará e tomate|frango:100 cara:150 tomate:80 cebola:30 ' +
          'azeite:8|Cozinhe o cará. Refogue a cebola e o tomate no azeite. Junte o frango já ' +
          'cozido e desfiado. Sirva com o cará.',
        'Caldo de cará com pintado|cara:150 pintado:100 cebola:30 tomate:60 azeite:8|Cozinhe ' +
          'o cará e bata. Refogue a cebola e o tomate no azeite. Junte o caldo de cará e o ' +
          'pintado. Cozinhe por 10 minutos.',
      ],
    ],
    ne: [
      [
        'Cuscuz com queijo e ovo frito|cuscuz:120 queijo:30 ovo:50 azeite:4|Hidrate o cuscuz ' +
          'e cozinhe no vapor. Frite o ovo no azeite. Sirva com o queijo branco.',
        'Cuscuz com carne desfiada e tomate|cuscuz:120 musculo:60 tomate:60 azeite:4|Hidrate ' +
          'o cuscuz e cozinhe no vapor. Refogue a carne já cozida e desfiada com o tomate no ' +
          'azeite. Sirva sobre o cuscuz.',
        'Macaxeira com queijo e café|mandioca:120 queijo:40 leite:150|Cozinhe a macaxeira em ' +
          'água com pouco sal. Sirva com o queijo branco e café com leite.',
      ],
      [
        'Feijão fradinho com carne e macaxeira|fradinho:120 musculo:90 mandioca:100 ' +
          'cebola:30 tomate:60 azeite:8|Cozinhe o músculo na pressão. Refogue a cebola e o ' +
          'tomate no azeite. Junte a carne e o feijão fradinho. Sirva com a macaxeira cozida.',
        'Galinha com quiabo e cuscuz|coxa:120 quiabo:80 cuscuz:100 cebola:30 ' +
          'azeite:8|Tempere a galinha com alho e colorau e doure no azeite. Junte a ' +
          'cebola e água e cozinhe. Junte o quiabo com limão e cozinhe até amaciar. ' +
          'Sirva com o cuscuz.',
        'Peixe com leite e tomate|peixe:150 tomate:100 cebola:40 leite:60 arroz:100 ' +
          'azeite:8|Refogue a cebola e o tomate no azeite. Junte o peixe e cozinhe. Junte o ' +
          'leite e coentro no fim. Sirva com arroz.',
      ],
      [
        'Caju com ricota|caju:150 ricota:50|Lave o caju e tire a castanha. Corte o caju ' +
          'em fatias. Sirva com a ricota.',
        'Vitamina de caju|caju:150 leite:200|Lave o caju e tire a castanha. Bata o caju com ' +
          'o leite.',
        'Tapioca de queijo pequena|tapioca:40 queijo:30|Espalhe a goma de tapioca na ' +
          'frigideira quente. Recheie com o queijo branco.',
      ],
      [
        'Sopa de fradinho com abóbora|fradinho:130 abobora:150 cebola:30 ovo:50 ' +
          'azeite:8|Refogue a cebola no azeite. Junte o feijão fradinho, a abóbora e água e ' +
          'cozinhe. Sirva com o ovo cozido e coentro.',
        'Cuscuz com frango e maxixe|cuscuz:130 frango:90 maxixe:100 tomate:60 ' +
          'azeite:8|Hidrate o cuscuz e cozinhe no vapor. Doure o frango em cubos no ' +
          'azeite. Junte o maxixe e o tomate e cozinhe até amaciar. Sirva sobre o cuscuz.',
        'Caldo de macaxeira com frango|mandioca:130 frango:90 cebola:30 leite:50 ' +
          'azeite:8|Cozinhe a macaxeira e bata com o leite. Refogue a cebola no azeite. ' +
          'Junte o caldo e o frango já cozido e desfiado.',
      ],
    ],
    co: [
      [
        'Cuscuz com ovo e goiaba|cuscuz:100 ovo:100 goiaba:150 azeite:4|Hidrate o cuscuz e ' +
          'cozinhe no vapor. Mexa os ovos no azeite. Sirva com o cuscuz e a goiaba.',
        'Pão com ovo e mamão|paof:50 ovo:50 mamao:150 azeite:4|Frite o ovo no azeite. ' +
          'Recheie o pão francês. Sirva com o mamão.',
        'Mandioca com carne desfiada no café|mandioca:100 musculo:70 cebola:30 ' +
          'azeite:4|Cozinhe a mandioca. Refogue a cebola no azeite e junte a carne já cozida e ' +
          'desfiada. Sirva junto.',
      ],
      [
        'Arroz com pequi e peixe|arroz:100 pequi:40 pintado:110 salada:80 azeite:8|Doure o ' +
          'pequi no azeite com alho. Junte o arroz já cozido. Grelhe o pintado. Sirva com a ' +
          'salada. Não morda o caroço do pequi.',
        'Carne com mandioca e couve|musculo:110 mandioca:120 couve:60 arroz:60 cebola:30 ' +
          'azeite:8|Cozinhe o músculo na pressão. Junte a mandioca e a cebola e cozinhe. ' +
          'Refogue a couve no azeite. Sirva com arroz.',
        'Frango com pequi e arroz|coxa:120 pequi:40 arroz:100 cebola:30 salada:60 ' +
          'azeite:8|Doure o frango no azeite com a cebola. Junte o pequi e água e cozinhe. ' +
          'Sirva com arroz e salada. Não morda o caroço do pequi.',
      ],
      [
        'Goiaba com ricota|goiaba:150 ricota:50|Lave e corte a goiaba. Sirva com a ricota.',
        'Vitamina de goiaba com aveia|goiaba:150 leite:200 aveia:20|Pique a goiaba. Bata com ' +
          'o leite e a aveia. Coe as sementes.',
        'Mandioca assada com queijo|mandioca:100 queijo:30|Cozinhe a mandioca. Leve ao forno ' +
          'até dourar. Sirva com o queijo branco.',
      ],
      [
        'Sopa de mandioca com músculo e couve|mandioca:120 musculo:90 couve:30 cebola:30 ' +
          'azeite:8|Refogue a cebola no azeite. Junte o músculo e água e cozinhe na ' +
          'pressão. Junte a mandioca e cozinhe até amaciar. Junte a couve no fim.',
        'Pintado ensopado com mandioca|pintado:120 mandioca:120 tomate:80 cebola:40 ' +
          'azeite:8|Refogue a cebola e o tomate no azeite. Junte a mandioca e água e cozinhe. ' +
          'Junte o pintado no fim com coentro.',
        'Arroz carreteiro com legumes|arroz:100 musculo:90 cenoura:60 abobora:80 ' +
          'cebola:30 azeite:8|Refogue a cebola no azeite. Junte a carne já cozida e ' +
          'desfiada, a cenoura, a abóbora e um pouco de água. Cozinhe até amaciar. Junte ' +
          'o arroz já cozido.',
      ],
    ],
    se: [
      [
        'Pão francês com queijo minas e goiaba|paof:50 queijo:30 goiaba:150 leite:200|Abra o ' +
          'pão francês e recheie com o queijo. Sirva com a goiaba e café com leite.',
        'Mingau de fubá com queijo|polenta:200 leite:150 queijo:30|Leve a polenta ao fogo ' +
          'com o leite mexendo. Sirva com o queijo branco por cima.',
        'Cará com queijo e café com leite|cara:150 queijo:40 leite:150|Cozinhe o cará em ' +
          'água com pouco sal. Sirva com o queijo branco e café com leite.',
      ],
      [
        'Arroz, tutu e lombo|arroz:80 feijao:120 porco:90 couve:45 laranja:100 ' +
          'azeite:8|Bata o feijão e engrosse no fogo para o tutu. Grelhe o lombo no ' +
          'azeite até cozinhar por dentro. Refogue a couve. Sirva com arroz e laranja.',
        'Frango caipira com polenta e couve|coxa:120 polenta:200 couve:45 tomate:80 ' +
          'azeite:8|Doure o frango no azeite com alho. Junte o tomate e água e cozinhe. ' +
          'Refogue a couve. Sirva com a polenta.',
        'Picadinho mineiro com quiabo|musculo:100 quiabo:100 arroz:90 feijao:80 cebola:30 ' +
          'azeite:8|Cozinhe o músculo na pressão. Refogue a cebola e o quiabo no azeite. Junte ' +
          'a carne. Sirva com arroz e feijão.',
      ],
      [
        'Banana com goiaba e aveia|goiaba:150 banana:70 aveia:10|Pique a goiaba e a banana. ' +
          'Misture com a aveia.',
        'Polenta grelhada com queijo|polenta:120 queijo:30|Grelhe as fatias de polenta até ' +
          'dourar. Cubra com o queijo branco.',
        'Banana com queijo na chapa|banana:100 mussarela:20|Corte a banana ao meio. Doure na ' +
          'chapa. Cubra com a mussarela e canela.',
      ],
      [
        'Canjiquinha de fubá com lombo|polenta:250 porco:80 couve:45 cebola:30 ' +
          'azeite:8|Doure o lombo em cubos no azeite com a cebola até cozinhar por ' +
          'dentro. Junte a polenta e água. Junte a couve no fim.',
        'Caldo de feijão com couve e ovo|feijao:200 couve:45 ovo:50 cebola:30 azeite:8|Bata ' +
          'o feijão já cozido. Refogue a cebola no azeite e junte o caldo. Junte a couve. ' +
          'Sirva com o ovo cozido.',
        'Polenta com frango e quiabo|polenta:200 frango:90 quiabo:80 tomate:60 ' +
          'azeite:8|Doure o frango em cubos no azeite. Junte o tomate e o quiabo e ' +
          'cozinhe até amaciar. Sirva sobre a polenta.',
      ],
    ],
    s: [
      [
        'Polenta com queijo e ovo|polenta:150 queijo:30 ovo:50 azeite:4|Grelhe as fatias de ' +
          'polenta. Frite o ovo no azeite. Sirva com o queijo branco.',
        'Pão integral com ricota e maçã|pao:50 ricota:60 maca:130 leite:200|Passe a ricota ' +
          'no pão integral. Sirva com a maçã e café com leite.',
        'Iogurte com pinhão e maçã|iogurte:170 pinhao:40 maca:100|Cozinhe o pinhão na ' +
          'pressão. Descasque e pique o pinhão. Misture ao iogurte com a maçã.',
      ],
      [
        'Carreteiro de músculo com salada|arroz:110 musculo:100 tomate:80 cebola:40 ' +
          'salada:80 azeite:8|Cozinhe o músculo e desfie. Refogue a cebola e o tomate no ' +
          'azeite. Junte a carne e o arroz já cozido. Sirva com a salada.',
        'Arroz, feijão preto e carne com repolho|arroz:90 preto:100 carne:100 repolho:100 ' +
          'azeite:8|Grelhe o bife no azeite com alho. Refogue o repolho na mesma frigideira. ' +
          'Sirva com arroz e feijão preto.',
        'Frango com pinhão e arroz|coxa:120 pinhao:60 arroz:80 cebola:30 salada:60 ' +
          'azeite:8|Cozinhe o pinhão na pressão e descasque. Doure o frango no azeite ' +
          'com a cebola. Junte água e cozinhe até amaciar. Junte o pinhão. Sirva com ' +
          'arroz e salada.',
      ],
      [
        'Maçã com queijo|maca:130 queijo:30|Fatie a maçã e o queijo branco. Sirva junto com ' +
          'canela.',
        'Pinhão cozido com queijo|pinhao:60 queijo:30|Cozinhe o pinhão na pressão. Descasque ' +
          'e sirva com o queijo branco.',
        'Sagu de maçã com iogurte|maca:130 iogurte:100 aveia:10|Cozinhe a maçã picada com ' +
          'canela até amaciar. Sirva com o iogurte e a aveia.',
      ],
      [
        'Sopa de macarrão com frango e cenoura|macarrao:80 frango:90 cenoura:60 ' +
          'cebola:30 azeite:8|Refogue a cebola no azeite. Junte o frango e água e ' +
          'cozinhe. Desfie o frango. Junte o frango, a cenoura e a massa e cozinhe até ' +
          'amaciar.',
        'Sopa de pinhão com carne|pinhao:60 musculo:90 batata:100 cenoura:60 ' +
          'azeite:8|Cozinhe o pinhão na pressão e descasque. Cozinhe o músculo na ' +
          'pressão. Junte a batata, a cenoura e o pinhão. Cozinhe até amaciar e regue ' +
          'com o azeite.',
        'Polenta com lombo ao molho|polenta:250 porco:90 tomate:100 cebola:30 ' +
          'azeite:8|Doure o lombo no azeite com a cebola até cozinhar por dentro. Junte ' +
          'o tomate e faça um molho. Sirva sobre a polenta.',
      ],
    ],
  };
  for (const [r, blocos] of Object.entries(mais)) {
    blocos.forEach((linhas, i) => {
      window.REGIOES.menu[r][i] += '\n' + linhas.join('\n');
      window.RECEITAS.novas!.push(...linhas.map(l => l.split('|')[0]));
    });
  }
})();
