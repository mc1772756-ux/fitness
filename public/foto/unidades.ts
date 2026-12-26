/* Alimentos contados em unidades: o peso não fica abaixo de unidades x peso de uma.
   Peso de uma unidade: o da tabela (IBGE). Misto quente: montado com itens da TACO. */
(() => {
  /* só os de tamanho parecido; melancia e abacaxi ficam de fora */
  const CONTAVEIS = [
    'Pão, trigo, francês',
    'Pão, de queijo, assado',
    'Ovo, de galinha, inteiro, cozido/10minutos',
    'Ovo, de galinha, inteiro, frito',
    'Coxinha de frango, frita',
    'Pastel, de carne, frito',
    'Banana, prata, crua',
    'Maçã, Fuji, com casca, crua',
    'Laranja, pêra, crua',
  ];
  /* 2 fatias de pão de forma, 2 de mussarela, 2 de presunto e um pouco de manteiga.
     A TACO só tem o pão de forma integral; o branco tem valores próximos. */
  const PRONTOS: { nome: string; nomes: string[]; partes: [string, number][] }[] = [
    {
      nome: 'Misto quente',
      nomes: [
        'misto quente',
        'misto',
        'misto quente queijo e presunto',
        'misto quente presunto e queijo',
        'sanduiche queijo e presunto',
        'sanduiche presunto e queijo',
      ],
      partes: [
        ['Pão, trigo, forma, integral', 50],
        ['Queijo, mozarela', 40],
        ['Presunto, sem capa de gordura', 30],
        ['Manteiga, com sal', 5],
      ],
    },
  ];
  const linha = (nome: string) => window.TABELA.find(a => a[0] === nome)!;

  function pronto(nome: string): AlimentoUnidade | null {
    const c = window.Casar.chave(nome);
    const x = PRONTOS.find(p => p.nomes.some(n => window.Casar.chave(n) === c));
    if (!x) return null;
    const peso = x.partes.reduce((s, [, g]) => s + g, 0);
    const soma = (i: 1 | 2) => x.partes.reduce((s, [n, g]) => s + (linha(n)[i] * g) / 100, 0);
    return {
      alimento: [x.nome, (soma(1) * 100) / peso, (soma(2) * 100) / peso],
      peso,
    };
  }

  function achar(nome: string): AlimentoUnidade | null {
    const feito = pronto(nome);
    if (feito) return feito;
    const a = window.Casar.achar(nome);
    if (!a || !CONTAVEIS.includes(a[0])) return null;
    const peso = linha(a[0])[3].find(m => m[0] === 'unidade')?.[1];
    return peso ? { alimento: a, peso } : null;
  }

  window.Unidades = { achar, CONTAVEIS };
})();
