/* Pratos que só aparecem na semana temática, no formato de receitas.js:
   nome | ingrediente:gramas | preparo. A ordem é café da manhã, almoço, lanche e jantar.
   "Sem fogão" usa só o que já vem pronto (lata, pote, pão) ou se come cru. */
window.RECEITAS.temas = {
  semfogo: [
    '',
    [
      'Salada de grão-de-bico com atum|grao:130 atum:60 tomate:80 cebola:20 azeite:8|Escorra ' +
        'o grão-de-bico de lata e o atum. Pique o tomate e a cebola. Misture com azeite e limão.',
      'Salada de grão-de-bico com queijo branco|grao:130 queijo:60 tomate:80 salada:50 azeite:8|' +
        'Escorra o grão-de-bico de lata. Corte o queijo em cubos. Misture com as folhas, o ' +
        'tomate e o azeite.',
      'Sanduíche reforçado de sardinha e cenoura|pao:100 sardinha:60 cenoura:60 salada:50|' +
        'Escorra o óleo da sardinha e amasse com limão. Rale a cenoura. Monte no pão com as folhas.',
      'Salada de tofu com milho e tomate|tofu:150 milho:80 tomate:80 salada:50 azeite:8|' +
        'Escorra o milho de lata. Corte o tofu em cubos. Misture tudo com azeite e limão.',
      'Prato frio de ricota, grão-de-bico e legumes|ricota:80 grao:120 cenoura:60 tomate:80 ' +
        'azeite:8|Amasse a ricota com orégano. Rale a cenoura. Sirva com o grão-de-bico de lata.',
      'Salada de atum com milho e ervilha|atum:90 milho:80 ervilha:60 salada:50 azeite:8|' +
        'Escorra o atum, o milho e a ervilha. Misture com as folhas e o azeite.',
    ].join('\n'),
    '',
    [
      'Sanduíche de tofu, cenoura e tomate|pao:100 tofu:100 cenoura:40 tomate:60 azeite:4|' +
        'Amasse o tofu com azeite, sal e cheiro-verde. Rale a cenoura. Monte no pão.',
      'Salada de ricota com grão-de-bico|ricota:60 grao:100 salada:50 tomate:80 azeite:8|' +
        'Esfarele a ricota sobre as folhas. Junte o grão-de-bico de lata, o tomate e o azeite.',
      'Sanduíche de queijo, tomate e folhas|pao:100 queijo:60 tomate:80 salada:30|Fatie o ' +
        'queijo e o tomate. Monte no pão com as folhas e orégano.',
      'Salada de sardinha com tomate e cebola|sardinha:60 tomate:120 cebola:30 salada:50 ' +
        'paof:50|Escorra a sardinha. Misture com os legumes picados e limão. Sirva com o pão.',
    ].join('\n'),
  ],
  festas: [
    '',
    [
      'Lombo assado com arroz colorido e maçã|porco:100 arroz:120 cenoura:40 ervilha:40 ' +
        'maca:60|Tempere o lombo com alho e limão e asse. Junte cenoura e ervilha ao arroz. ' +
        'Sirva com a maçã em fatias.',
      'Frango assado com farofa de cuscuz e manga|frango:110 cuscuz:100 manga:80 cebola:30 ' +
        'azeite:4|Asse o frango temperado. Refogue a cebola e solte o cuscuz na panela. Sirva ' +
        'com a manga.',
      'Salpicão leve de frango com arroz|frango:100 iogurte:80 cenoura:60 maca:60 milho:40 ' +
        'arroz:100|Desfie o frango já cozido. Rale a cenoura e a maçã. Misture com o iogurte ' +
        'e o milho. Sirva com o arroz.',
      'Peixe assado com batata e brócolis no azeite|peixe:150 batata:200 brocolis:80 azeite:8|' +
        'Asse o peixe com a batata em rodelas. Cozinhe o brócolis no vapor. Regue com azeite.',
      'Arroz de lentilha com cebola dourada e castanha|arroz:80 lentilha:120 cebola:60 ' +
        'castanha:15 azeite:8|Doure a cebola no azeite. Junte a lentilha e o arroz já cozidos. ' +
        'Cubra com a castanha picada.',
    ].join('\n'),
    '',
    [
      'Salada de festa com frango, manga e castanha|frango:90 manga:80 salada:80 castanha:15|' +
        'Desfie o frango já cozido. Misture com as folhas e a manga em cubos. Cubra com a ' +
        'castanha.',
      'Lombo fatiado com salada de maçã|porco:90 maca:80 salada:80 pao:50|Asse o lombo e ' +
        'fatie fino. Misture as folhas com a maçã. Sirva com o pão.',
      'Salada de grão-de-bico natalina|grao:150 tomate:80 maca:60 castanha:15 azeite:8|Misture ' +
        'o grão-de-bico já cozido com o tomate e a maçã. Regue com azeite e cubra com castanha.',
    ].join('\n'),
  ],
};
