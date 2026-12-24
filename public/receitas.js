/* Receitas brasileiras baratas. Calorias e proteínas: TACO 4ª ed. (NEPA/UNICAMP, 2011), por peso pronto.
   Leite e azeite usam os valores do app (a TACO não publica a energia do leite fluido). Custos são estimativas. */
window.RECEITAS = {
  /* ingrediente: nome, kcal e proteína por 100 g, porção, gramas, custo em R$ da porção, popularidade */
  food: {
    coxa: ['Frango (coxa sem pele)', 167, 26.9, '2 coxas', 100, 1.8, 1],
    preto: ['Feijão preto', 77, 4.5, '1 concha', 100, 0.4, 1],
    fradinho: ['Feijão fradinho', 78, 5.1, '1 concha', 100, 0.5, 1],
    ricota: ['Ricota', 140, 12.6, '2 fatias', 60, 1.8, 2],
    abobrinha: ['Abobrinha', 15, 1.1, '1 xícara', 100, 0.6, 1],
    chuchu: ['Chuchu', 19, 0.4, '1 xícara', 100, 0.4, 1],
    repolho: ['Repolho', 17, 0.9, '1 xícara', 70, 0.3, 1],
    beterraba: ['Beterraba', 32, 1.3, '4 fatias', 80, 0.4, 1],
    vagem: ['Vagem', 25, 1.8, '1 xícara', 80, 0.9, 2],
    milho: ['Milho verde', 98, 3.2, '3 colheres de sopa', 60, 0.8, 1],
    ervilha: ['Ervilha', 74, 4.6, '3 colheres de sopa', 60, 0.8, 1],
    cebola: ['Cebola', 39, 1.7, 'meia unidade', 50, 0.3, 1],
  },
  /* refeição: nome | ingrediente:gramas | preparo */
  menu: [
    /* café da manhã */
    `Ovos mexidos com pão francês|ovo:100 paof:50|Bata 2 ovos, mexa em ` +
      `frigideira antiaderente e recheie o pão.
Pão integral com 2 ovos e ` +
      `tomate|ovo:100 pao:50 tomate:80|Cozinhe os ovos por 10 minutos, ` +
      `fatie e monte com o tomate.
Cuscuz com ovos e queijo ` +
      `branco|cuscuz:120 ovo:100 queijo:30|Hidrate o cuscuz, cozinhe no ` +
      `vapor e cubra com os ovos e o queijo.
Cuscuz com frango ` +
      `desfiado|cuscuz:120 frango:60 tomate:50|Refogue o frango desfiado ` +
      `com tomate e sirva sobre o cuscuz.
Cuscuz com leite|cuscuz:120 ` +
      `leite:200|Sirva o cuscuz pronto em um prato fundo com o leite ` +
      `quente.
Cuscuz com sardinha e tomate|cuscuz:120 sardinha:50 ` +
      `tomate:80|Escorra a sardinha e misture com tomate picado sobre o ` +
      `cuscuz.
Tapioca com ovo e queijo|tapioca:60 ovo:100 ` +
      `mussarela:20|Faça a tapioca na frigideira, recheie com o ovo mexido ` +
      `e o queijo.
Tapioca com frango desfiado|tapioca:60 frango:80 ` +
      `tomate:50|Faça a tapioca e recheie com o frango refogado no ` +
      `tomate.
Mingau de aveia com banana|leite:250 aveia:40 ` +
      `banana:70|Cozinhe a aveia no leite, mexendo, por 3 minutos. Junte a ` +
      `banana.
Vitamina de banana com aveia|leite:250 banana:70 ` +
      `aveia:30|Bata tudo no liquidificador.
Vitamina de mamão com ` +
      `aveia|leite:250 mamao:150 aveia:30|Bata tudo no ` +
      `liquidificador.
Iogurte com aveia e banana|iogurte:170 aveia:30 ` +
      `banana:70|Misture em um pote. Pode preparar na véspera.
Iogurte com ` +
      `mamão e amendoim|iogurte:170 mamao:150 amendoim:15|Pique o mamão, ` +
      `junte o iogurte e a pasta de amendoim.
Panqueca de banana e ` +
      `aveia|banana:70 ovo:100 aveia:30|Amasse tudo e doure dos dois lados ` +
      `em frigideira antiaderente.
Crepioca de queijo|ovo:100 tapioca:30 ` +
      `queijo:30|Misture ovo e goma, doure dos dois lados e recheie com ` +
      `queijo.
Pão integral com ricota e tomate|pao:50 ricota:60 tomate:80 ` +
      `leite:200|Amasse a ricota com sal e orégano e passe no pão. Leite à ` +
      `parte.
Pão integral com frango e cenoura|pao:50 frango:60 ` +
      `cenoura:40|Misture frango desfiado e cenoura ralada e recheie o ` +
      `pão.
Batata-doce com ovos|doce:150 ovo:100|Cozinhe a batata-doce e ` +
      `sirva com os ovos cozidos.
Mandioca com ovo mexido|mandioca:120 ` +
      `ovo:100 cebola:30|Cozinhe a mandioca. Mexa os ovos com cebola e ` +
      `sirva junto.
Misto quente integral|pao:50 mussarela:40 ` +
      `tomate:50|Monte e toste na frigideira até o queijo derreter.
Cuscuz ` +
      `com feijão fradinho e ovo|cuscuz:100 fradinho:80 ovo:50 ` +
      `tomate:50|Misture o fradinho cozido ao cuscuz e cubra com o ` +
      `ovo.
Mandioca com frango desfiado|mandioca:120 frango:80 ` +
      `cebola:30|Cozinhe a mandioca e sirva com o frango refogado na ` +
      `cebola.
Banana com aveia e pasta de amendoim|banana:140 aveia:30 ` +
      `amendoim:20|Amasse as bananas e misture com a aveia e o amendoim.`,
    /* almoço */
    `Arroz, feijão e coxa de frango|arroz:100 feijao:100 coxa:120 ` +
      `salada:50|Refogue a coxa com alho, junte água e cozinhe tampado por ` +
      `30 minutos.
Arroz, feijão e frango grelhado|arroz:100 feijao:100 ` +
      `frango:120 tomate:80|Tempere o filé com limão e alho e grelhe 4 ` +
      `minutos de cada lado.
Arroz integral, feijão e frango|integral:100 ` +
      `feijao:100 frango:120 brocolis:80|Grelhe o frango e cozinhe o ` +
      `brócolis no vapor por 5 minutos.
Frango ensopado com ` +
      `batata|coxa:130 batata:130 arroz:80 cebola:30 cenoura:60|Doure o ` +
      `frango, junte legumes e água e cozinhe até amaciar.
Strogonoff leve ` +
      `de frango|frango:120 iogurte:80 tomate:80 arroz:100|Refogue o ` +
      `frango no tomate e desligue antes de juntar o iogurte.
Galinhada ` +
      `com legumes|arroz:130 coxa:120 cenoura:60 ervilha:40|Doure o frango,` +
      ` junte o arroz cru, os legumes e água e cozinhe.
Escondidinho de ` +
      `frango|mandioca:150 frango:100 queijo:30 tomate:50|Amasse a ` +
      `mandioca, cubra o frango refogado, ponha o queijo e asse.
Arroz, ` +
      `feijão e carne moída com abobrinha|arroz:100 feijao:100 moida:100 ` +
      `abobrinha:100|Refogue a carne e junte a abobrinha em cubos no ` +
      `fim.
Arroz, feijão e bife com cebola|arroz:100 feijao:100 carne:100 ` +
      `cebola:50 salada:50|Sele o bife em frigideira quente e refogue a ` +
      `cebola na mesma.
Picadinho com legumes|carne:100 batata:100 ` +
      `cenoura:60 arroz:80 feijao:80|Doure a carne em cubos e cozinhe com ` +
      `os legumes na pressão.
Macarrão com carne moída e ` +
      `tomate|macarrao:160 moida:100 tomate:100 cebola:30|Faça o molho com ` +
      `tomate fresco e misture ao macarrão.
Macarrão com frango e ` +
      `brócolis|macarrao:160 frango:100 brocolis:80 azeite:8|Cozinhe o ` +
      `macarrão e salteie com o frango e o brócolis.
Macarrão com ` +
      `sardinha|macarrao:160 sardinha:60 tomate:120 cebola:30|Refogue ` +
      `tomate e cebola, junte a sardinha e misture à massa.
Arroz, feijão ` +
      `e lombo assado|arroz:100 feijao:100 porco:100 couve:45|Asse o lombo ` +
      `temperado por 40 minutos e refogue a couve.
Arroz, feijão e peixe ` +
      `assado|arroz:100 feijao:100 peixe:140 salada:80|Asse o filé com ` +
      `limão e cebola por 20 minutos.
Moqueca simples de peixe|peixe:150 ` +
      `tomate:100 cebola:50 arroz:100|Faça camadas na panela, tampe e ` +
      `cozinhe 15 minutos.
Arroz, feijão preto, ovo e couve|arroz:100 ` +
      `preto:120 ovo:100 couve:45 laranja:140|Cozinhe o feijão na pressão. ` +
      `Sirva com ovos, couve e laranja.
Baião de dois|arroz:100 ` +
      `fradinho:120 queijo:40 ovo:50 cebola:30|Refogue a cebola, junte ` +
      `arroz e feijão cozidos e o queijo.
Salada de feijão fradinho com ` +
      `atum|fradinho:150 atum:80 tomate:80 cebola:30 azeite:8|Misture tudo ` +
      `frio e tempere com limão.
Salada de grão-de-bico com ` +
      `frango|grao:100 frango:80 tomate:80 cenoura:60 azeite:8|Misture o ` +
      `grão cozido ao frango desfiado e aos legumes.
Salada de lentilha ` +
      `com ovo|lentilha:150 ovo:100 tomate:80 cenoura:60 azeite:8|Cozinhe ` +
      `a lentilha por 20 minutos, esfrie e monte.
Arroz com lentilha e ` +
      `cebola|arroz:100 lentilha:150 cebola:60 salada:80 azeite:8|Doure a ` +
      `cebola e misture ao arroz com lentilha.
Grão-de-bico ensopado com ` +
      `abóbora|grao:120 abobora:120 arroz:80 couve:45|Cozinhe o grão na ` +
      `pressão e junte a abóbora até desmanchar um pouco.
Tofu refogado ` +
      `com arroz e feijão|tofu:200 arroz:100 feijao:100 cenoura:60|Doure o ` +
      `tofu em cubos com alho e sirva com arroz e feijão.
Feijoada de ` +
      `legumes|preto:180 abobora:100 cenoura:60 couve:45 arroz:100|Cozinhe ` +
      `o feijão com os legumes e tempero verde.
Purê de batata com carne ` +
      `moída|batata:200 leite:50 moida:110 salada:80|Amasse a batata com o ` +
      `leite e sirva com a carne refogada.
Carne de porco com ` +
      `mandioca|porco:100 mandioca:120 feijao:80 salada:80|Doure o porco e ` +
      `cozinhe a mandioca à parte.
Fritada de legumes com arroz|ovo:150 ` +
      `abobrinha:80 tomate:80 arroz:80 feijao:80|Bata os ovos com os ` +
      `legumes e doure tampado.
Arroz, feijão, omelete de ricota|arroz:80 ` +
      `feijao:100 ovo:100 ricota:40 salada:50|Recheie a omelete com ricota ` +
      `amassada.
Frango ensopado com chuchu|coxa:120 chuchu:120 arroz:100 ` +
      `feijao:80|Refogue o frango, junte o chuchu e um pouco de ` +
      `água.
Vagem com carne e arroz|carne:80 vagem:80 arroz:100 ` +
      `feijao:100|Refogue tiras de carne e junte a vagem cozida.`,
    /* lanche */
    `Sanduíche de frango e cenoura|pao:50 frango:60 cenoura:40 ` +
      `iogurte:30|Use o iogurte no lugar da maionese.
Sanduíche de ` +
      `atum|pao:50 atum:50 tomate:50 iogurte:30|Misture atum e iogurte e ` +
      `monte com o tomate.
Sanduíche de ovo|pao:50 ovo:50 iogurte:30 ` +
      `salada:30|Amasse o ovo com o iogurte.
Dois ovos ` +
      `cozidos|ovo:100|Cozinhe por 10 minutos e leve na marmita.
Ovo ` +
      `cozido e banana|ovo:50 banana:70|Cozinhe o ovo por 10 ` +
      `minutos.
Iogurte com aveia|iogurte:170 aveia:30|Misture e, se ` +
      `quiser, leve à geladeira.
Iogurte com morango|iogurte:170 ` +
      `morango:100|Pique os morangos e misture.
Vitamina de maçã|leite:250 ` +
      `maca:130|Bata no liquidificador sem coar.
Leite com ` +
      `banana|leite:250 banana:70|Bata ou coma a fruta à parte.
Banana com ` +
      `pasta de amendoim|banana:70 amendoim:20|Fatie a banana e passe a ` +
      `pasta.
Maçã com pasta de amendoim|maca:130 amendoim:20|Fatie a maçã ` +
      `e passe a pasta.
Creme de ricota com cenoura|ricota:80 cenoura:80 ` +
      `iogurte:40|Bata ricota e iogurte e use palitos de ` +
      `cenoura.
Grão-de-bico crocante e laranja|grao:80 laranja:140|Asse o ` +
      `grão cozido até ficar crocante.
Pastinha de grão-de-bico no ` +
      `pão|grao:60 pao:50 azeite:4|Amasse o grão com limão, alho e ` +
      `azeite.
Mamão com aveia|mamao:200 aveia:20|Polvilhe a aveia no ` +
      `mamão.
Frutas com castanhas|maca:130 banana:70 castanha:15|Pique e ` +
      `misture.
Milho verde e tomate|milho:100 tomate:80|Aqueça o milho e ` +
      `tempere com o tomate.
Queijo branco com tomate|queijo:60 ` +
      `tomate:120|Fatie e tempere com orégano.
Batata-doce com ` +
      `queijo|doce:120 queijo:40|Cozinhe a batata-doce e sirva com o ` +
      `queijo.
Crepioca de frango|ovo:50 tapioca:30 frango:60|Misture ovo ` +
      `e goma, doure e recheie com o frango.`,
    /* jantar */
    `Sopa de frango com legumes|coxa:100 batata:100 cenoura:60 ` +
      `chuchu:80|Cozinhe tudo junto por 30 minutos e desfie o ` +
      `frango.
Canja de galinha|frango:100 arroz:80 cenoura:60 ` +
      `cebola:30|Cozinhe o frango, desfie e junte o arroz e a ` +
      `cenoura.
Sopa de feijão com macarrão|feijao:150 macarrao:60 ` +
      `couve:45 ovo:50|Bata o feijão, junte o macarrão e a couve e sirva ` +
      `com ovo.
Sopa de lentilha com frango|lentilha:120 frango:70 ` +
      `cenoura:60 abobora:80|Cozinhe a lentilha com os legumes e junte o ` +
      `frango.
Caldo verde com frango|batata:150 couve:60 frango:100 ` +
      `cebola:30|Bata a batata cozida, junte couve fina e frango.
Creme de ` +
      `abóbora com frango|abobora:200 frango:100 cebola:30 leite:50|Bata a ` +
      `abóbora cozida e misture o frango desfiado.
Caldo de mandioca com ` +
      `carne|mandioca:120 carne:90 tomate:80 cebola:30|Cozinhe na pressão ` +
      `e amasse parte da mandioca.
Sopa de carne moída e repolho|moida:100 ` +
      `repolho:100 batata:100 tomate:80|Refogue a carne, junte água e os ` +
      `legumes.
Sopa de grão-de-bico|grao:120 cenoura:60 abobrinha:100 ` +
      `cebola:30 azeite:8|Cozinhe o grão na pressão e junte os ` +
      `legumes.
Omelete de forno com legumes|ovo:150 abobrinha:80 ` +
      `tomate:60 queijo:30|Bata tudo e asse por 25 minutos.
Omelete com ` +
      `batata-doce|ovo:150 doce:100 salada:80|Faça a omelete e sirva com a ` +
      `batata cozida.
Ovos ao molho com pão|ovo:100 tomate:150 cebola:30 ` +
      `paof:50|Faça o molho, quebre os ovos dentro e tampe.
Frango ` +
      `grelhado com salada e batata|frango:120 batata:130 salada:80 ` +
      `beterraba:80 azeite:8|Grelhe o filé e monte com a salada.
Frango ` +
      `com repolho refogado|coxa:130 repolho:140 arroz:80|Refogue o ` +
      `repolho rapidamente e sirva com o frango.
Sobras de arroz com ` +
      `frango e milho|arroz:100 frango:100 milho:60 tomate:60|Salteie tudo ` +
      `na frigideira.
Panqueca de aveia com carne|aveia:30 ovo:50 leite:80 ` +
      `moida:80 tomate:80|Bata a massa, doure e recheie com a carne.
Peixe ` +
      `com purê de abóbora|peixe:140 abobora:200 vagem:80 azeite:8|Asse o ` +
      `peixe e amasse a abóbora cozida.
Peixe ensopado com ` +
      `batata|peixe:140 batata:150 tomate:80 cebola:40|Cozinhe em camadas ` +
      `por 20 minutos.
Sardinha assada com mandioca|sardinha:80 ` +
      `mandioca:120 salada:80|Aqueça a sardinha no forno e sirva com a ` +
      `mandioca.
Cuscuz com carne moída|cuscuz:150 moida:100 tomate:80 ` +
      `cebola:30|Refogue a carne e sirva sobre o cuscuz.
Lombo com ` +
      `abobrinha e arroz|porco:100 abobrinha:120 arroz:80 tomate:60|Grelhe ` +
      `o lombo e refogue a abobrinha.
Carne com legumes no vapor|carne:100 ` +
      `brocolis:100 cenoura:80 batata:100|Grelhe a carne e cozinhe os ` +
      `legumes no vapor.
Feijão fradinho com ovo e couve|fradinho:150 ` +
      `ovo:100 couve:45 tomate:60|Refogue a couve e junte o feijão ` +
      `cozido.
Lentilha refogada com ovo|lentilha:180 ovo:100 tomate:80 ` +
      `cebola:30|Refogue a lentilha cozida e sirva com ovos.
Tofu mexido ` +
      `com legumes|tofu:200 tomate:80 cenoura:60 doce:100 ` +
      `azeite:4|Esfarele o tofu e refogue com açafrão e ` +
      `legumes.
Grão-de-bico com tomate e arroz|grao:120 tomate:120 ` +
      `cebola:40 arroz:80|Refogue o tomate e cozinhe o grão no ` +
      `molho.
Macarrão ao alho com frango e abobrinha|macarrao:120 ` +
      `frango:100 abobrinha:120 azeite:4|Doure o alho, junte frango e ` +
      `abobrinha em tiras e a massa.`,
  ],
};

