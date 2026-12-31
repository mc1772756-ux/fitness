/* Fontes científicas do app. Na tela, aparecem só no Perfil.
   Conferidas no PubMed em 2026-12-24.
   Regras comparadas com as diretrizes em 2026-12-31: docs/REGRAS-SAUDE.md. */
const SRC = {
  dm: ['Diabetes: ADA, Standards of Care 2026', 'https://doi.org/10.2337/dc26-S005'],
  ex: ['Exercício no diabetes: ADA, 2016', 'https://doi.org/10.2337/dc16-1728'],
  dm1: [
    'Glicemia no treino: consenso sobre diabetes tipo 1, 2017',
    'https://doi.org/10.1016/S2213-8587(17)30014-1',
  ],
  glp: [
    'Semaglutida e similares: consenso ACLM, ASN, OMA e TOS, 2025',
    'https://doi.org/10.1002/oby.24336',
  ],
  has: [
    'Pressão alta: Diretriz Brasileira de Hipertensão 2025',
    'https://doi.org/10.36660/abc.20250624',
  ],
  pressaoTreino: [
    'Limite de pressão no treino, 160 por 100: Reabilitação Cardiovascular, SBC, 2020',
    'https://doi.org/10.36660/abc.20200407',
  ],
  forca: ['Musculação e coração: AHA, 2023', 'https://doi.org/10.1161/CIR.0000000000001189'],
  dis: [
    'Colesterol: Diretriz Brasileira de Dislipidemias 2025',
    'https://doi.org/10.36660/abc.20250640',
  ],
  estat: [
    'Dor muscular e estatina: consenso europeu, 2015',
    'https://doi.org/10.1093/eurheartj/ehv043',
  ],
  sglt: [
    'Cetoacidose e remédios SGLT2: consenso internacional, 2019',
    'https://doi.org/10.2337/dc18-2316',
  ],
  sinais: [
    'Sinais de alerta no exercício: ACSM, 2015',
    'https://doi.org/10.1249/MSS.0000000000000664',
  ],
  jovem: [
    'Musculação para jovens: consenso internacional, 2014',
    'https://doi.org/10.1136/bjsports-2013-092952',
  ],
  oms: [
    'Atividade física: diretrizes da OMS, 2020',
    'https://doi.org/10.1136/bjsports-2020-102955',
  ],
  gest: [
    'Exercício na gravidez: diretriz canadense, 2019',
    'https://doi.org/10.1136/bjsports-2018-100056',
  ],
  safra: [
    'Frutas e verduras da época: mapa de sazonalidade da CEAGESP, 2025',
    'https://ceagesp.gov.br/wp-content/uploads/2015/06/' +
      'Mapa-Sazonalidade-Vol_04ABR25-vs-comunica%C3%A7%C3%A3o.pdf',
  ],
};
/* Fontes usadas em textos das outras abas, agrupadas por assunto */
const doi = (d: string) => 'https://doi.org/' + d;
const OUTRAS: [string, string[][]][] = [
  [
    'Treino',
    [
      ['Séries por semana e músculo, 2017', doi('10.1080/02640414.2016.1210197')],
      ['Frequência semanal de treino, 2016', doi('10.1007/s40279-016-0543-8')],
      ['Descanso entre séries: ACSM, 2009', doi('10.1249/MSS.0b013e3181915670')],
      ['Pausas para quem fica sentado, 2022', doi('10.1007/s40279-022-01649-4')],
      ['Atividade física: OMS, 2020', 'https://www.who.int/publications/i/item/9789240015128'],
    ],
  ],
  [
    'Comida',
    [
      ['Energia na gravidez, amamentação e antes dos 18: IOM, 2005', doi('10.17226/10490')],
      ['Proteína: ISSN, 2017', doi('10.1186/s12970-017-0177-8')],
      ['Creatina, dose e segurança: ISSN, 2017', doi('10.1186/s12970-017-0173-z')],
      ['Creatina e massa magra, 2022', doi('10.1016/j.nut.2022.111791')],
      ['Creatina em vegetarianos, 2020', doi('10.3390/ijerph17093041')],
      ['Creatina e exame de creatinina, 2025', 'https://pubmed.ncbi.nlm.nih.gov/41199218/'],
      [
        'Creatina, máximo de 5 g: ANVISA, IN 373/2025',
        'https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto' +
          '&tipo=INM&numeroAto=00000373&valorAno=2025&orgao=DC%2FANVISA%2FMS' +
          '&cod_menu=8542&cod_modulo=310&seqAto=000&link=S',
      ],
      [
        'Whey e creatina em menores: Sociedade Brasileira de Pediatria, 2026',
        'https://www.sbp.com.br/pediatras-alertam-sobre-perigos-do-uso-de-suplementos-' +
          'proteicos-de-whey-protein-e-creatina-por-criancas-e-adolescentes/',
      ],
      [
        'Alimentos que causam alergia: ANVISA, RDC 727/2022',
        'https://antigo.anvisa.gov.br/documents/10181/6370610/RDC_727_2022_.pdf',
      ],
      [
        'Tabela TACO, 4ª ed. (NEPA/UNICAMP, 2011)',
        'https://nepa.unicamp.br/publicacoes/tabela-taco-pdf/',
      ],
      ['Calorias em bebida saciam menos, 2000', doi('10.1038/sj.ijo.0801229')],
      ['Bebidas fora da TACO: USDA FoodData Central', 'https://fdc.nal.usda.gov/'],
      [
        'Bebidas fora da TACO: CoFID, Reino Unido',
        'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
      ],
      [
        'Medidas caseiras: IBGE, POF 2008 a 2009',
        'https://biblioteca.ibge.gov.br/visualizacao/livros/liv50000.pdf',
      ],
      [
        'Peso da carne crua e pronta: USDA Food Buying Guide',
        'https://foodbuyingguide.fns.usda.gov/FoodComponents/ResourceMeat',
      ],
      [
        'Marmita na geladeira e no congelador: USDA FSIS',
        'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/' +
          'food-safety-basics/leftovers-and-food-safety',
      ],
      [
        'O que não congela bem: Oregon State University',
        'https://extension.oregonstate.edu/food/home-food-safety-storage/' +
          'foods-do-not-freeze-well-sp-50-766',
      ],
      [
        'Preços: cesta básica Procon-SP e Dieese, setembro de 2026',
        'https://www.procon.sp.gov.br/wp-content/uploads/2026/10/' +
          'CB-setembro-2026-com-comparativo-anual.pdf',
      ],
    ],
  ],
  [
    'Passo da semana',
    [
      [
        'Frutas, verduras, fibra e açúcar: OMS, 2026',
        'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
      ],
      [
        'Feijão e comida de verdade: Guia Alimentar, 2014',
        'https://bvsms.saude.gov.br/bvs/publicacoes/' +
          'guia_alimentar_populacao_brasileira_2ed.pdf',
      ],
      ['Meta e registro em degraus, 2017', doi('10.1186/s12966-017-0494-y')],
      ['Tempo para formar um hábito, 2024', doi('10.3390/healthcare12232488')],
      ['Carboidrato com insulina em dose fixa: ADA, 2026', doi('10.2337/dc26-S005')],
      ['Transtorno alimentar: NICE NG69', 'https://www.nice.org.uk/guidance/ng69'],
      [
        'Doença renal: KDIGO, 2024',
        'https://kdigo.org/wp-content/uploads/2025/01/' +
          'Key-Takeaways_KDIGO-2024-CKD-Guideline_People-Living-with-CKD.pdf',
      ],
    ],
  ],
  [
    'Corpo e medidas',
    [
      ['Gordura pela cintura (RFM), 2018', doi('10.1038/s41598-018-29362-1')],
      ['Gordura pelo IMC (CUN-BAE), 2012', doi('10.2337/dc11-1334')],
      ['Cintura e altura: risco, 2010', doi('10.1017/S0954422410000144')],
      ['Exercício e gordura da barriga, 2021', doi('10.1111/obr.13273')],
      ['Cintura como sinal de saúde, 2020', doi('10.1038/s41574-019-0310-7')],
      ['Panturrilha e músculo, 2021', doi('10.1093/ajcn/nqab029')],
      ['Exercício para perder peso: ACSM, 2009', doi('10.1249/MSS.0b013e3181949333')],
    ],
  ],
];
(() => {
  const caixa = document.getElementById('refS');
  if (!caixa) return;
  const link = ([nome, url]: string[]) =>
    `<li><a href="${url}" target="_blank" rel="noopener">${nome}</a></li>`;
  const grupo = (titulo: string, pares: string[][]) => {
    const unicos = [...new Map(pares.map(x => [x[1], x] as const)).values()];
    return `<details><summary>${titulo}</summary><ul>${unicos.map(link).join('')}</ul></details>`;
  };
  const porque = window.Porque;
  const itens = porque ? [...porque.TREINO, ...porque.DIETA, porque.FALA, porque.PRESSAO] : [];
  const grupos = [
    ['Por que esse treino?', itens.flatMap(i => i.f.map(([n, d]) => [n, doi(d)]))],
    ['Saúde e remédios', Object.values(SRC)],
    ...OUTRAS,
    ['Sono', (globalThis.Sono?.FONTES || []).map(([n, d]) => [n, doi(d)])],
    ...(globalThis.ObjPlanos || []).map(p => ['Plano: ' + p.nome, p.fontes]),
  ];
  caixa.innerHTML =
    '<details><summary><h2>Fontes científicas</h2></summary>' +
    '<p class="dim small">Os estudos e diretrizes por trás das regras do app.</p>' +
    grupos.map(([t, f]) => grupo(t as string, f as string[][])).join('') +
    '</details>';
})();
