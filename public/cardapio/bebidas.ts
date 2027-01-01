// Bebidas prontas: anota calorias e proteína como refeição e soma a água delas na água do dia.
// Por 100 ml. TACO (com a umidade); leite, soja, abacaxi, uva, maçã, manga e refrigerante
// zero: tabelas USDA e CoFID. Acerola: USDA FDC 171687.
// Maracujá, goiaba, manga, caju, morango, mamão e melão: metade fruta (TACO), metade água;
// melancia pura; limão: 1 parte de suco em 5. Todos sem açúcar.
// "Outro suco" é a média dos sucos puros.
(() => {
  // [nome, % de água que conta, kcal, proteína em g, tamanho mais comum em ml]
  // Bebida alcoólica não conta como água.
  const LISTA: Bebida[] = [
    ['Água', 100, 0, 0, 250],
    ['Suco de laranja', 91.3, 33, 0.7, 250],
    ['Suco de uva integral', 84.5, 60, 0.4, 250],
    ['Suco de maçã', 88.2, 46, 0.1, 250],
    ['Suco de abacaxi', 88, 41, 0.3, 250],
    ['Suco de acerola', 94.3, 23, 0.4, 250],
    ['Néctar de manga', 86.6, 51, 0.1, 250],
    ['Suco de tangerina', 90.4, 36, 0.5, 250],
    ['Suco de maracujá', 91, 34, 1, 250],
    ['Suco de goiaba', 93, 27, 0.6, 250],
    ['Suco de manga', 93, 26, 0.5, 250],
    ['Suco de caju', 94, 22, 0.5, 250],
    ['Suco de morango', 95, 15, 0.5, 250],
    ['Suco de mamão', 94, 20, 0.3, 250],
    ['Suco de melão', 95, 15, 0.4, 250],
    ['Suco de melancia', 91, 33, 0.9, 250],
    ['Suco de limão', 99, 4, 0.1, 250],
    ['Outro suco', 89, 41, 0.4, 250],
    ['Leite integral', 88, 61, 3.2, 250],
    ['Leite semidesnatado', 90, 41, 3.5, 250],
    ['Leite desnatado', 91, 34, 3.5, 250],
    ['Bebida de soja sem açúcar', 93, 26, 2.4, 250],
    ['Leite achocolatado', 80.9, 83, 2.1, 250],
    ['Iogurte de morango', 84.6, 70, 2.7, 200],
    ['Refrigerante cola', 91.3, 34, 0, 350],
    ['Refrigerante guaraná', 90, 39, 0, 350],
    // sem rótulo conferido: kcal do guaraná comum da TACO
    ['Guaraná Jesus', 90, 39, 0, 250],
    ['Refrigerante laranja', 88.2, 46, 0, 350],
    ['Refrigerante limão', 89.7, 40, 0, 350],
    ['Refrigerante zero', 99, 0, 0, 350],
    ['Água de coco', 94.3, 22, 0, 250],
    ['Café sem açúcar', 97.4, 9, 0.7, 50],
    ['Chá sem açúcar', 99.4, 2, 0, 200],
    ['Caldo de cana', 81.7, 65, 0, 250],
    ['Isotônico', 93.5, 26, 0, 500],
    ['Cerveja', 0, 41, 0.6, 350],
  ];

  /* 1 colher de sopa de açúcar (24 g, IBGE) num copo de 250 ml: 37 kcal a cada 100 ml */
  const ACUCAR = 37;
  /* suco integral de uva e néctar já são como vêm */
  const adoca = ([nome]: Bebida) => /^(Suco(?! de uva)|Outro suco)/.test(nome);

  function medir(b: Bebida, ml: number, acucar = false): BebidaMedida {
    const [nome, agua] = b;
    const doce = acucar && adoca(b);
    const kcal = b[2] + (doce ? ACUCAR : 0);
    const p = b[3];
    return {
      item: {
        n: `${nome}${doce ? ' com açúcar' : ''}, ${ml} ml`,
        kcal: Math.round((kcal * ml) / 100),
        p: Math.round((p * ml) / 10) / 10,
        q: 1,
      },
      // em copos de 250 ml, com uma casa
      agua: Math.round((ml * agua) / 100 / 25) / 10,
    };
  }

  // o que a foto disse vira uma bebida da lista; sem saber qual é, vale a média dos sucos
  function daFoto(r: { bebida?: unknown; ml?: unknown } | null) {
    const ml = Math.round((Number(r?.ml) || 0) / 10) * 10;
    if (!(ml >= 20 && ml <= 2000)) return null;
    const i = LISTA.findIndex(b => b[0] === r!.bebida);
    return { i: i < 0 ? LISTA.findIndex(b => b[0] === 'Outro suco') : i, ml };
  }

  window.Bebidas = { LISTA, medir, daFoto, adoca };
})();
