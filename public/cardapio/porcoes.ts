/* Porções dos pratos sem receita, em gramas prontos. Calorias e proteína saem da soma dos
   ingredientes (TACO), e a lista de compras usa as mesmas gramas. */
window.PORCOES = {
  pratos: {
    'Iogurte natural com aveia e morangos': 'iogurte:170 aveia:30 morango:100',
    'Tofu mexido com batata-doce': 'tofu:150 doce:130 azeite:4',
    'Arroz, feijão, ovo frito e salada': 'arroz:150 feijao:100 ovof:50 salada:50',
    'Macarrão com carne moída e salada': 'macarrao:160 moida:90 salada:50 azeite:4',
    'Arroz, feijão, bife acebolado e tomate': 'arroz:150 feijao:100 carne:100 tomate:80 azeite:4',
    'Pouco arroz, bastante feijão, cenoura, tomate e salada':
      'arroz:60 feijao:200 cenoura:60 tomate:80 salada:50 azeite:4',
    'Arroz, feijão, frango grelhado, couve e tomate':
      'arroz:150 feijao:100 frango:100 couve:45 tomate:80 azeite:4',
    'Arroz, lentilha, abóbora assada e salada de folhas':
      'arroz:150 lentilha:150 abobora:150 salada:50 azeite:8',
    'Peixe assado, batata, brócolis e cenoura':
      'peixe:150 batata:200 brocolis:80 cenoura:60 azeite:8',
    'Arroz, feijão, omelete de legumes e salada': 'arroz:120 feijao:100 ovo:100 salada:50 azeite:4',
    'Arroz integral, feijão, peixe assado e salada grande':
      'integral:100 feijao:100 peixe:120 salada:80 azeite:4',
    'Arroz integral, grão-de-bico, couve e abóbora':
      'integral:120 grao:120 couve:45 abobora:100 azeite:4',
    'Milho cozido e uma laranja': 'milho:100 laranja:140',
    'Pipoca de panela e uma maçã': 'pipoca:30 maca:130',
    'Iogurte natural com uma colher de aveia': 'iogurte:170 aveia:15',
    'Arroz, feijão e ovo mexido com tomate': 'arroz:120 feijao:100 ovo:100 tomate:80 azeite:4',
    'Cuscuz com ovo e salada': 'cuscuz:120 ovo:100 salada:50 azeite:4',
    'Sopa de feijão com legumes': 'feijao:200 cenoura:60 batata:130 azeite:4',
    'Sopa de legumes com frango desfiado': 'frango:100 cenoura:80 abobora:150 azeite:4',
    'Omelete com espinafre, batata-doce e salada': 'ovo:100 doce:130 salada:50 azeite:4',
    'Grão-de-bico refogado com legumes e arroz': 'grao:120 arroz:100 cenoura:60 azeite:8',
    'Sanduíche integral de atum com salada': 'pao:50 atum:80 salada:50 azeite:4',
    'Peixe assado com abóbora e salada': 'peixe:150 abobora:150 salada:80 azeite:4',
    'Omelete de legumes com salada': 'ovo:100 tomate:80 salada:80 azeite:4',
    'Sopa de lentilha com legumes': 'lentilha:200 cenoura:60 abobora:100 azeite:4',
  },

  aplicar(FOOD: any, MENU: any) {
    for (const x of MENU.flatMap(([, pratos]: any) => pratos)) {
      const texto = this.pratos[x[0]];
      if (!texto || x[5]) continue;
      const gramas = texto.split(' ').map((t: any) => {
        const [k, g] = t.split(':');
        return [k, +g];
      });
      const soma = (j: number) =>
        gramas.reduce((s: number, [k, g]: any) => s + (FOOD[k][j] * g) / 100, 0);
      x[1] = Math.round(soma(1) / 10) * 10;
      x[2] = Math.round(soma(2));
      x[4] = gramas.map(([k]: any) => k).join(' ');
      x[5] = Object.fromEntries(gramas);
    }
  },
};
