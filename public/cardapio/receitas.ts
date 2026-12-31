/* Receitas brasileiras baratas. Calorias e proteínas: TACO 4ª ed. (NEPA/UNICAMP, 2011), por peso pronto.
   Leite e azeite usam os valores do app (a TACO não publica a energia do leite fluido). Custos são estimativas. */
window.RECEITAS = {
  /* ingrediente: nome, kcal e proteína por 100 g, porção, gramas, custo em R$ da porção, popularidade */
  food: {
    coxa: ['Frango (coxa sem pele)', 167, 26.9, '2 coxas', 100, 2.4, 1],
    preto: ['Feijão preto', 77, 4.5, '1 concha', 100, 0.4, 1],
    fradinho: ['Feijão fradinho', 78, 5.1, '1 concha', 100, 0.5, 1],
    ricota: ['Ricota', 140, 12.6, '2 fatias', 60, 1.8, 2],
    abobrinha: ['Abobrinha', 15, 1.1, '1 xícara', 100, 0.6, 1],
    chuchu: ['Chuchu', 19, 0.4, '1 xícara', 100, 0.4, 1],
    repolho: ['Repolho', 17, 0.9, '1 xícara', 70, 0.3, 1],
    beterraba: ['Beterraba', 32, 1.3, '4 fatias', 80, 0.4, 1],
    vagem: ['Vagem', 25, 1.8, '1 xícara', 80, 0.9, 2],
    milho: ['Milho verde', 98, 3.2, '3 colheres de sopa', 60, 0.8, 1],
    pipoca: ['Milho de pipoca', 448, 9.9, '1 porção', 30, 0.5, 1],
    ervilha: ['Ervilha', 74, 4.6, '3 colheres de sopa', 60, 0.8, 1],
    cebola: ['Cebola', 39, 1.7, 'meia unidade', 50, 0.4, 1],
  },
  /* refeição: nome | ingrediente:gramas | preparo */
  menu: [
    [
      'Ovos mexidos com pão francês|ovo:100 paof:50 azeite:4|Bata os ovos com pouco sal. ' +
        'Mexa no azeite em fogo baixo. Recheie o pão francês com os ovos.',
      'Pão integral com 2 ovos e tomate|ovo:100 pao:50 tomate:80|Cozinhe os ovos em água ' +
        'por 10 minutos. Descasque e fatie os ovos e o tomate. Monte no pão integral. ' +
        'Tempere com orégano.',
      'Cuscuz com ovos e queijo branco|cuscuz:120 ovo:100 queijo:30 azeite:4|Hidrate o ' +
        'cuscuz com água e pouco sal. Cozinhe o cuscuz no vapor. Mexa os ovos no azeite. ' +
        'Sirva os ovos e o queijo branco sobre o cuscuz.',
      'Cuscuz com frango desfiado|cuscuz:120 frango:60 tomate:50 azeite:4|Hidrate o cuscuz ' +
        'com água e pouco sal. Cozinhe o cuscuz no vapor. Refogue o frango já cozido e ' +
        'desfiado com o tomate no azeite, com alho e cheiro-verde. Sirva o frango sobre o ' +
        'cuscuz.',
      'Cuscuz com leite|cuscuz:120 leite:200|Hidrate o cuscuz com água e pouco sal. ' +
        'Cozinhe o cuscuz no vapor. Aqueça o leite. Sirva o leite sobre o cuscuz em um prato ' +
        'fundo.',
      'Cuscuz com sardinha e tomate|cuscuz:120 sardinha:50 tomate:80|Hidrate o cuscuz com ' +
        'água. Cozinhe o cuscuz no vapor. Escorra o óleo da sardinha. Misture a sardinha com ' +
        'o tomate picado e cheiro-verde. Sirva sobre o cuscuz.',
      'Tapioca com ovo e queijo|tapioca:60 ovo:100 mussarela:20 azeite:4|Espalhe a goma de ' +
        'tapioca na frigideira quente. Mexa os ovos no azeite com pouco sal. Recheie a ' +
        'tapioca com os ovos e a mussarela.',
      'Tapioca com frango desfiado|tapioca:60 frango:80 tomate:50 azeite:4|Refogue o ' +
        'frango já cozido e desfiado com o tomate no azeite, com alho e cheiro-verde. ' +
        'Espalhe a goma de tapioca na frigideira quente. Recheie a tapioca com o frango.',
      'Mingau de aveia com banana|leite:250 aveia:40 banana:70|Misture a aveia no leite. ' +
        'Cozinhe mexendo por 3 minutos. Junte a banana em rodelas e canela.',
      'Vitamina de banana com aveia|leite:250 banana:70 aveia:30|Bata o leite, a banana e ' +
        'a aveia no liquidificador. Sirva gelada.',
      'Vitamina de mamão com aveia|leite:250 mamao:150 aveia:30|Tire as sementes do mamão. ' +
        'Bata o mamão, o leite e a aveia no liquidificador.',
      'Iogurte com aveia e banana|iogurte:170 aveia:30 banana:70|Fatie a banana. Misture o ' +
        'iogurte, a aveia e a banana em um pote.',
      'Iogurte com mamão e amendoim|iogurte:170 mamao:150 amendoim:15|Pique o mamão. Junte ' +
        'o iogurte. Cubra com a pasta de amendoim.',
      'Panqueca de banana e aveia|banana:70 ovo:100 aveia:30 azeite:4|Amasse a banana. ' +
        'Misture os ovos e a aveia. Doure os dois lados na frigideira com o azeite.',
      'Crepioca de queijo|ovo:100 tapioca:30 queijo:30 azeite:4|Bata os ovos com a goma de ' +
        'tapioca e pouco sal. Doure os dois lados na frigideira com o azeite. Recheie com o ' +
        'queijo branco.',
      'Pão integral com ricota e tomate|pao:50 ricota:60 tomate:80 leite:200|Amasse a ' +
        'ricota com orégano e pouco sal. Passe no pão integral. Cubra com o tomate fatiado. ' +
        'Sirva com o leite.',
      'Pão integral com frango e cenoura|pao:50 frango:60 cenoura:40|Desfie o frango já ' +
        'cozido. Rale a cenoura. Misture os dois com cheiro-verde. Recheie o pão integral.',
      'Batata-doce com ovos|doce:150 ovo:100 azeite:4|Cozinhe a batata-doce em água até ' +
        'amaciar. Frite os ovos no azeite com pouco sal. Sirva os ovos com a batata-doce.',
      'Mandioca com ovo mexido|mandioca:120 ovo:100 cebola:30 azeite:4|Cozinhe a mandioca ' +
        'em água com pouco sal. Refogue a cebola no azeite. Junte os ovos e mexa. Sirva com ' +
        'a mandioca.',
      'Misto quente integral|pao:50 mussarela:40 tomate:50|Fatie o tomate. Monte o pão ' +
        'integral com a mussarela e o tomate. Toste na frigideira até o queijo derreter.',
      'Cuscuz com feijão fradinho e ovo|cuscuz:100 fradinho:80 ovo:50 tomate:50 ' +
        'azeite:4|Hidrate o cuscuz com água. Cozinhe o cuscuz no vapor. Misture o feijão ' +
        'fradinho já cozido e o tomate picado. Frite o ovo no azeite. Cubra o cuscuz com o ' +
        'ovo.',
      'Mandioca com frango desfiado|mandioca:120 frango:80 cebola:30 azeite:4|Cozinhe a ' +
        'mandioca em água com pouco sal. Refogue a cebola no azeite. Junte o frango já ' +
        'cozido e desfiado, com cheiro-verde. Sirva com a mandioca.',
      'Banana com aveia e pasta de amendoim|banana:140 aveia:30 amendoim:20|Amasse as ' +
        'bananas. Misture a aveia. Cubra com a pasta de amendoim.',
      'Tofu mexido com cuscuz|tofu:150 cuscuz:120 tomate:60 azeite:4|Hidrate o cuscuz com ' +
        'água e pouco sal. Cozinhe o cuscuz no vapor. Esfarele o tofu e refogue no azeite ' +
        'com o tomate, alho e açafrão. Sirva o tofu sobre o cuscuz.',
      'Cuscuz com feijão fradinho e amendoim|cuscuz:120 fradinho:100 amendoim:20|Hidrate o ' +
        'cuscuz com água e pouco sal. Cozinhe o cuscuz no vapor. Misture o feijão fradinho ' +
        'já cozido. Regue com a pasta de amendoim.',
      'Mandioca com grão-de-bico e tomate|mandioca:120 grao:100 tomate:60 azeite:4|Cozinhe ' +
        'a mandioca em água com pouco sal. Refogue o tomate no azeite com alho. Junte o ' +
        'grão-de-bico já cozido e cheiro-verde. Sirva com a mandioca.',
      'Batata-doce com tofu|doce:150 tofu:150 azeite:4|Cozinhe a batata-doce em água até ' +
        'amaciar. Doure fatias de tofu no azeite com alho e pouco sal. Sirva o tofu com a ' +
        'batata-doce.',
    ].join('\n'),
    [
      'Arroz, feijão e coxa de frango|arroz:100 feijao:100 coxa:120 salada:50 azeite:8 ' +
        'cebola:30|Tempere a coxa com pouco sal, alho e colorau. Doure no azeite. Junte a ' +
        'cebola e refogue. Junte água, tampe e cozinhe por 30 minutos. Sirva com arroz, ' +
        'feijão e salada.',
      'Arroz, feijão e frango grelhado|arroz:100 feijao:100 frango:120 tomate:80 ' +
        'azeite:4|Tempere o frango com limão, alho e pouco sal. Grelhe no azeite por 4 ' +
        'minutos de cada lado. Fatie o tomate. Sirva com arroz, feijão e tomate.',
      'Arroz integral, feijão e frango|integral:100 feijao:100 frango:120 brocolis:80 ' +
        'azeite:4|Tempere o frango com limão, alho e pouco sal. Grelhe no azeite. Cozinhe o ' +
        'brócolis no vapor por 5 minutos. Sirva com arroz integral e feijão.',
      'Frango ensopado com batata|coxa:130 batata:130 arroz:80 cebola:30 cenoura:60 ' +
        'azeite:8|Tempere o frango com pouco sal, alho e colorau e doure no azeite. ' +
        'Junte a cebola e refogue. Junte a batata, a cenoura e a água. Cozinhe com a ' +
        'panela semitampada até amaciar. Finalize com cheiro-verde. Sirva com arroz.',
      'Strogonoff leve de frango|frango:120 iogurte:80 tomate:80 arroz:100 azeite:8 ' +
        'cebola:30|Corte o frango em cubos e tempere com alho e pouco sal. Doure no azeite. ' +
        'Junte a cebola e o tomate e refogue. Desligue o fogo e misture o iogurte. Sirva com ' +
        'arroz.',
      'Galinhada com legumes|arroz:130 coxa:120 cenoura:60 ervilha:40 azeite:8 ' +
        'cebola:30|Tempere a coxa com alho, colorau e pouco sal. Doure no azeite. Junte a ' +
        'cebola e refogue. Junte o arroz cru, a cenoura, a ervilha e água. Cozinhe tampado ' +
        'até secar. Finalize com cheiro-verde.',
      'Escondidinho de frango|mandioca:150 frango:100 queijo:30 tomate:50 azeite:8 ' +
        'cebola:30|Cozinhe a mandioca em água com pouco sal e amasse. Refogue a cebola e o ' +
        'tomate no azeite. Junte o frango já cozido e desfiado, com cheiro-verde. Cubra com ' +
        'o purê e o queijo branco. Asse até dourar.',
      'Arroz, feijão e carne moída com abobrinha|arroz:100 feijao:100 moida:100 ' +
        'abobrinha:100 azeite:8 cebola:30|Refogue a cebola e o alho no azeite. Junte a carne ' +
        'moída e doure. Junte a abobrinha em cubos e pouco sal. Sirva com arroz e feijão.',
      'Arroz, feijão e bife com cebola|arroz:100 feijao:100 carne:100 cebola:50 salada:50 ' +
        'azeite:8|Tempere o bife com alho e pouco sal. Sele no azeite em frigideira quente. ' +
        'Refogue a cebola na mesma frigideira. Sirva com arroz, feijão e salada.',
      'Picadinho com legumes|carne:100 batata:100 cenoura:60 arroz:80 feijao:80 azeite:8 ' +
        'cebola:30|Doure a carne em cubos no azeite. Junte a cebola e o alho e refogue. ' +
        'Junte a batata, a cenoura, água e pouco sal. Cozinhe na pressão até amaciar. Sirva ' +
        'com arroz e feijão.',
      'Macarrão com carne moída e tomate|macarrao:160 moida:100 tomate:100 cebola:30 ' +
        'azeite:8|Cozinhe o macarrão em água com pouco sal. Refogue a cebola e o alho no ' +
        'azeite. Junte a carne moída e doure. Junte o tomate e cozinhe até virar molho. ' +
        'Misture ao macarrão.',
      'Macarrão com frango e brócolis|macarrao:160 frango:100 brocolis:80 azeite:8|Cozinhe ' +
        'o macarrão em água com pouco sal. Doure o frango em cubos no azeite com alho. Junte ' +
        'o brócolis e salteie. Misture ao macarrão.',
      'Macarrão com sardinha|macarrao:160 sardinha:60 tomate:120 cebola:30 ' +
        'azeite:4|Cozinhe o macarrão em água. Refogue a cebola e o tomate no azeite. Junte a ' +
        'sardinha escorrida e cheiro-verde. Misture ao macarrão.',
      'Arroz, feijão e lombo assado|arroz:100 feijao:100 porco:100 couve:45 ' +
        'azeite:8|Tempere o lombo com alho, limão e pouco sal. Asse por 40 minutos. Refogue ' +
        'a couve no azeite. Sirva com arroz e feijão.',
      'Arroz, feijão e peixe assado|arroz:100 feijao:100 peixe:140 salada:80 azeite:8 ' +
        'cebola:30|Tempere o peixe com limão, alho e pouco sal. Cubra com a cebola e regue ' +
        'com o azeite. Asse por 20 minutos. Sirva com arroz, feijão e salada.',
      'Moqueca simples de peixe|peixe:150 tomate:100 cebola:50 arroz:100 azeite:8|Tempere ' +
        'o peixe com limão, alho e pouco sal. Faça camadas de cebola, tomate e peixe na ' +
        'panela. Regue com o azeite. Tampe e cozinhe por 15 minutos. Finalize com coentro. ' +
        'Sirva com arroz.',
      'Arroz, feijão preto, ovo e couve|arroz:100 preto:120 ovo:100 couve:45 laranja:140 ' +
        'azeite:8|Cozinhe o feijão preto na pressão com louro. Frite os ovos no azeite. ' +
        'Refogue a couve com alho. Sirva com arroz e a laranja.',
      'Baião de dois|arroz:100 fradinho:120 queijo:40 ovo:50 cebola:30 azeite:8|Refogue a ' +
        'cebola e o alho no azeite. Junte o arroz e o feijão fradinho já cozidos. Junte o ' +
        'queijo branco em cubos. Mexa o ovo à parte e misture. Finalize com cheiro-verde.',
      'Salada de feijão fradinho com atum|fradinho:150 atum:80 tomate:80 cebola:30 ' +
        'azeite:8|Pique o tomate e a cebola. Misture o feijão fradinho já cozido e o atum ' +
        'escorrido. Tempere com azeite, limão e cheiro-verde.',
      'Salada de grão-de-bico com frango|grao:100 frango:80 tomate:80 cenoura:60 ' +
        'azeite:8|Desfie o frango já cozido. Rale a cenoura e pique o tomate. Misture o ' +
        'grão-de-bico já cozido. Tempere com azeite, limão e pouco sal.',
      'Salada de lentilha com ovo|lentilha:150 ovo:100 tomate:80 cenoura:60 ' +
        'azeite:8|Cozinhe a lentilha em água por 20 minutos. Cozinhe os ovos por 10 ' +
        'minutos. Rale a cenoura e pique o tomate. Misture tudo. Tempere com azeite, ' +
        'limão e pouco sal.',
      'Arroz com lentilha e cebola|arroz:100 lentilha:150 cebola:60 salada:80 ' +
        'azeite:8|Cozinhe a lentilha em água. Doure a cebola no azeite. Misture o arroz já ' +
        'cozido e a lentilha à cebola. Sirva com salada.',
      'Grão-de-bico ensopado com abóbora|grao:120 abobora:120 arroz:80 couve:45 azeite:8 ' +
        'cebola:30|Cozinhe o grão-de-bico na pressão. Refogue a cebola e o alho no azeite. ' +
        'Junte a abóbora e o grão e cozinhe até a abóbora amaciar. Junte a couve e pouco ' +
        'sal. Sirva com arroz.',
      'Tofu refogado com arroz e feijão|tofu:200 arroz:100 feijao:100 cenoura:60 ' +
        'azeite:8|Corte o tofu em cubos. Doure no azeite com alho e pouco sal. Junte a ' +
        'cenoura ralada e refogue. Sirva com arroz e feijão.',
      'Feijoada de legumes|preto:180 abobora:100 cenoura:60 couve:45 arroz:100 azeite:8 ' +
        'cebola:30|Cozinhe o feijão preto na pressão com louro. Refogue a cebola e o alho no ' +
        'azeite. Junte o feijão, a abóbora e a cenoura. Cozinhe até amaciar. Junte a couve e ' +
        'cheiro-verde. Sirva com arroz.',
      'Purê de batata com carne moída|batata:200 leite:50 moida:110 salada:80 azeite:8 ' +
        'cebola:30|Cozinhe a batata em água e amasse com o leite e pouco sal. Refogue a ' +
        'cebola no azeite. Junte a carne moída e doure. Sirva a carne sobre o purê, com ' +
        'salada.',
      'Carne de porco com mandioca|porco:100 mandioca:120 feijao:80 salada:80 ' +
        'azeite:8|Tempere o porco com alho, limão e pouco sal. Doure no azeite até cozinhar ' +
        'por dentro. Cozinhe a mandioca em água. Sirva com feijão e salada.',
      'Fritada de legumes com arroz|ovo:150 abobrinha:80 tomate:80 arroz:80 feijao:80 ' +
        'azeite:8|Pique a abobrinha e o tomate. Bata os ovos com os legumes e pouco sal. ' +
        'Doure no azeite com a frigideira tampada. Sirva com arroz e feijão.',
      'Arroz, feijão, omelete de ricota|arroz:80 feijao:100 ovo:100 ricota:40 salada:50 ' +
        'azeite:8|Bata os ovos com pouco sal. Doure no azeite. Recheie com a ricota amassada ' +
        'com orégano. Sirva com arroz, feijão e salada.',
      'Frango ensopado com chuchu|coxa:120 chuchu:120 arroz:100 feijao:80 azeite:8 ' +
        'cebola:30|Tempere o frango com pouco sal, alho e colorau e doure no azeite. Junte a ' +
        'cebola e refogue. Junte o chuchu e um pouco de água. Cozinhe com a panela ' +
        'semitampada até amaciar. Finalize com cheiro-verde. Sirva com arroz e feijão.',
      'Vagem com carne e arroz|carne:80 vagem:80 arroz:100 feijao:100 azeite:8|Tempere a ' +
        'carne em tiras com alho e pouco sal. Doure no azeite. Cozinhe a vagem em água. ' +
        'Junte a vagem à carne e refogue. Sirva com arroz e feijão.',
      'Arroz, feijão, tofu e couve|arroz:100 feijao:120 tofu:150 couve:45 azeite:8|Doure o ' +
        'tofu em cubos no azeite com alho e pouco sal. Refogue a couve. Sirva com arroz e ' +
        'feijão.',
      'Arroz integral, lentilha e tofu|integral:100 lentilha:150 tofu:120 cenoura:60 ' +
        'azeite:8|Cozinhe a lentilha e a cenoura em água. Doure o tofu no azeite com alho e ' +
        'pouco sal. Misture o tofu à lentilha. Sirva com arroz integral.',
      'Arroz, feijão preto e grão-de-bico|arroz:100 preto:120 grao:100 salada:60 ' +
        'azeite:8|Tempere o grão-de-bico já cozido com azeite, limão e pouco sal. Sirva o ' +
        'grão sobre a salada, com arroz e feijão preto.',
    ].join('\n'),
    [
      'Sanduíche de frango e cenoura|pao:50 frango:60 cenoura:40 iogurte:30|Desfie o ' +
        'frango já cozido. Rale a cenoura. Misture os dois com o iogurte e cheiro-verde. ' +
        'Recheie o pão integral.',
      'Sanduíche de atum|pao:50 atum:50 tomate:50 iogurte:30|Escorra o atum. Misture com o ' +
        'iogurte e orégano. Monte o pão integral com o atum e o tomate fatiado.',
      'Sanduíche de ovo|pao:50 ovo:50 iogurte:30 salada:30|Cozinhe o ovo por 10 minutos. ' +
        'Amasse o ovo com o iogurte e pouco sal. Monte o pão integral com o ovo e a salada.',
      'Dois ovos cozidos|ovo:100|Cozinhe os ovos em água por 10 minutos. Descasque e leve ' +
        'na marmita.',
      'Ovo cozido e banana|ovo:50 banana:70|Cozinhe o ovo em água por 10 minutos. ' +
        'Descasque e sirva com a banana.',
      'Iogurte com aveia|iogurte:170 aveia:30|Misture o iogurte e a aveia. Leve à ' +
        'geladeira se quiser.',
      'Iogurte com morango|iogurte:170 morango:100|Lave e pique os morangos. Misture ao ' +
        'iogurte.',
      'Vitamina de maçã|leite:250 maca:130|Pique a maçã sem as sementes. Bata com o leite ' +
        'no liquidificador.',
      'Leite com banana|leite:250 banana:70|Bata o leite com a banana no liquidificador.',
      'Banana com pasta de amendoim|banana:70 amendoim:20|Fatie a banana. Passe a pasta de ' +
        'amendoim.',
      'Maçã com pasta de amendoim|maca:130 amendoim:20|Fatie a maçã. Passe a pasta de ' +
        'amendoim.',
      'Creme de ricota com cenoura|ricota:80 cenoura:80 iogurte:40|Bata a ricota com o ' +
        'iogurte e orégano. Corte a cenoura em palitos. Sirva os palitos com o creme.',
      'Grão-de-bico crocante e laranja|grao:80 laranja:140 azeite:4|Seque o grão-de-bico ' +
        'já cozido. Misture o azeite, páprica e pouco sal. Asse até ficar crocante. Sirva ' +
        'com a laranja.',
      'Pastinha de grão-de-bico no pão|grao:60 pao:50 azeite:4|Amasse o grão-de-bico já ' +
        'cozido com limão, alho, azeite e pouco sal. Passe no pão integral.',
      'Mamão com aveia|mamao:200 aveia:20|Tire as sementes do mamão. Polvilhe a aveia.',
      'Frutas com castanhas|maca:130 banana:70 castanha:15|Pique a maçã, a banana e as ' +
        'castanhas. Misture em um pote.',
      'Milho verde e tomate|milho:100 tomate:80|Aqueça o milho. Pique o tomate. Misture ' +
        'com orégano.',
      'Queijo branco com tomate|queijo:60 tomate:120|Fatie o queijo branco e o tomate. ' +
        'Tempere com orégano.',
      'Batata-doce com queijo|doce:120 queijo:40|Cozinhe a batata-doce em água até ' +
        'amaciar. Cubra com o queijo branco.',
      'Crepioca de frango|ovo:50 tapioca:30 frango:60 azeite:4|Bata o ovo com a goma de ' +
        'tapioca e pouco sal. Doure os dois lados na frigideira com o azeite. Recheie com o ' +
        'frango já cozido e desfiado.',
      'Grão-de-bico assado com castanha|grao:100 castanha:15 azeite:4|Seque o grão-de-bico ' +
        'já cozido. Misture o azeite e pouco sal. Asse até ficar crocante. Misture a ' +
        'castanha.',
      'Tofu grelhado com tomate|tofu:200 tomate:100 azeite:4|Fatie o tofu. Grelhe no ' +
        'azeite com alho e pouco sal. Sirva com o tomate e orégano.',
      'Banana com amendoim e castanha|banana:70 amendoim:20 castanha:15|Fatie a banana. ' +
        'Cubra com a pasta de amendoim e a castanha picada.',
    ].join('\n'),
    [
      'Sopa de frango com legumes|coxa:100 batata:100 cenoura:60 chuchu:80 azeite:8 ' +
        'cebola:30|Tempere o frango com alho e pouco sal e doure no azeite. Junte a cebola e ' +
        'refogue. Junte a batata, a cenoura, o chuchu e água. Cozinhe por 30 minutos. Desfie ' +
        'o frango e volte à panela. Finalize com cheiro-verde.',
      'Canja de galinha|frango:100 arroz:80 cenoura:60 cebola:30 azeite:8|Refogue a cebola ' +
        'e o alho no azeite. Junte o frango, água e pouco sal e cozinhe. Desfie o frango. ' +
        'Junte o arroz e a cenoura e cozinhe até amaciar. Finalize com cheiro-verde.',
      'Sopa de feijão com macarrão|feijao:150 macarrao:60 couve:45 ovo:50 azeite:8 ' +
        'cebola:30|Bata o feijão já cozido com água. Refogue a cebola e o alho no azeite. ' +
        'Junte o caldo de feijão, o macarrão e a couve e cozinhe. Cozinhe o ovo à parte e ' +
        'sirva por cima.',
      'Sopa de lentilha com frango|lentilha:120 frango:70 cenoura:60 abobora:80 azeite:8 ' +
        'cebola:30|Refogue a cebola e o alho no azeite. Junte a lentilha, a cenoura, a ' +
        'abóbora, água e pouco sal. Cozinhe até amaciar. Junte o frango já cozido e ' +
        'desfiado. Finalize com cheiro-verde.',
      'Caldo verde com frango|batata:150 couve:60 frango:100 cebola:30 azeite:8|Cozinhe a ' +
        'batata em água e bata no liquidificador. Refogue a cebola e o alho no azeite. Junte ' +
        'o caldo de batata, o frango já cozido e desfiado e a couve fina. Cozinhe por 5 ' +
        'minutos.',
      'Creme de abóbora com frango|abobora:200 frango:100 cebola:30 leite:50 ' +
        'azeite:8|Refogue a cebola no azeite. Junte a abóbora e água e cozinhe até amaciar. ' +
        'Bata com o leite e pouco sal. Misture o frango já cozido e desfiado. Finalize com ' +
        'cheiro-verde.',
      'Caldo de mandioca com carne|mandioca:120 carne:90 tomate:80 cebola:30 ' +
        'azeite:8|Doure a carne em cubos no azeite. Junte a cebola, o tomate e alho e ' +
        'refogue. Junte a mandioca, água e pouco sal. Cozinhe na pressão. Amasse parte da ' +
        'mandioca. Finalize com cheiro-verde.',
      'Sopa de carne moída e repolho|moida:100 repolho:100 batata:100 tomate:80 azeite:8 ' +
        'cebola:30|Refogue a cebola e o alho no azeite. Junte a carne moída e doure. Junte a ' +
        'batata, o tomate, o repolho, água e pouco sal. Cozinhe até amaciar.',
      'Sopa de grão-de-bico|grao:120 cenoura:60 abobrinha:100 cebola:30 azeite:8|Cozinhe o ' +
        'grão-de-bico na pressão. Refogue a cebola e o alho no azeite. Junte a cenoura, a ' +
        'abobrinha, o grão, água e pouco sal. Cozinhe até amaciar.',
      'Omelete de forno com legumes|ovo:150 abobrinha:80 tomate:60 queijo:30 ' +
        'azeite:4|Pique a abobrinha e o tomate. Bata os ovos com os legumes e o queijo ' +
        'branco. Unte a forma com o azeite. Asse por 25 minutos.',
      'Omelete com batata-doce|ovo:150 doce:100 salada:80 azeite:8|Cozinhe a batata-doce ' +
        'em água. Bata os ovos com pouco sal. Doure a omelete no azeite. Sirva com a ' +
        'batata-doce e a salada.',
      'Ovos ao molho com pão|ovo:100 tomate:150 cebola:30 paof:50 azeite:8|Refogue a ' +
        'cebola no azeite. Junte o tomate, alho e orégano e faça um molho. Quebre os ovos ' +
        'sobre o molho e tampe até firmar. Sirva com o pão francês.',
      'Frango grelhado com salada e batata|frango:120 batata:130 salada:80 beterraba:80 ' +
        'azeite:8|Tempere o frango com limão, alho e pouco sal. Cozinhe a batata e a ' +
        'beterraba em água. Grelhe o frango no azeite. Sirva com a batata, a beterraba e a ' +
        'salada.',
      'Frango com repolho refogado|coxa:130 repolho:140 arroz:80 azeite:8 ' +
        'cebola:30|Tempere o frango com alho, colorau e pouco sal e doure no azeite. Junte a ' +
        'cebola e refogue. Junte água e cozinhe até amaciar. Refogue o repolho rapidamente. ' +
        'Sirva com arroz.',
      'Sobras de arroz com frango e milho|arroz:100 frango:100 milho:60 tomate:60 azeite:8 ' +
        'cebola:30|Refogue a cebola no azeite. Junte o frango já cozido e desfiado, o milho ' +
        'e o tomate. Junte o arroz já cozido e salteie. Finalize com cheiro-verde.',
      'Panqueca de aveia com carne|aveia:30 ovo:50 leite:80 moida:80 tomate:80 azeite:8 ' +
        'cebola:30|Bata a aveia, o ovo e o leite. Doure a massa em um fio de azeite. Refogue ' +
        'a cebola, a carne moída e o tomate no azeite. Recheie a panqueca.',
      'Peixe com purê de abóbora|peixe:140 abobora:200 vagem:80 azeite:8|Tempere o peixe ' +
        'com limão, alho e pouco sal. Asse regado com o azeite. Cozinhe a abóbora em água e ' +
        'amasse. Cozinhe a vagem. Sirva o peixe com o purê e a vagem.',
      'Peixe ensopado com batata|peixe:140 batata:150 tomate:80 cebola:40 azeite:8|Tempere ' +
        'o peixe com limão, alho e pouco sal. Refogue a cebola e o tomate no azeite. Junte a ' +
        'batata e água e cozinhe até quase amaciar. Junte o peixe e cozinhe por 10 minutos. ' +
        'Finalize com cheiro-verde.',
      'Sardinha assada com mandioca|sardinha:80 mandioca:120 salada:80 azeite:4|Cozinhe a ' +
        'mandioca em água. Ponha a sardinha em uma forma com o azeite e limão. Asse até ' +
        'dourar. Sirva com a mandioca e a salada.',
      'Cuscuz com carne moída|cuscuz:150 moida:100 tomate:80 cebola:30 azeite:8|Hidrate o ' +
        'cuscuz com água e cozinhe no vapor. Refogue a cebola e o alho no azeite. Junte a ' +
        'carne moída e o tomate e doure. Sirva a carne sobre o cuscuz.',
      'Lombo com abobrinha e arroz|porco:100 abobrinha:120 arroz:80 tomate:60 azeite:8 ' +
        'cebola:30|Tempere o lombo com alho, limão e pouco sal. Grelhe no azeite até ' +
        'cozinhar por dentro. Refogue a cebola, a abobrinha e o tomate. Sirva com arroz.',
      'Carne com legumes no vapor|carne:100 brocolis:100 cenoura:80 batata:100 ' +
        'azeite:4|Cozinhe o brócolis, a cenoura e a batata no vapor. Tempere a carne com ' +
        'alho e pouco sal. Grelhe a carne no azeite. Sirva com os legumes.',
      'Feijão fradinho com ovo e couve|fradinho:150 ovo:100 couve:45 tomate:60 ' +
        'azeite:8|Refogue a couve no azeite com alho. Junte o feijão fradinho já cozido ' +
        'e o tomate. Frite os ovos à parte. Sirva os ovos por cima.',
      'Lentilha refogada com ovo|lentilha:180 ovo:100 tomate:80 cebola:30 ' +
        'azeite:8|Cozinhe a lentilha em água. Refogue a cebola e o tomate no azeite. ' +
        'Junte a lentilha e pouco sal. Cozinhe os ovos por 10 minutos e sirva junto.',
      'Tofu mexido com legumes|tofu:200 tomate:80 cenoura:60 doce:100 azeite:4|Cozinhe a ' +
        'batata-doce em água. Esfarele o tofu. Refogue no azeite com o tomate, a cenoura e ' +
        'açafrão. Sirva com a batata-doce.',
      'Grão-de-bico com tomate e arroz|grao:120 tomate:120 cebola:40 arroz:80 ' +
        'azeite:8|Refogue a cebola e o alho no azeite. Junte o tomate e faça um molho. Junte ' +
        'o grão-de-bico já cozido e cozinhe por 10 minutos. Sirva com arroz.',
      'Macarrão ao alho com frango e abobrinha|macarrao:120 frango:100 abobrinha:120 ' +
        'azeite:4|Cozinhe o macarrão em água com pouco sal. Doure o alho no azeite. Junte o ' +
        'frango e a abobrinha em tiras e refogue. Misture o macarrão.',
      'Sopa de lentilha com tofu|lentilha:150 tofu:120 cenoura:60 abobora:100 azeite:8 ' +
        'cebola:30|Refogue a cebola e o alho no azeite. Junte a lentilha, a cenoura, a ' +
        'abóbora, água e pouco sal. Cozinhe até amaciar. Junte o tofu em cubos. Finalize com ' +
        'cheiro-verde.',
      'Feijão fradinho com tofu e arroz|fradinho:130 tofu:120 arroz:80 tomate:80 ' +
        'azeite:8|Doure o tofu em cubos no azeite com alho. Junte o tomate e refogue. ' +
        'Misture o feijão fradinho já cozido. Sirva com arroz.',
      'Grão-de-bico com mandioca e couve|grao:130 mandioca:100 couve:45 azeite:8|Cozinhe a ' +
        'mandioca em água com pouco sal. Refogue a couve no azeite com alho. Junte o ' +
        'grão-de-bico já cozido. Sirva com a mandioca.',
    ].join('\n'),
  ],
};

