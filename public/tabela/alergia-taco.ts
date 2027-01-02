/* Alimentos da TACO (tabela/dados.js) com algo que o nome não diz. Na dúvida, marcado. */
(() => {
  const LISTA: [string, string][] = [
    ['peixe', 'Dourada de água doce, fresca|Porquinho, cru|Corimba, cru'],
    ['peixe', 'Corimbatá, assado|Corimbatá, cozido'],
    ['peixe gluten', 'Manjuba, frita'],
    ['frutos peixe', 'Tacacá'],
    ['gluten leite ovo soja', 'Farinha, de rosca'],
    ['gluten leite ovo soja', 'Croquete, de carne, cru|Croquete, de carne, frito'],
    ['gluten leite ovo', 'Carne, bovina, contra-filé, à milanesa|Frango, filé, à milanesa'],
    /* receitas de tabela/extras.ts: o que vai dentro e o nome não diz */
    ['gluten leite ovo', 'Bife à milanesa'],
    ['gluten leite ovo soja', 'Empadão de frango|Empadão de carne|Torta de carne'],
    ['gluten leite peixe', 'Peixe à delícia'],
    ['ovo', 'Bife à cavalo, com contra filé|Maria mole|Maria mole, coco queimado'],
    ['ovo peixe', 'Cuscuz, paulista'],
    ['ovo leite soja', 'Salpicão, de frango'],
    ['ovo soja gluten', 'Virado à paulista|Feijão tropeiro mineiro'],
    ['soja gluten', 'Feijoada|Vaca atolada'],
    ['leite soja gluten', 'Mortadela|Salame|Apresuntado|Mandioca, farofa, temperada'],
    ['leite soja gluten', 'Presunto, com capa de gordura|Presunto, sem capa de gordura'],
    ['leite soja gluten', 'Caldo de carne, tablete|Caldo de galinha, tablete'],
    ['leite soja gluten', 'Capuccino, pó|Achocolatado, pó'],
    ['leite gluten', 'Cereais, mingau, milho, infantil'],
    ['gluten', 'Cereal matinal, milho|Cereal matinal, milho, açúcar'],
    ['leite soja', 'Margarina, com óleo hidrogenado, com sal (65% de lipídeos)'],
    ['leite soja', 'Margarina, com óleo hidrogenado, sem sal (80% de lipídeos)'],
    ['leite soja', 'Margarina, com óleo interesterificado, com sal (65%de lipídeos)'],
    ['leite soja', 'Margarina, com óleo interesterificado, sem sal (65% de lipídeos)'],
  ];
  window.ALERGIA_TABELA = window.ALERGIA_TABELA || {};
  for (const [marcas, nomes] of LISTA)
    for (const nome of nomes.split('|')) window.ALERGIA_TABELA[nome] = marcas;
})();
