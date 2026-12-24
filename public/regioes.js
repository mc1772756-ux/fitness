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
    musculo: ['Carne bovina (músculo)', 194, 31.2, '3 pedaços', 100, 3.8, 2],
    polenta: ['Polenta', 103, 2.3, '2 fatias', 150, 0.5, 1],
    pinhao: ['Pinhão cozido', 174, 3, '10 unidades', 80, 1.6, 3],
  },
  /* por região: café da manhã, almoço, lanche, jantar. Linha: nome | ingrediente:gramas | preparo */
  menu: {
    n: [
      `Tapioca com ovo e banana|tapioca:60 ovo:100 banana:70|Faça a ` +
        `tapioca, recheie com o ovo mexido e sirva com a banana.
Açaí com ` +
        `banana e aveia|acai:200 banana:70 aveia:20|Bata a polpa com a ` +
        `banana, sem açúcar, e cubra com aveia.
Mandioca com ovo e ` +
        `mamão|mandioca:120 ovo:100 mamao:150|Cozinhe a mandioca e sirva com ` +
        `os ovos e a fruta.`,
      `Peixe no tucupi com arroz|peixe:150 tucupi:150 arroz:100 ` +
        `couve:45|Ferva o tucupi com alho e ervas, junte o peixe e cozinhe ` +
        `15 minutos.
Pintado grelhado com feijão fradinho|pintado:130 ` +
        `fradinho:120 arroz:80 tomate:80|Grelhe a posta e sirva com o feijão ` +
        `e tomate.
Frango com tucupi e mandioca|coxa:120 tucupi:100 ` +
        `mandioca:120 couve:45|Doure o frango e termine o cozimento no ` +
        `tucupi.`,
      `Creme de cupuaçu com iogurte|cupuacu:100 iogurte:170|Bata a polpa com o iogurte.
Açaí com castanha|acai:150 castanha:15|Bata a polpa e cubra com a castanha picada.`,
      `Caldeirada de peixe|peixe:150 batata:100 tomate:100 ` +
        `cebola:40|Cozinhe em camadas, com cheiro-verde, por 20 ` +
        `minutos.
Pintado assado com cará|pintado:120 cara:150 ` +
        `salada:60|Asse o peixe com limão e sirva com o cará cozido.`,
    ],
    ne: [
      `Cuscuz com frango e queijo branco|cuscuz:120 frango:60 ` +
        `queijo:30|Cozinhe o cuscuz no vapor e cubra com o frango e o ` +
        `queijo.
Macaxeira com ovo|mandioca:150 ovo:100|Cozinhe a macaxeira ` +
        `e sirva com os ovos mexidos.
Cará com ovo e café sem ` +
        `açúcar|cara:150 ovo:100|Cozinhe o cará e sirva com o ovo.`,
      `Baião de fradinho com frango|arroz:80 fradinho:120 frango:100 ` +
        `cebola:30 tomate:50|Refogue o frango e misture o arroz e o ` +
        `feijão.
Peixe com maxixe e fradinho|peixe:140 maxixe:100 arroz:80 ` +
        `fradinho:80|Cozinhe o peixe com maxixe e tomate e sirva com arroz e ` +
        `feijão.
Carne cozida com maxixe e macaxeira|musculo:100 maxixe:100 ` +
        `mandioca:120 feijao:80|Cozinhe a carne na pressão e junte os ` +
        `legumes no fim.
Galinha guisada com cuscuz|coxa:130 cuscuz:120 ` +
        `tomate:80 cebola:30|Refogue o frango, pingue água até amaciar e ` +
        `sirva com cuscuz.`,
      `Caju e castanha|caju:150 castanha:20|Lave os cajus, fatie e coma com as castanhas.
Goiaba com queijo branco|goiaba:150 queijo:40|Fatie a goiaba e o queijo.`,
      `Cuscuz com ovo, cebola e tomate|cuscuz:120 ovo:100 cebola:30 ` +
        `tomate:60|Refogue cebola e tomate, mexa os ovos e sirva no ` +
        `cuscuz.
Sopa de macaxeira com carne|mandioca:120 musculo:90 ` +
        `tomate:60 cebola:30|Cozinhe na pressão e amasse parte da macaxeira.`,
    ],
    co: [
      `Pão integral com ovo e goiaba|pao:50 ovo:100 goiaba:150|Mexa os ` +
        `ovos, monte o pão e coma a fruta.
Mandioca com queijo e ` +
        `leite|mandioca:120 queijo:40 leite:200|Cozinhe a mandioca e sirva ` +
        `com o queijo e o leite.`,
      `Arroz com pequi e frango|arroz:100 pequi:30 coxa:130 ` +
        `salada:60|Refogue o frango, junte pequi e arroz. Não morda o ` +
        `caroço: tem espinhos.
Pintado com mandioca e salada|pintado:130 ` +
        `mandioca:120 salada:80|Grelhe o peixe e cozinhe a ` +
        `mandioca.
Galinhada com pequi|arroz:120 frango:100 pequi:30 ` +
        `cenoura:60|Cozinhe tudo na mesma panela. Não morda o caroço: tem ` +
        `espinhos.
Carne com quiabo, arroz e feijão|musculo:100 quiabo:80 ` +
        `arroz:100 feijao:80|Cozinhe a carne e junte o quiabo refogado.`,
      `Goiaba com iogurte|goiaba:150 iogurte:170|Pique a goiaba e misture.
Milho cozido com queijo|milho:100 queijo:30|Aqueça o milho e sirva com o queijo.`,
      `Caldo de pintado|pintado:120 mandioca:100 tomate:80 ` +
        `cebola:30|Cozinhe a mandioca, amasse e junte o peixe em ` +
        `cubos.
Arroz de carne com abóbora|musculo:90 arroz:90 abobora:120 ` +
        `cebola:30|Desfie a carne cozida e misture com o arroz e a abóbora.`,
    ],
    se: [
      `Pão com queijo branco e mamão|pao:50 queijo:40 mamao:150 ` +
        `leite:200|Monte o pão e sirva com a fruta e o leite.
Cará com ` +
        `queijo e ovo|cara:120 queijo:30 ovo:50|Cozinhe o cará e sirva com o ` +
        `ovo e o queijo.`,
      `Frango com quiabo e polenta|coxa:130 quiabo:80 polenta:150 ` +
        `feijao:80|Doure o frango, refogue o quiabo à parte e junte.
Tutu de ` +
        `feijão com ovo e couve|feijao:150 ovo:100 couve:45 arroz:80 ` +
        `laranja:140|Bata o feijão, engrosse no fogo e sirva com os ` +
        `acompanhamentos.
Carne de panela com batata e cenoura|musculo:110 ` +
        `batata:120 cenoura:60 arroz:80|Cozinhe a carne na pressão com os ` +
        `legumes.
Virado paulista leve|porco:90 feijao:100 arroz:80 couve:45 ` +
        `laranja:140|Grelhe o lombo e sirva com feijão engrossado e couve.`,
      `Goiaba com queijo minas|goiaba:150 queijo:30|Fatie e sirva.
Vitamina de goiaba|goiaba:150 leite:200|Bata e coe as sementes.`,
      `Polenta com carne desfiada|polenta:200 musculo:90 couve:45|Cozinhe ` +
        `a carne, desfie e sirva sobre a polenta.
Sopa de cará com ` +
        `frango|cara:150 frango:90 cenoura:60 cebola:30|Cozinhe o cará, ` +
        `amasse parte e junte o frango.`,
    ],
    s: [
      `Pão integral com queijo e maçã|pao:50 queijo:40 maca:130 ` +
        `leite:200|Monte o pão e sirva com a fruta e o leite.
Polenta com ` +
        `ovo|polenta:150 ovo:100|Grelhe fatias de polenta e sirva com os ` +
        `ovos.`,
      `Arroz carreteiro magro|arroz:100 musculo:100 tomate:80 cebola:40 ` +
        `salada:60|Refogue a carne cozida desfiada e junte o arroz.
Polenta ` +
        `com frango ao molho|polenta:200 coxa:130 tomate:100 salada:60|Faça ` +
        `o molho com tomate e sirva sobre a polenta.
Arroz, feijão preto e ` +
        `peixe|arroz:100 preto:120 peixe:130 repolho:80|Asse o peixe e ` +
        `refogue o repolho.
Entrevero de pinhão com carne|pinhao:80 carne:90 ` +
        `cebola:40 tomate:80 arroz:80|Salteie a carne com cebola e junte o ` +
        `pinhão cozido.`,
      `Pinhão cozido e laranja|pinhao:80 laranja:140|Cozinhe na pressão ` +
        `por 30 minutos, descasque e coma com a fruta.
Iogurte com ` +
        `maçã|iogurte:170 maca:130|Pique a maçã e misture.`,
      `Sopa de massa com frango|macarrao:100 frango:100 cenoura:60 ` +
        `cebola:30|Cozinhe a massa no caldo do frango desfiado.
Sopa de ` +
        `músculo com legumes|musculo:90 batata:100 cenoura:60 ` +
        `repolho:80|Cozinhe na pressão até a carne desmanchar.`,
    ],
  },
};