/* Junta as receitas ao cardápio: kcal, proteína e etiquetas saem dos ingredientes. */
window.RECEITAS.juntar = function (FOOD, CP, MENU) {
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
  for (const [k, v] of Object.entries({ ...this.food, ...regioes?.food })) {
    const [nome, kcal, prot, porcao, gramas, custo, pop] = v;
    FOOD[k] = [nome, kcal, prot, porcao, gramas];
    CP[k] = [custo, pop];
  }
  CP.azeite ??= [0.3, 1];
  const receita = linha => {
    const [nome, ing, preparo] = linha.split('|');
    const q = ing.split(' ').map(x => {
      const [k, g] = x.split(':');
      return [k, +g];
    });
    const f = q.map(x => x[0]);
    const tem = lista => f.some(k => lista.includes(k));
    const soma = j => q.reduce((s, [k, g]) => s + (FOOD[k][j] * g) / 100, 0);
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
  const ler = bloco => bloco.split('\n').map(receita);
  this.menu.forEach((bloco, i) => MENU[i][1].push(...ler(bloco)));
  /* o 8º campo marca a região do prato */
  for (const [r, blocos] of Object.entries(regioes?.menu || {})) {
    blocos.forEach((bloco, i) => MENU[i][1].push(...ler(bloco).map(x => [...x, r])));
  }
};

/* Mais proteína e energia para quem não come nada de origem animal (e sem glúten).
   Um grupo por refeição: café da manhã, almoço, lanche e jantar. */
const VEGETAIS = [
  [
    'Tofu mexido com cuscuz|tofu:150 cuscuz:120 tomate:60|Esfarele o tofu, doure e sirva sobre o cuscuz.',
    'Cuscuz com feijão fradinho e amendoim|cuscuz:120 fradinho:100 amendoim:20|Misture o ' +
      'fradinho e a pasta ao cuscuz.',
    'Mandioca com grão-de-bico e tomate|mandioca:120 grao:100 tomate:60|Refogue o grão ' +
      'com tomate e sirva com a mandioca.',
    'Batata-doce com tofu|doce:150 tofu:150|Cozinhe a batata-doce e doure o tofu em fatias.',
  ],
  [
    'Arroz, feijão, tofu e couve|arroz:100 feijao:120 tofu:150 couve:45|Doure o tofu com ' +
      'alho e refogue a couve.',
    'Arroz integral, lentilha e tofu|integral:100 lentilha:150 tofu:120 ' +
      'cenoura:60|Cozinhe a lentilha e junte o tofu dourado.',
    'Arroz, feijão preto e grão-de-bico|arroz:100 preto:120 grao:100 salada:60 ' +
      'azeite:8|Sirva o grão temperado sobre a salada.',
  ],
  [
    'Grão-de-bico assado com castanha|grao:100 castanha:15|Asse o grão até ficar crocante ' +
      'e misture a castanha.',
    'Tofu grelhado com tomate|tofu:200 tomate:100 azeite:4|Grelhe o tofu em fatias e tempere.',
    'Banana com amendoim e castanha|banana:70 amendoim:20 castanha:15|Fatie a banana e cubra.',
  ],
  [
    'Sopa de lentilha com tofu|lentilha:150 tofu:120 cenoura:60 abobora:100|Cozinhe a ' +
      'lentilha com os legumes e junte o tofu.',
    'Feijão fradinho com tofu e arroz|fradinho:130 tofu:120 arroz:80 tomate:80|Refogue o ' +
      'tofu e misture ao fradinho.',
    'Grão-de-bico com mandioca e couve|grao:130 mandioca:100 couve:45 azeite:8|Refogue o ' +
      'grão e a couve e sirva com a mandioca.',
  ],
];
window.RECEITAS.menu = window.RECEITAS.menu.map((bloco, i) => [bloco, ...VEGETAIS[i]].join('\n'));