/* Receitas de outro arquivo: a refeição (0 a 3) e as linhas. */
window.RECEITAS.acrescentar = function (i: number, linhas: string[]) {
  this.menu[i] += '\n' + linhas.join('\n');
  (this.novas ??= []).push(...linhas.map(l => l.split('|')[0]));
};

/* Junta as receitas ao cardápio: kcal, proteína e etiquetas saem dos ingredientes. */
window.RECEITAS.juntar = function (
  FOOD: TabelaAlimentos,
  CP: Record<string, number[]>,
  MENU: Cardapio,
) {
  const CARNE = 'frango coxa carne moida porco linguica peixe atum sardinha pintado musculo'.split(
    ' ',
  );
  const LACTE = 'queijo mussarela ricota leite iogurte whey'.split(' ');
  const GLUTEN = ['paof', 'pao', 'macarrao', 'aveia'];
  const AMIDO = [
    'arroz',
    'integral',
    'macarrao',
    'batata',
    'mandioca',
    'cuscuz',
    'doce',
    'cara',
    'polenta',
    'pinhao',
  ];
  const SALGADO = [
    'linguica',
    'sardinha',
    'atum',
    'mussarela',
    'milho',
    'ervilha',
    'polenta',
    'tucupi',
  ];
  const regioes = window.REGIOES;
  for (const [k, v] of Object.entries<AlimentoNovo>({ ...this.food, ...regioes?.food })) {
    const [nome, kcal, prot, porcao, gramas, custo, pop] = v;
    FOOD[k] = [nome, kcal, prot, porcao, gramas];
    CP[k] = [custo, pop];
  }
  CP.azeite ??= [0.3, 1];
  const receita = (linha: string): Prato => {
    const [nome, ing, preparo] = linha.split('|');
    const q = ing.split(' ').map((x): Porcao => {
      const [k, g] = x.split(':');
      return [k, +g];
    });
    const f = q.map(x => x[0]);
    const tem = (lista: string[]) => f.some(k => lista.includes(k));
    const soma = (j: 1 | 2) => q.reduce((s, [k, g]) => s + (FOOD[k][j] * g) / 100, 0);
    const kcal = Math.round(soma(1) / 10) * 10;
    const prot = Math.round(soma(2));
    const amido = q.reduce((s, [k, g]) => s + (AMIDO.includes(k) ? g : 0), 0);
    const FRUTA = [
      'banana',
      'maca',
      'laranja',
      'mamao',
      'manga',
      'morango',
      'goiaba',
      'caju',
      'cupuacu',
      'acai',
    ];
    const fruta = q.reduce((s, [k, g]) => s + (FRUTA.includes(k) ? g : 0), 0);
    const animal = tem(CARNE) || tem(LACTE) || f.includes('ovo');
    const etiquetas = [
      tem(CARNE) ? '' : 'v',
      animal ? '' : 'e',
      tem(GLUTEN) ? '' : 'g',
      tem(LACTE) ? '' : 'l',
      !tem(['paof', 'tapioca']) && amido <= 150 && fruta <= 100 ? 'd' : '',
      tem(SALGADO) ? '' : 'h',
      kcal <= 450 && prot >= 10 ? 's' : '',
    ].join('');
    return [nome, kcal, prot, etiquetas, f.join(' '), Object.fromEntries(q), preparo];
  };
  const ler = (bloco: string) => bloco.split('\n').map(receita);
  this.menu.forEach((bloco, i) => MENU[i][1].push(...ler(bloco)));
  /* o 8º campo marca a região ou a semana temática do prato */
  const marcados = { ...regioes?.menu, ...this.temas };
  for (const [r, blocos] of Object.entries<string[]>(marcados)) {
    blocos.forEach((bloco, i) => {
      if (bloco) MENU[i][1].push(...ler(bloco).map((x): Prato => [...x, r]));
    });
  }
};
