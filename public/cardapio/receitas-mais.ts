/* Mais receitas do dia a dia, no mesmo formato de receitas.js:
   nome | ingrediente:gramas | preparo */
(() => {
  /* café da manhã, almoço, lanche, jantar */
  const mais = [
    [
      'Pão francês com queijo quente|paof:50 queijo:40|Fatie o queijo branco. Abra o pão ' +
        'francês e recheie. Toste na frigideira até aquecer.',
      'Pão francês com ricota e cenoura|paof:50 ricota:60 cenoura:40|Rale a cenoura. Amasse ' +
        'a ricota com orégano e pouco sal. Misture os dois. Recheie o pão francês.',
      'Pão francês com frango e tomate|paof:50 frango:60 tomate:60|Desfie o frango já ' +
        'cozido. Pique o tomate. Misture com cheiro-verde. Recheie o pão francês.',
      'Pão integral com mussarela e laranja|pao:50 mussarela:40 laranja:140|Toste o pão ' +
        'integral com a mussarela. Sirva com a laranja.',
      'Pão integral com atum e cebola|pao:50 atum:50 cebola:20 tomate:50|Escorra o atum. ' +
        'Pique a cebola bem fina. Misture os dois. Monte no pão integral com o tomate fatiado.',
      'Pão integral com sardinha|pao:50 sardinha:50 tomate:60|Escorra o óleo da sardinha. ' +
        'Amasse a sardinha com limão e cheiro-verde. Passe no pão integral. Cubra com o tomate.',
      'Pão integral com ovo frito e tomate|pao:50 ovo:50 tomate:60 azeite:4|Frite o ovo no ' +
        'azeite em fogo baixo. Fatie o tomate. Monte o pão integral com o ovo e o tomate.',
      'Pão integral com omelete de couve|pao:50 ovo:100 couve:30 azeite:4|Pique a couve bem ' +
        'fina. Bata os ovos com a couve e pouco sal. Doure no azeite. Recheie o pão integral ' +
        'com a omelete.',
      'Rabanada de forno|pao:50 ovo:50 leite:80 banana:70|Bata o ovo com o leite e canela. ' +
        'Molhe o pão integral. Asse até dourar. Sirva com a banana fatiada.',
      'Cuscuz com queijo e tomate|cuscuz:120 queijo:40 tomate:60|Hidrate o cuscuz com água e ' +
        'pouco sal. Cozinhe o cuscuz no vapor. Sirva com o queijo branco em cubos e o tomate ' +
        'picado.',
      'Cuscuz com carne moída no café|cuscuz:120 moida:60 cebola:30 azeite:4|Hidrate o ' +
        'cuscuz e cozinhe no vapor. Refogue a cebola no azeite. Junte a carne moída e doure. ' +
        'Sirva sobre o cuscuz.',
      'Cuscuz com ovo e couve|cuscuz:120 ovo:100 couve:40 azeite:4|Hidrate o cuscuz e ' +
        'cozinhe no vapor. Refogue a couve no azeite. Junte os ovos e mexa. Sirva com o cuscuz.',
      'Cuscuz com banana e leite|cuscuz:100 banana:70 leite:150|Hidrate o cuscuz e cozinhe ' +
        'no vapor. Aqueça o leite. Sirva o leite sobre o cuscuz com a banana em rodelas e ' +
        'canela.',
      'Cuscuz doce com mamão e iogurte|cuscuz:100 mamao:150 iogurte:100|Hidrate o cuscuz e ' +
        'cozinhe no vapor. Deixe amornar. Sirva com o mamão picado e o iogurte.',
      'Tapioca com queijo e tomate|tapioca:60 queijo:40 tomate:60|Espalhe a goma de tapioca ' +
        'na frigideira quente. Recheie com o queijo branco e o tomate. Dobre a tapioca e sirva ' +
        'com orégano.',
      'Tapioca com ricota e morango|tapioca:60 ricota:60 morango:100|Espalhe a goma de ' +
        'tapioca na frigideira quente. Recheie com a ricota e o morango fatiado. Dobre a ' +
        'tapioca.',
      'Tapioca com sardinha|tapioca:60 sardinha:50 tomate:50|Escorra o óleo da sardinha. ' +
        'Misture a sardinha com o tomate picado. Espalhe a goma de tapioca na frigideira ' +
        'quente. Recheie a tapioca.',
      'Tapioca com carne desfiada|tapioca:60 musculo:60 cebola:30 azeite:4|Refogue a cebola ' +
        'no azeite. Junte a carne já cozida e desfiada. Espalhe a goma de tapioca na ' +
        'frigideira quente. Recheie a tapioca.',
      'Crepioca de banana|ovo:100 tapioca:30 banana:70 azeite:4|Bata os ovos com a goma de ' +
        'tapioca. Doure os dois lados no azeite. Recheie com a banana fatiada e canela.',
      'Crepioca de atum|ovo:50 tapioca:30 atum:60 azeite:4|Bata o ovo com a goma de tapioca ' +
        'e pouco sal. Doure os dois lados no azeite. Recheie com o atum escorrido.',
      'Panqueca de aveia com maçã|aveia:40 ovo:50 leite:80 maca:100 azeite:4|Rale a maçã. ' +
        'Misture a aveia, o ovo, o leite e a maçã. Doure os dois lados no azeite.',
      'Mingau de aveia com morango|leite:250 aveia:40 morango:100|Misture a aveia no leite. ' +
        'Cozinhe mexendo por 3 minutos. Cubra com o morango picado.',
      'Mingau de aveia com amendoim|leite:250 aveia:40 amendoim:15|Misture a aveia no leite. ' +
        'Cozinhe mexendo por 3 minutos. Junte a pasta de amendoim e canela.',
      'Vitamina de morango com aveia|leite:250 morango:120 aveia:30|Lave os morangos. Bata o ' +
        'morango, o leite e a aveia no liquidificador.',
      'Vitamina de manga com iogurte|manga:120 iogurte:170 aveia:30|Pique a manga. Bata a ' +
        'manga, o iogurte e a aveia no liquidificador.',
      'Vitamina de banana com amendoim|leite:250 banana:70 amendoim:15|Bata o leite, a ' +
        'banana e a pasta de amendoim no liquidificador. Sirva na hora.',
      'Iogurte com manga e aveia|iogurte:170 manga:120 aveia:30|Pique a manga. Misture o ' +
        'iogurte e a aveia. Cubra com a manga.',
      'Iogurte com maçã e castanha|iogurte:170 maca:130 castanha:15|Pique a maçã e a ' +
        'castanha. Misture ao iogurte com canela.',
      'Ovos mexidos com tomate e batata-doce|ovo:100 tomate:80 doce:120 azeite:4|Cozinhe a ' +
        'batata-doce em água. Refogue o tomate no azeite. Junte os ovos e mexa. Sirva com a ' +
        'batata-doce.',
      'Mandioca com queijo e tomate|mandioca:120 queijo:40 tomate:60|Cozinhe a mandioca em ' +
        'água com pouco sal. Sirva com o queijo branco e o tomate.',
      'Cará com frango desfiado|cara:150 frango:60 cebola:30 azeite:4|Cozinhe o cará em água ' +
        'com pouco sal. Refogue a cebola no azeite. Junte o frango já cozido e desfiado. Sirva ' +
        'com o cará.',
      'Pão integral com tofu e cenoura|pao:50 tofu:100 cenoura:40|Amasse o tofu com limão, ' +
        'orégano e pouco sal. Rale a cenoura. Recheie o pão integral com os dois.',
      'Cuscuz com tofu e couve|cuscuz:120 tofu:120 couve:40 azeite:4|Hidrate o cuscuz e ' +
        'cozinhe no vapor. Esfarele o tofu e refogue no azeite com a couve e açafrão. Sirva ' +
        'com o cuscuz.',
      'Mingau de aveia com pasta de amendoim e banana|aveia:50 amendoim:20 banana:70|Cozinhe ' +
        'a aveia em água mexendo por 5 minutos. Junte a banana amassada e canela. Cubra com a ' +
        'pasta de amendoim.',
      'Salada de frutas com aveia e castanha|mamao:150 banana:70 laranja:100 aveia:20 ' +
        'castanha:10|Pique o mamão e a banana. Esprema a laranja por cima. Junte a aveia e a ' +
        'castanha picada.',
    ],
    [
      'Arroz, feijão e coxa assada com cenoura|arroz:100 feijao:100 coxa:120 cenoura:80 ' +
        'azeite:8|Tempere a coxa com alho, limão e pouco sal. Ponha em uma forma com a cenoura ' +
        'em rodelas e o azeite. Asse por 45 minutos. Sirva com arroz e feijão.',
      'Arroz, feijão e frango com abóbora|arroz:100 feijao:100 frango:110 abobora:120 ' +
        'azeite:8 cebola:30|Doure o frango em cubos no azeite com alho. Junte a cebola e a ' +
        'abóbora. Junte um pouco de água e cozinhe até amaciar. Sirva com arroz e feijão.',
      'Arroz, feijão e isca de frango com vagem|arroz:100 feijao:100 frango:110 vagem:90 ' +
        'azeite:8 cebola:30|Corte o frango em tiras e tempere com alho e pouco sal. Doure no ' +
        'azeite. Junte a cebola e a vagem cozida. Sirva com arroz e feijão.',
      'Arroz, feijão e frango com milho|arroz:90 feijao:100 frango:110 milho:60 tomate:80 ' +
        'azeite:8|Doure o frango em cubos no azeite. Junte o tomate e faça um molho. Junte o ' +
        'milho. Sirva com arroz e feijão.',
      'Arroz, feijão e coxa com quiabo|arroz:90 feijao:100 coxa:120 quiabo:80 azeite:8 ' +
        'cebola:30|Tempere a coxa com alho e colorau e doure no azeite. Junte a cebola e ' +
        'um pouco de água e cozinhe. Junte o quiabo em rodelas com limão e cozinhe até ' +
        'amaciar. Sirva com arroz e feijão.',
      'Frango xadrez caseiro|frango:120 cenoura:60 abobrinha:80 cebola:50 castanha:10 ' +
        'arroz:100 azeite:8|Doure o frango em cubos no azeite com alho. Junte a cebola, a ' +
        'cenoura e a abobrinha. Salteie em fogo alto. Cubra com a castanha picada. Sirva com ' +
        'arroz.',
      'Arroz de forno com frango e queijo|arroz:120 frango:90 tomate:80 ervilha:40 ' +
        'mussarela:30 azeite:4|Refogue o frango já cozido e desfiado com o tomate no azeite. ' +
        'Misture o arroz já cozido e a ervilha. Cubra com a mussarela. Asse até derreter.',
      'Frango com polenta e salada|coxa:120 polenta:200 tomate:80 salada:60 azeite:8 ' +
        'cebola:30|Tempere o frango com alho e colorau e doure no azeite. Junte a cebola e o ' +
        'tomate e cozinhe até virar molho. Sirva sobre a polenta com a salada.',
      'Frango assado com batata e salada|coxa:130 batata:200 salada:80 azeite:8|Tempere o ' +
        'frango com limão, alho e pouco sal. Ponha em uma forma com a batata e o azeite. Asse ' +
        'por 50 minutos. Sirva com a salada.',
      'Arroz integral, lentilha e frango|integral:90 lentilha:100 frango:100 cenoura:60 ' +
        'azeite:8|Cozinhe a lentilha com a cenoura. Grelhe o frango no azeite com alho e pouco ' +
        'sal. Sirva com arroz integral.',
      'Macarrão com frango ao molho|macarrao:150 coxa:110 tomate:120 cebola:30 ' +
        'azeite:8|Tempere o frango com alho e colorau e doure no azeite. Junte a cebola e o ' +
        'tomate e cozinhe até desmanchar. Desfie o frango. Sirva sobre o macarrão cozido.',
      'Macarrão com frango, milho e ervilha|macarrao:140 frango:90 milho:50 ervilha:50 ' +
        'tomate:80 azeite:4|Cozinhe o macarrão. Refogue o frango já cozido e desfiado com o ' +
        'tomate no azeite. Junte o milho e a ervilha. Misture ao macarrão.',
      'Macarrão com atum e tomate|macarrao:160 atum:70 tomate:120 cebola:30 azeite:4|Cozinhe ' +
        'o macarrão. Refogue a cebola e o tomate no azeite. Junte o atum escorrido e orégano. ' +
        'Misture ao macarrão.',
      'Macarrão com lentilha ao molho|macarrao:130 lentilha:120 tomate:120 cebola:40 ' +
        'cenoura:60 azeite:8|Cozinhe a lentilha com a cenoura. Refogue a cebola e o tomate no ' +
        'azeite. Junte a lentilha e cozinhe até engrossar. Sirva sobre o macarrão cozido.',
      'Macarrão com brócolis e ricota|macarrao:150 brocolis:100 ricota:80 azeite:8|Cozinhe o ' +
        'macarrão e o brócolis. Doure o alho no azeite. Junte o brócolis e a ricota ' +
        'esfarelada. Misture ao macarrão.',
      'Arroz, feijão e almôndega de carne|arroz:100 feijao:100 moida:110 tomate:100 ' +
        'cebola:30 aveia:10 azeite:8|Misture a carne moída com a aveia, a cebola e pouco sal. ' +
        'Faça bolinhas e doure no azeite. Junte o tomate e cozinhe por 15 minutos. Sirva com ' +
        'arroz e feijão.',
      'Arroz, feijão e carne moída com cenoura e vagem|arroz:90 feijao:100 moida:100 ' +
        'cenoura:60 vagem:60 azeite:8 cebola:30|Refogue a cebola no azeite. Junte a ' +
        'carne moída e doure. Junte a cenoura, a vagem e um pouco de água e cozinhe até ' +
        'amaciar. Sirva com arroz e feijão.',
      'Abobrinha recheada com carne|abobrinha:200 moida:110 tomate:80 cebola:30 mussarela:20 ' +
        'arroz:80 azeite:8|Corte a abobrinha ao meio e tire o miolo. Refogue a cebola, a carne ' +
        'moída e o tomate no azeite. Recheie e cubra com a mussarela. Asse até dourar. Sirva ' +
        'com arroz.',
      'Arroz, feijão e músculo com mandioca|arroz:80 feijao:90 musculo:100 mandioca:100 ' +
        'cebola:30 tomate:60 azeite:8|Doure o músculo no azeite. Junte a cebola, o tomate e ' +
        'água. Cozinhe na pressão. Junte a mandioca e cozinhe até amaciar. Sirva com arroz e ' +
        'feijão.',
      'Músculo ensopado com legumes|musculo:110 batata:100 cenoura:80 chuchu:80 arroz:90 ' +
        'cebola:30 azeite:8|Doure a carne no azeite com alho. Junte a cebola e água e ' +
        'cozinhe na pressão. Junte a batata, a cenoura e o chuchu e cozinhe até amaciar. ' +
        'Sirva com arroz.',
      'Arroz, feijão, bife e abobrinha refogada|arroz:90 feijao:100 carne:100 abobrinha:120 ' +
        'azeite:8|Tempere o bife com alho e pouco sal. Grelhe no azeite. Refogue a abobrinha ' +
        'na mesma frigideira. Sirva com arroz e feijão.',
      'Carne desfiada com abóbora e arroz|musculo:100 abobora:150 arroz:100 couve:45 ' +
        'cebola:30 azeite:8|Cozinhe o músculo na pressão e desfie. Refogue a cebola no azeite ' +
        'e junte a carne. Cozinhe a abóbora. Refogue a couve. Sirva com arroz.',
      'Arroz, feijão e lombo com repolho|arroz:100 feijao:100 porco:90 repolho:100 ' +
        'azeite:8 cebola:30|Tempere o lombo com alho, limão e pouco sal. Doure no azeite ' +
        'até cozinhar por dentro. Refogue a cebola e o repolho. Sirva com arroz e feijão.',
      'Lombo com purê de batata-doce|porco:100 doce:180 leite:40 brocolis:80 ' +
        'azeite:8|Cozinhe a batata-doce e amasse com o leite. Grelhe o lombo no azeite ' +
        'com alho até cozinhar por dentro. Cozinhe o brócolis no vapor. Sirva com o purê.',
      'Arroz, feijão preto e lombo com laranja|arroz:90 preto:100 porco:90 couve:45 ' +
        'laranja:140 azeite:8|Tempere o lombo com laranja, alho e pouco sal. Asse até ' +
        'cozinhar. Refogue a couve no azeite. Sirva com arroz, feijão preto e a laranja.',
      'Arroz, feijão e linguiça com couve|arroz:90 feijao:100 linguica:60 couve:60 ' +
        'tomate:80 azeite:4|Doure a linguiça em rodelas na própria gordura até cozinhar ' +
        'por dentro. Refogue a couve no azeite. Fatie o tomate. Sirva com arroz e feijão.',
      'Arroz, feijão e peixe grelhado com cenoura|arroz:100 feijao:100 peixe:130 cenoura:80 ' +
        'salada:50 azeite:8|Tempere o peixe com limão, alho e pouco sal. Grelhe no azeite. ' +
        'Rale a cenoura. Sirva com arroz, feijão e salada.',
      'Peixe com batata e brócolis no forno|peixe:150 batata:200 brocolis:100 cebola:40 ' +
        'azeite:8|Tempere o peixe com limão, alho e pouco sal. Ponha na forma com a ' +
        'batata já cozida, o brócolis e a cebola. Regue com o azeite. Asse por 30 ' +
        'minutos.',
      'Peixe ao molho com pirão leve|peixe:140 tomate:100 cebola:40 mandioca:100 arroz:80 ' +
        'azeite:8|Refogue a cebola e o tomate no azeite. Junte o peixe e água e cozinhe. ' +
        'Amasse a mandioca cozida com um pouco do caldo. Sirva com arroz.',
      'Arroz, feijão e sardinha ao forno|arroz:90 feijao:100 sardinha:70 tomate:80 cebola:40 ' +
        'azeite:4|Ponha a sardinha em uma forma com o tomate e a cebola. Regue com o azeite e ' +
        'limão. Asse por 20 minutos. Sirva com arroz e feijão.',
      'Bolinho de sardinha assado com arroz|sardinha:70 batata:150 ovo:50 arroz:70 salada:80 ' +
        'azeite:4|Cozinhe a batata e amasse. Misture a sardinha, o ovo e cheiro-verde. Faça ' +
        'bolinhos, regue com o azeite e asse. Sirva com arroz e salada.',
      'Salada de macarrão com atum|macarrao:130 atum:70 tomate:80 cenoura:50 iogurte:60 ' +
        'milho:40|Cozinhe o macarrão e deixe esfriar. Rale a cenoura e pique o tomate. Misture ' +
        'o atum, o milho e o iogurte. Junte ao macarrão.',
      'Salada de arroz com frango e legumes|arroz:110 frango:100 cenoura:60 ervilha:40 ' +
        'tomate:80 azeite:8|Cozinhe a cenoura em cubos e a ervilha. Desfie o frango já cozido. ' +
        'Misture o arroz já cozido e o tomate. Tempere com azeite e limão.',
      'Salada de batata com ovo e iogurte|batata:200 ovo:100 iogurte:80 cebola:30 ' +
        'salada:60 azeite:8|Cozinhe a batata e os ovos. Pique a batata e os ovos. ' +
        'Misture o iogurte, a cebola e cheiro-verde. Sirva sobre a salada com um fio de ' +
        'azeite.',
      'Salada de feijão fradinho com ovo|fradinho:150 ovo:100 tomate:80 cebola:30 ' +
        'arroz:60 azeite:8|Cozinhe os ovos por 10 minutos. Misture o feijão fradinho já ' +
        'cozido, o tomate e a cebola. Tempere com azeite e limão. Sirva com os ovos e o ' +
        'arroz.',
      'Salada morna de grão-de-bico e atum|grao:130 atum:60 tomate:80 cebola:30 salada:60 ' +
        'azeite:8|Aqueça o grão-de-bico já cozido. Misture o atum, o tomate e a cebola. ' +
        'Tempere com azeite e limão. Sirva sobre a salada com um fio de azeite.',
      'Salada de lentilha com queijo branco|lentilha:150 queijo:50 tomate:80 cenoura:50 ' +
        'arroz:60 azeite:8|Cozinhe a lentilha. Misture o queijo branco em cubos, o tomate e a ' +
        'cenoura ralada. Tempere com azeite e limão. Sirva com arroz.',
      'Arroz, feijão e omelete de cenoura|arroz:100 feijao:100 ovo:100 cenoura:60 salada:60 ' +
        'azeite:8|Rale a cenoura. Bata os ovos com a cenoura e pouco sal. Doure no azeite. ' +
        'Sirva com arroz, feijão e salada.',
      'Arroz, feijão e ovos ao molho|arroz:100 feijao:90 ovo:100 tomate:120 cebola:30 ' +
        'azeite:8|Refogue a cebola e o tomate no azeite. Quebre os ovos sobre o molho. Tampe ' +
        'até firmar. Sirva com arroz e feijão.',
      'Arroz, feijão, ovo e quiabo|arroz:100 feijao:100 ovo:100 quiabo:100 azeite:8 ' +
        'cebola:30|Refogue o quiabo com a cebola no azeite e limão. Cozinhe os ovos por ' +
        '10 minutos. Sirva com arroz e feijão.',
      'Arroz, feijão, ovo e chuchu|arroz:100 feijao:100 ovo:100 chuchu:120 ' +
        'azeite:8|Refogue o chuchu no azeite com alho. Frite os ovos à parte. Sirva com ' +
        'arroz e feijão.',
      'Torta de legumes com aveia|aveia:40 ovo:100 leite:80 abobrinha:80 cenoura:60 ' +
        'queijo:30 azeite:8|Rale a abobrinha e a cenoura. Misture a aveia, os ovos, o ' +
        'leite, o azeite e os legumes. Cubra com o queijo branco. Asse por 35 minutos.',
      'Escondidinho de carne com abóbora|abobora:250 moida:110 tomate:60 cebola:30 ' +
        'mussarela:30 arroz:60 azeite:8|Cozinhe a abóbora e amasse. Refogue a cebola, a carne ' +
        'moída e o tomate no azeite. Cubra a carne com o purê e a mussarela. Asse. Sirva com ' +
        'arroz.',
      'Escondidinho de mandioca com músculo|mandioca:150 musculo:100 cebola:30 tomate:60 ' +
        'queijo:30 salada:60 azeite:8|Cozinhe o músculo na pressão e desfie. Refogue a ' +
        'cebola e o tomate no azeite e junte a carne. Cubra com a mandioca cozida e ' +
        'amassada e o queijo branco. Asse. Sirva com salada.',
      'Feijoada leve com lombo|preto:150 porco:80 couve:45 arroz:90 laranja:140 cebola:30 ' +
        'azeite:4|Cozinhe o feijão preto com o lombo em cubos e louro. Refogue a cebola no ' +
        'azeite e junte ao feijão. Refogue a couve. Sirva com arroz e laranja.',
      'Cuscuz paulista leve|cuscuz:120 sardinha:60 ovo:50 tomate:80 ervilha:40 cebola:30 ' +
        'azeite:8|Refogue a cebola e o tomate no azeite. Junte a sardinha, a ervilha e água. ' +
        'Junte o cuscuz e mexa até firmar. Enfeite com o ovo cozido.',
      'Baião de frango com queijo|arroz:100 fradinho:100 frango:90 queijo:30 tomate:60 ' +
        'cebola:30 azeite:8|Refogue a cebola no azeite. Junte o frango já cozido e desfiado, o ' +
        'arroz e o feijão fradinho. Junte o queijo branco e o tomate picado.',
      'Arroz, feijão e tofu grelhado com brócolis|arroz:100 feijao:100 tofu:150 brocolis:100 ' +
        'azeite:8|Fatie o tofu. Grelhe no azeite com alho e pouco sal. Cozinhe o brócolis no ' +
        'vapor. Sirva com arroz e feijão.',
      'Arroz, lentilha e legumes refogados|arroz:100 lentilha:150 abobrinha:80 cenoura:60 ' +
        'castanha:10 azeite:8|Cozinhe a lentilha. Refogue a abobrinha e a cenoura no azeite. ' +
        'Cubra com a castanha. Sirva com arroz.',
      'Moqueca de grão-de-bico|grao:130 tomate:120 cebola:50 arroz:100 couve:45 ' +
        'azeite:8|Faça camadas de cebola e tomate na panela. Junte o grão-de-bico já cozido e ' +
        'o azeite. Cozinhe tampado por 15 minutos. Refogue a couve. Sirva com arroz e coentro.',
      'Strogonoff de grão-de-bico|grao:120 tomate:100 cebola:40 iogurte:80 arroz:100 ' +
        'azeite:8|Refogue a cebola e o tomate no azeite. Junte o grão-de-bico já cozido e ' +
        'cozinhe. Desligue o fogo e misture o iogurte. Sirva com arroz.',
      'Tofu ensopado com abóbora e arroz|tofu:180 abobora:120 tomate:80 cebola:30 arroz:90 ' +
        'feijao:80 azeite:8|Refogue a cebola e o tomate no azeite. Junte a abóbora e água e ' +
        'cozinhe. Junte o tofu em cubos. Sirva com arroz e feijão.',
      'Macarrão com tofu e legumes|macarrao:130 tofu:150 abobrinha:80 cenoura:60 ' +
        'azeite:8|Cozinhe o macarrão. Doure o tofu em cubos no azeite com alho. Junte a ' +
        'abobrinha e a cenoura em tiras. Misture ao macarrão.',
      'Arroz integral, feijão, ovo frito e abobrinha|integral:100 feijao:100 ovo:100 ' +
        'abobrinha:120 tomate:60 azeite:8|Doure a abobrinha em fatias no azeite. Frite ' +
        'os ovos. Fatie o tomate. Sirva com arroz integral e feijão.',
      'Polenta com carne moída e couve|polenta:250 moida:110 tomate:100 cebola:30 ' +
        'couve:45 azeite:8|Refogue a cebola no azeite. Junte a carne moída e o tomate e ' +
        'cozinhe até virar molho. Refogue a couve à parte. Sirva a carne sobre a polenta.',
      'Polenta com grão-de-bico ao molho|polenta:250 grao:100 tomate:120 cebola:40 salada:60 ' +
        'azeite:8|Refogue a cebola e o tomate no azeite. Junte o grão-de-bico já cozido e ' +
        'cozinhe. Sirva sobre a polenta com a salada.',
      'Mandioca com músculo e salada|mandioca:150 musculo:110 cebola:40 salada:80 ' +
        'azeite:8|Cozinhe o músculo na pressão. Refogue a cebola no azeite e junte a carne. ' +
        'Cozinhe a mandioca. Sirva com a salada.',
      'Frango com batata-doce e couve|frango:120 doce:150 couve:60 feijao:80 ' +
        'azeite:8|Cozinhe a batata-doce. Grelhe o frango no azeite com alho e limão. Refogue a ' +
        'couve. Sirva com feijão.',
      'Frango com cará e tomate|coxa:120 cara:150 tomate:80 cebola:30 arroz:60 ' +
        'azeite:8|Tempere o frango com alho e colorau e doure no azeite. Junte a cebola, o ' +
        'tomate e água. Junte o cará e cozinhe até amaciar. Sirva com arroz.',
      'Arroz, feijão e frango com beterraba|arroz:100 feijao:100 frango:110 beterraba:80 ' +
        'salada:50 azeite:8|Cozinhe a beterraba e fatie. Grelhe o frango no azeite com alho e ' +
        'limão. Sirva com arroz, feijão e salada.',
    ],
    [
      'Iogurte com manga|iogurte:170 manga:120|Pique a manga. Misture ao iogurte.',
      'Iogurte com banana e canela|iogurte:170 banana:70|Fatie a banana. Misture ao iogurte ' +
        'com canela.',
      'Iogurte com laranja e aveia|iogurte:170 laranja:100 aveia:15|Pique a laranja. Misture ' +
        'ao iogurte com a aveia.',
      'Vitamina de morango|leite:200 morango:150|Lave os morangos. Bata o morango com o ' +
        'leite no liquidificador.',
      'Vitamina de manga|leite:200 manga:120|Pique a manga. Bata a manga com o leite no ' +
        'liquidificador.',
      'Vitamina de mamão|leite:200 mamao:150|Tire as sementes do mamão. Bata o mamão com o ' +
        'leite.',
      'Picolé caseiro de banana e iogurte|banana:100 iogurte:100|Bata a banana com o ' +
        'iogurte. Ponha em forminhas. Congele por 3 horas.',
      'Morango com ricota|morango:150 ricota:60|Lave e corte os morangos. Sirva com a ricota ' +
        'amassada e canela.',
      'Mamão com iogurte|mamao:200 iogurte:120|Corte o mamão e tire as sementes. Cubra com o ' +
        'iogurte.',
      'Maçã assada com aveia|maca:150 aveia:15 castanha:10|Corte a maçã. Cubra com a aveia, ' +
        'a castanha picada e canela. Asse por 20 minutos.',
      'Banana assada com canela e queijo|banana:100 queijo:30|Corte a banana ao meio. Asse ' +
        'com canela por 10 minutos. Sirva com o queijo branco.',
      'Biscoito de aveia e banana|banana:70 aveia:30 amendoim:10|Amasse a banana. Misture a ' +
        'aveia e a pasta de amendoim. Faça bolinhas achatadas e asse por 15 minutos.',
      'Bolinho de caneca de banana|banana:70 ovo:50 aveia:20|Amasse a banana na caneca. ' +
        'Misture o ovo e a aveia. Leve ao micro-ondas por 2 minutos.',
      'Ovo cozido e laranja|ovo:50 laranja:140|Cozinhe o ovo por 10 minutos. Descasque e ' +
        'sirva com a laranja.',
      'Ovo cozido na air fryer|ovo:100|Asse os ovos com casca na air fryer a 130 °C por 15 ' +
        'minutos. Deixe na água gelada por 5 minutos. Descasque e sirva.',
      'Ovo cozido com tomate|ovo:100 tomate:80|Cozinhe os ovos por 10 minutos. Fatie os ovos ' +
        'com o tomate. Tempere com orégano.',
      'Salpicão leve de frango|frango:80 cenoura:50 maca:60 iogurte:50|Desfie o frango já ' +
        'cozido. Rale a cenoura e pique a maçã. Misture com o iogurte.',
      'Frango desfiado com tomate no pote|frango:80 tomate:100 azeite:4|Desfie o frango já ' +
        'cozido. Pique o tomate. Tempere com azeite e limão.',
      'Atum com tomate e cebola|atum:60 tomate:100 cebola:20|Escorra o atum. Pique o tomate ' +
        'e a cebola. Misture tudo com limão.',
      'Patê de atum com cenoura em palitos|atum:50 ricota:40 cenoura:80|Amasse o atum ' +
        'escorrido com a ricota. Corte a cenoura em palitos. Sirva os palitos com o patê.',
      'Pipoca e castanha|pipoca:30 castanha:15|Aqueça o milho com um fio de óleo em ' +
        'panela tampada até parar de estourar. Misture a castanha e pouco sal.',
      'Milho verde com ricota|milho:100 ricota:40|Aqueça o milho. Misture a ricota ' +
        'esfarelada e orégano.',
      'Grão-de-bico temperado no pote|grao:80 tomate:80 azeite:4|Misture o grão-de-bico já ' +
        'cozido e o tomate picado. Tempere com azeite e limão.',
      'Tofu com mamão|tofu:100 mamao:150|Bata o tofu com o mamão no liquidificador até virar ' +
        'creme. Sirva na hora.',
      'Vitamina vegetal de banana|tofu:100 banana:70 aveia:15|Bata o tofu, a banana e a ' +
        'aveia com água no liquidificador. Sirva na hora.',
      'Batata-doce assada com canela e amendoim|doce:120 amendoim:15|Asse a batata-doce em ' +
        'rodelas com canela. Cubra com a pasta de amendoim.',
      'Caju com queijo branco|caju:150 queijo:30|Lave o caju e tire a castanha. Corte o ' +
        'caju em fatias. Sirva com o queijo branco.',
      'Goiaba com castanha|goiaba:150 castanha:15|Lave e corte a goiaba. Sirva com a ' +
        'castanha.',
      'Sanduíche de queijo e cenoura|pao:50 queijo:30 cenoura:40|Rale a cenoura. Monte o pão ' +
        'integral com o queijo branco e a cenoura.',
      'Sanduíche natural de ricota|pao:50 ricota:50 salada:30 tomate:40|Amasse a ricota com ' +
        'orégano. Monte o pão integral com a salada e o tomate.',
      'Pão integral com banana e amendoim|pao:50 banana:70 amendoim:15|Passe a pasta de ' +
        'amendoim no pão integral. Cubra com a banana fatiada.',
    ],
    [
      'Sopa de abóbora com carne|abobora:200 musculo:80 cebola:30 batata:80 ' +
        'azeite:8|Doure a carne em cubos no azeite com a cebola e alho. Junte água e ' +
        'cozinhe na pressão. Junte a abóbora e a batata e cozinhe até amaciar. Amasse ' +
        'parte e finalize com cheiro-verde.',
      'Sopa de mandioca com frango|mandioca:120 coxa:100 cenoura:60 couve:30 ' +
        'azeite:8|Refogue o frango no azeite com alho. Junte água, a mandioca e a cenoura. ' +
        'Cozinhe até amaciar. Desfie o frango. Junte a couve.',
      'Sopa de batata com alho e frango|batata:200 frango:90 cebola:40 leite:80 ' +
        'azeite:8|Refogue a cebola e o alho no azeite. Junte a batata e água e cozinhe. Bata ' +
        'com o leite. Misture o frango já cozido e desfiado.',
      'Sopa de legumes com ovo|batata:100 cenoura:60 abobrinha:80 vagem:60 ovo:100 ' +
        'azeite:8|Cozinhe a batata, a cenoura, a abobrinha e a vagem em água com alho. ' +
        'Junte o azeite. Sirva com os ovos cozidos picados.',
      'Sopa de ervilha com frango|ervilha:120 frango:80 cenoura:60 cebola:30 ' +
        'azeite:8|Refogue a cebola no azeite. Junte a ervilha, a cenoura e água e cozinhe. ' +
        'Bata metade. Junte o frango já cozido e desfiado.',
      'Sopa de feijão preto com couve|preto:200 couve:45 cebola:30 ovo:50 azeite:8|Bata o ' +
        'feijão preto já cozido. Refogue a cebola e o alho no azeite e junte o caldo. Junte a ' +
        'couve. Sirva com o ovo cozido.',
      'Sopa de carne com chuchu e macarrão|moida:80 chuchu:100 macarrao:60 tomate:80 ' +
        'azeite:8|Refogue a carne moída no azeite. Junte o tomate, o chuchu e água. Junte o ' +
        'macarrão e cozinhe. Finalize com cheiro-verde.',
      'Sopa de peixe com legumes|peixe:130 batata:100 cenoura:60 tomate:80 ' +
        'azeite:8|Refogue o tomate no azeite com alho. Junte a batata, a cenoura e água ' +
        'e cozinhe até amaciar. Junte o peixe no fim e cozinhe por 10 minutos.',
      'Sopa cremosa de brócolis e ricota|brocolis:150 batata:100 ricota:60 leite:80 ' +
        'azeite:8|Cozinhe o brócolis e a batata. Bata com o leite e a água do cozimento. Sirva ' +
        'com a ricota e um fio de azeite.',
      'Creme de cenoura com frango|cenoura:150 batata:80 frango:90 leite:80 azeite:8|Cozinhe ' +
        'a cenoura e a batata. Bata com o leite e pouco sal. Misture o frango já cozido e ' +
        'desfiado. Regue com o azeite.',
      'Creme de milho com frango|milho:100 leite:150 frango:80 cebola:30 azeite:4|Refogue a ' +
        'cebola no azeite. Bata o milho com o leite. Cozinhe mexendo até engrossar. Junte o ' +
        'frango já cozido e desfiado.',
      'Creme de chuchu com carne moída|chuchu:200 batata:80 moida:90 cebola:30 ' +
        'azeite:8|Cozinhe o chuchu e a batata e bata no liquidificador. Refogue a cebola e a ' +
        'carne moída no azeite. Junte ao creme.',
      'Caldo de feijão com carne|feijao:200 moida:80 cebola:30 azeite:8|Bata o feijão já ' +
        'cozido com água. Refogue a cebola e a carne moída no azeite. Junte o caldo e ferva. ' +
        'Finalize com cheiro-verde.',
      'Caldo de abóbora com tofu|abobora:250 tofu:120 cebola:30 azeite:8|Refogue a cebola no ' +
        'azeite. Junte a abóbora e água e cozinhe. Bata até virar creme. Junte o tofu em cubos.',
      'Omelete de abobrinha e queijo|ovo:150 abobrinha:100 queijo:30 salada:60 azeite:4|Rale ' +
        'a abobrinha. Bata os ovos com a abobrinha e o queijo branco. Doure no azeite. Sirva ' +
        'com a salada.',
      'Omelete de tomate e cebola|ovo:150 tomate:80 cebola:30 paof:50 azeite:4|Refogue a ' +
        'cebola e o tomate no azeite. Junte os ovos batidos e tampe. Sirva com o pão francês.',
      'Omelete de brócolis com arroz|ovo:100 brocolis:100 arroz:80 tomate:60 azeite:8|Pique ' +
        'o brócolis cozido. Bata os ovos com o brócolis. Doure no azeite. Sirva com arroz e tomate.',
      'Omelete de atum|ovo:100 atum:60 tomate:60 salada:80 azeite:4|Bata os ovos com o atum ' +
        'escorrido. Doure no azeite. Sirva com o tomate e a salada.',
      'Omelete de couve com mandioca|ovo:150 couve:45 mandioca:100 azeite:8|Cozinhe a ' +
        'mandioca. Bata os ovos com a couve fina. Doure no azeite. Sirva com a mandioca.',
      'Fritada de batata e cebola|ovo:150 batata:150 cebola:50 salada:60 azeite:8|Cozinhe a ' +
        'batata e fatie. Refogue a cebola no azeite. Junte a batata e os ovos batidos. Tampe ' +
        'até firmar. Sirva com a salada.',
      'Fritada de sardinha|ovo:100 sardinha:60 tomate:80 cebola:30 azeite:4|Refogue a cebola ' +
        'e o tomate no azeite. Junte a sardinha e os ovos batidos. Tampe até firmar.',
      'Ovos mexidos com abobrinha e arroz|ovo:100 abobrinha:120 arroz:100 azeite:8|Refogue a ' +
        'abobrinha ralada no azeite. Junte os ovos e mexa. Sirva com arroz.',
      'Panqueca de frango|aveia:30 ovo:50 leite:80 frango:80 tomate:80 azeite:8|Bata a ' +
        'aveia, o ovo e o leite. Doure a massa no azeite. Recheie com o frango já cozido e o ' +
        'tomate picado.',
      'Panqueca de ricota e couve|aveia:30 ovo:50 leite:80 ricota:60 couve:45 tomate:80 ' +
        'azeite:8|Bata a aveia, o ovo e o leite. Doure a massa no azeite. Refogue a couve e ' +
        'misture a ricota. Recheie e sirva com o tomate.',
      'Crepioca de carne|ovo:100 tapioca:30 moida:70 tomate:60 azeite:4|Refogue a carne ' +
        'moída com o tomate no azeite. Bata os ovos com a goma de tapioca. Doure os dois ' +
        'lados. Recheie com a carne.',
      'Tapioca de frango com salada|tapioca:80 frango:100 salada:80 tomate:60|Desfie o ' +
        'frango já cozido. Espalhe a goma de tapioca na frigideira. Recheie com o frango. ' +
        'Sirva com a salada e o tomate.',
      'Sanduíche de carne desfiada|paof:50 musculo:80 cebola:40 tomate:60 salada:30|Cozinhe ' +
        'o músculo e desfie. Refogue a carne com a cebola. Monte o pão francês com a carne, o ' +
        'tomate e a salada.',
      'Sanduíche de lombo com repolho|pao:50 porco:70 repolho:70 tomate:50|Fatie o lombo já ' +
        'assado. Corte o repolho bem fino com limão. Monte no pão integral o lombo, o repolho ' +
        'e o tomate.',
      'Sanduíche de frango com iogurte e cenoura no pão francês|paof:50 frango:80 iogurte:40 ' +
        'cenoura:40 salada:30|Desfie o frango já cozido e misture o iogurte. Rale a cenoura. ' +
        'Recheie o pão francês com tudo e a salada.',
      'Cuscuz com frango ensopado|cuscuz:150 coxa:100 tomate:80 cebola:30 azeite:8|Tempere o ' +
        'frango e doure no azeite. Junte a cebola, o tomate e água e cozinhe. Sirva sobre o ' +
        'cuscuz cozido no vapor.',
      'Cuscuz com legumes e ovo|cuscuz:130 ovo:100 cenoura:60 ervilha:40 tomate:60 ' +
        'azeite:8|Cozinhe o cuscuz no vapor. Refogue a cenoura, a ervilha e o tomate no ' +
        'azeite. Misture ao cuscuz. Sirva com os ovos cozidos.',
      'Arroz com frango e brócolis|arroz:110 frango:110 brocolis:100 cebola:30 ' +
        'azeite:8|Refogue a cebola no azeite. Junte o frango em cubos e doure. Junte o ' +
        'brócolis cozido e o arroz já cozido.',
      'Arroz de sardinha com tomate|arroz:120 sardinha:60 tomate:100 cebola:40 salada:60 ' +
        'azeite:4|Refogue a cebola e o tomate no azeite. Junte a sardinha e o arroz já cozido. ' +
        'Sirva com a salada.',
      'Risoto simples de frango e abóbora|arroz:100 frango:90 abobora:120 queijo:20 ' +
        'cebola:30 azeite:8|Refogue a cebola no azeite. Junte o arroz, a abóbora e água ' +
        'quente aos poucos. Cozinhe mexendo até amaciar. Junte o frango já cozido e o ' +
        'queijo branco.',
      'Arroz de lombo com ervilha|arroz:110 porco:80 ervilha:50 cenoura:50 cebola:30 ' +
        'azeite:8|Doure o lombo em cubos no azeite até cozinhar por dentro. Junte a ' +
        'cebola e a cenoura. Junte o arroz já cozido e a ervilha.',
      'Frango grelhado com abobrinha e cenoura|frango:130 abobrinha:120 cenoura:80 ' +
        'batata:100 azeite:8|Grelhe o frango no azeite com alho. Cozinhe a batata. Salteie a ' +
        'abobrinha e a cenoura. Sirva junto.',
      'Frango com salada de repolho e batata-doce|frango:120 repolho:100 doce:130 iogurte:40 ' +
        'azeite:4|Cozinhe a batata-doce. Grelhe o frango no azeite. Misture o repolho fino com ' +
        'o iogurte. Sirva junto.',
      'Peixe grelhado com legumes e arroz|peixe:150 cenoura:80 vagem:80 arroz:80 ' +
        'azeite:8|Tempere o peixe com limão e grelhe no azeite. Cozinhe a cenoura e a vagem no ' +
        'vapor. Sirva com arroz.',
      'Peixe com salada morna de fradinho|peixe:140 fradinho:100 tomate:80 cebola:30 ' +
        'azeite:8|Grelhe o peixe com limão e alho. Misture o feijão fradinho, o tomate e a ' +
        'cebola. Regue com o azeite e sirva.',
      'Bife com salada e batata-doce|carne:100 doce:130 salada:80 tomate:60 azeite:8|Cozinhe ' +
        'a batata-doce. Grelhe o bife no azeite com alho. Sirva com a salada e o tomate.',
      'Carne moída com chuchu e arroz|moida:100 chuchu:150 arroz:80 cebola:30 ' +
        'azeite:8|Refogue a cebola no azeite. Junte a carne moída e doure. Junte o ' +
        'chuchu em cubos e um pouco de água e cozinhe até amaciar. Sirva com arroz.',
      'Macarrão com abobrinha e queijo|macarrao:130 abobrinha:150 queijo:40 tomate:60 ' +
        'azeite:8|Cozinhe o macarrão. Refogue a abobrinha e o tomate no azeite. Misture o ' +
        'queijo branco em cubos e o macarrão.',
      'Lentilha com abóbora e ovo|lentilha:150 abobora:150 ovo:50 cebola:30 azeite:8|Cozinhe ' +
        'a lentilha com a abóbora. Refogue a cebola no azeite e junte. Sirva com o ovo cozido.',
      'Grão-de-bico com couve e ovo|grao:120 couve:60 ovo:100 tomate:60 azeite:8|Refogue ' +
        'a couve no azeite com alho. Junte o grão-de-bico já cozido e o tomate. Sirva ' +
        'com os ovos cozidos.',
      'Hambúrguer de lentilha com salada|lentilha:150 aveia:20 cebola:30 salada:80 tomate:80 ' +
        'pao:50 azeite:8|Amasse a lentilha já cozida com a aveia e a cebola. Modele e doure no ' +
        'azeite. Monte no pão integral com a salada e o tomate.',
      'Hambúrguer caseiro de carne|moida:100 paof:50 salada:40 tomate:60 cebola:30 ' +
        'azeite:4|Tempere a carne moída com a cebola ralada. Modele e grelhe no azeite ' +
        'até cozinhar por dentro. Monte no pão francês com a salada e o tomate.',
      'Bolinho de grão-de-bico assado|grao:130 aveia:15 cenoura:50 salada:80 iogurte:50 ' +
        'azeite:8|Amasse o grão-de-bico já cozido. Misture a aveia e a cenoura ralada. Faça ' +
        'bolinhos com o azeite e asse. Sirva com a salada e o iogurte.',
      'Abobrinha com tofu ao molho|abobrinha:200 tofu:150 tomate:100 arroz:70 ' +
        'azeite:8|Refogue o tomate no azeite com alho. Junte a abobrinha e o tofu em ' +
        'cubos e cozinhe até amaciar. Sirva com arroz.',
      'Vagem refogada com tofu e batata|vagem:100 tofu:160 batata:150 cebola:30 ' +
        'azeite:8|Cozinhe a batata e a vagem. Doure o tofu no azeite com a cebola. Misture ' +
        'tudo.',
      'Salada completa de frango e frutas|frango:110 salada:100 manga:80 cenoura:50 ' +
        'castanha:10 azeite:8|Grelhe o frango no azeite e fatie. Junte a salada, a manga e a ' +
        'cenoura ralada. Cubra com a castanha.',
    ],
  ];
  window.RECEITAS.novas ??= [];
  mais.forEach((linhas, i) => {
    window.RECEITAS.menu[i] += '\n' + linhas.join('\n');
    window.RECEITAS.novas!.push(...linhas.map(l => l.split('|')[0]));
  });
})();
