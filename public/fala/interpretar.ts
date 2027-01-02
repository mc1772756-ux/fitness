/* Transforma "dois ovos, arroz, feijão e um bife" em itens com gramas.
   Só contas: não lê nem escreve na tela. Valores vêm da TACO (tabela/dados.js) ou do FOOD. */
const Fala = (() => {
  const limpo = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  /* [o que a pessoa diz, alimento, gramas de uma unidade ou porção, gramas por medida]
     "F:chave" usa o FOOD do cardápio para o que a TACO não tem pronto. */
  const APELIDOS: [string, string | null, number, Record<string, number>?][] = [
    ['arroz integral', 'Arroz, integral, cozido', 100, { colher: 25 }],
    ['arroz', 'Arroz, tipo 1, cozido', 100, { colher: 25 }],
    ['feijao preto', 'Feijão, preto, cozido', 100, { colher: 17 }],
    ['feijao', 'Feijão, carioca, cozido', 100, { colher: 17 }],
    ['feijoada', 'Feijoada', 250, { colher: 30 }],
    ['lentilha', 'Lentilha, cozida', 100, { colher: 18 }],
    ['macarrao', 'F:macarrao', 110, { colher: 25, prato: 220 }],
    ['farofa', 'Mandioca, farofa, temperada', 40, { colher: 15 }],
    ['cuscuz', 'Cuscuz, de milho, cozido com sal', 120, {}],
    ['tapioca', 'F:tapioca', 80, {}],
    ['aveia', 'Aveia, flocos, crua', 30, { colher: 15 }],
    ['batata doce', 'Batata, doce, cozida', 100, {}],
    ['batata frita', 'Batata, inglesa, frita', 100, { porcao: 100 }],
    ['batata', 'Batata, inglesa, cozida', 130, {}],
    ['mandioca frita', 'Mandioca, frita', 100, {}],
    ['mandioca', 'Mandioca, cozida', 100, {}],
    ['ovo frito', 'Ovo, de galinha, inteiro, frito', 50, {}],
    ['ovo', 'Ovo, de galinha, inteiro, cozido/10minutos', 50, {}],
    ['frango', 'Frango, peito, sem pele, grelhado', 100, { colher: 25 }],
    ['carne moida', 'Carne, bovina, acém, moído, cozido', 90, { colher: 30 }],
    ['bife', 'Carne, bovina, contra-filé, sem gordura, grelhado', 100, {}],
    ['carne', 'Carne, bovina, patinho, sem gordura, grelhado', 100, { colher: 30 }],
    ['picanha', 'Carne, bovina, picanha, com gordura, grelhada', 100, {}],
    ['lombo', 'Porco, lombo, assado', 90, {}],
    ['linguica', 'Lingüiça, porco, grelhada', 60, {}],
    ['peixe frito', 'Merluza, filé, frito', 120, {}],
    ['peixe', 'Merluza, filé, assado', 120, {}],
    /* "com leite de coco" vira uma palavra só antes de separar os alimentos */
    ['sururu leite coco', 'Sururu com leite de coco', 120, {}],
    ['sururu', 'Sururu, cozido', 100, {}],
    ['rocambole carne moida', 'Rocambole de carne moída', 100, { fatia: 100 }],
    ['rocambole carne', 'Rocambole de carne moída', 100, { fatia: 100 }],
    ['rocambole batata', 'Rocambole de carne moída', 100, { fatia: 100 }],
    ['bife milanesa', 'Bife à milanesa', 100, { bife: 100 }],
    ['bife empanado', 'Bife à milanesa', 100, { bife: 100 }],
    ['isca frango', 'Frango, peito, sem pele, grelhado', 100, {}],
    ['tira frango', 'Frango, peito, sem pele, grelhado', 100, {}],
    ['isca frango empanada', 'Frango, filé, à milanesa', 100, {}],
    ['isca frango empanado', 'Frango, filé, à milanesa', 100, {}],
    ['tira frango empanada', 'Frango, filé, à milanesa', 100, {}],
    ['tira frango empanado', 'Frango, filé, à milanesa', 100, {}],
    ['rolo carne', 'Rocambole de carne moída', 100, { fatia: 100 }],
    ['rolo carne moida', 'Rocambole de carne moída', 100, { fatia: 100 }],
    /* outro recheio: melhor não entender do que trocar de prato */
    ['rocambole batata doce', null, 0, {}],
    ['rocambole frango', null, 0, {}],
    ['peixe a delicia', 'Peixe à delícia', 200, { fatia: 200 }],
    ['peixe delicia', 'Peixe à delícia', 200, { fatia: 200 }],
    ['salmao', 'Salmão, sem pele, fresco, grelhado', 120, {}],
    ['sardinha', 'Sardinha, conserva em óleo', 60, {}],
    ['atum', 'Atum, conserva em óleo', 60, {}],
    ['pao integral', 'Pão, trigo, forma, integral', 25, {}],
    ['pao', 'Pão, trigo, francês', 50, {}],
    ['manteiga', 'Manteiga, com sal', 10, { colher: 10 }],
    ['queijo', 'Queijo, minas, frescal', 30, {}],
    ['mussarela', 'Queijo, mozarela', 20, {}],
    ['queijo prato', 'Queijo, prato', 15, {}],
    ['cheddar', 'Queijo, cheddar', 20, {}],
    ['queijo cheddar', 'Queijo, cheddar', 20, {}],
    ['cheddar cremoso', 'Queijo, cheddar cremoso', 30, { colher: 30 }],
    ['empadao', 'Empadão de frango', 150, {}],
    ['empadao frango', 'Empadão de frango', 150, {}],
    ['empadao carne', 'Empadão de carne', 150, {}],
    ['torta carne', 'Torta de carne', 120, {}],
    ['whey', 'Whey protein', 30, {}],
    ['albumina', 'Albumina (clara de ovo em pó)', 30, {}],
    ['barra proteina', 'Barra de proteína', 45, {}],
    ['requeijao', 'Queijo, requeijão, cremoso', 30, { colher: 30 }],
    ['iogurte', 'Iogurte, natural', 170, {}],
    ['leite coco', 'Leite, de coco', 20, { colher: 20 }],
    ['leite', 'F:leite', 200, { copo: 200, xicara: 200 }],
    ['cafe', 'Café, infusão 10%', 50, { copo: 150, xicara: 50 }],
    ['refrigerante', 'Refrigerante, tipo cola', 350, { copo: 240, lata: 350 }],
    ['suco acerola', 'Acerola, suco', 240, { copo: 240 }],
    ['suco abacaxi', 'Suco de abacaxi', 240, { copo: 240 }],
    ['suco abacaxi adocado', 'Suco de abacaxi com açúcar', 240, { copo: 240 }],
    ['suco tangerina', 'Suco de tangerina', 240, { copo: 240 }],
    ['suco tangerina adocado', 'Suco de tangerina com açúcar', 240, { copo: 240 }],
    ['suco maca', 'Suco de maçã', 240, { copo: 240 }],
    ['suco maca adocado', 'Suco de maçã com açúcar', 240, { copo: 240 }],
    ['suco maracuja', 'Suco de maracujá', 240, { copo: 240 }],
    ['suco maracuja adocado', 'Suco de maracujá com açúcar', 240, { copo: 240 }],
    ['suco goiaba', 'Suco de goiaba', 240, { copo: 240 }],
    ['suco goiaba adocado', 'Suco de goiaba com açúcar', 240, { copo: 240 }],
    ['suco manga', 'Suco de manga', 240, { copo: 240 }],
    ['suco manga adocado', 'Suco de manga com açúcar', 240, { copo: 240 }],
    ['suco caju', 'Suco de caju', 240, { copo: 240 }],
    ['suco caju adocado', 'Suco de caju com açúcar', 240, { copo: 240 }],
    ['suco morango', 'Suco de morango', 240, { copo: 240 }],
    ['suco morango adocado', 'Suco de morango com açúcar', 240, { copo: 240 }],
    ['suco mamao', 'Suco de mamão', 240, { copo: 240 }],
    ['suco mamao adocado', 'Suco de mamão com açúcar', 240, { copo: 240 }],
    ['suco melao', 'Suco de melão', 240, { copo: 240 }],
    ['suco melao adocado', 'Suco de melão com açúcar', 240, { copo: 240 }],
    ['suco melancia', 'Suco de melancia', 240, { copo: 240 }],
    ['suco melancia adocado', 'Suco de melancia com açúcar', 240, { copo: 240 }],
    ['suco limao', 'Suco de limão', 240, { copo: 240 }],
    ['suco limao adocado', 'Suco de limão com açúcar', 240, { copo: 240 }],
    ['suco uva', 'Suco de uva integral', 240, { copo: 240 }],
    ['suco laranja adocado', 'Suco de laranja com açúcar', 240, { copo: 240 }],
    ['suco acerola adocado', 'Suco de acerola com açúcar', 240, { copo: 240 }],
    ['suco adocado', 'Suco de laranja com açúcar', 240, { copo: 240 }],
    ['limonada', 'Suco de limão', 240, { copo: 240 }],
    ['limonada adocado', 'Suco de limão com açúcar', 240, { copo: 240 }],
    ['suco laranja', 'Laranja, pêra, suco', 240, { copo: 240 }],
    ['suco', 'Laranja, pêra, suco', 240, { copo: 240 }],
    ['pera', 'Pêra, Williams, crua', 130, {}],
    ['salada tomate', 'Tomate, com semente, cru', 80, {}],
    /* não está na tabela: melhor dizer que não entendeu do que chamar de queijo */
    ['pao queijo', null, 0, {}],
    ['banana', 'Banana, prata, crua', 75, {}],
    ['maca', 'Maçã, Fuji, com casca, crua', 130, {}],
    ['laranja', 'Laranja, pêra, crua', 130, {}],
    ['mamao', 'Mamão, Papaia, cru', 150, {}],
    ['alface', 'Alface, crespa, crua', 30, {}],
    ['salada', 'Alface, crespa, crua', 80, {}],
    ['tomate', 'Tomate, com semente, cru', 60, { fatia: 20 }],
    ['chocolate', 'Chocolate, ao leite', 25, {}],
    ['achocolatado', 'Achocolatado, pó', 16, { colher: 16 }],
    ['nescau', 'Achocolatado, pó', 16, { colher: 16 }],
    ['toddy', 'Achocolatado, pó', 16, { colher: 16 }],
    ['leite achocolatado', 'Leite, de vaca, achocolatado', 200, { copo: 200, xicara: 200 }],
    /* gíria e apelido */
    ['cacetinho', 'Pão, trigo, francês', 50, {}],
    ['pao de sal', 'Pão, trigo, francês', 50, {}],
    ['macaxeira', 'Mandioca, cozida', 100, {}],
    ['aipim', 'Mandioca, cozida', 100, {}],
    ['cafezinho', 'Café, infusão 10%', 50, { xicara: 50 }],
    ['refri', 'Refrigerante, tipo cola', 350, { copo: 240, lata: 350 }],
    ['ovinho', 'Ovo, de galinha, inteiro, cozido/10minutos', 50, {}],
    ['franguinho', 'Frango, peito, sem pele, grelhado', 100, {}],
    ['biscoito', 'Biscoito, salgado, cream cracker', 7, {}],
    /* tabela/almoco.ts */
    ...(window.ALMOCO || []).flatMap(([n, apelidos, gramas]) =>
      apelidos.split('|').map((a): (typeof APELIDOS)[number] => [a, n, gramas, {}]),
    ),
  ];
  /* gramas de uma medida quando o alimento não diz outra */
  const MEDIDAS: Record<string, number> = {
    colher: 20,
    concha: 100,
    copo: 200,
    xicara: 150,
    fatia: 30,
    lata: 350,
    prato: 250,
  };
  const NUMEROS: Record<string, number> = {
    um: 1,
    uma: 1,
    dois: 2,
    duas: 2,
    tres: 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
    oito: 8,
    nove: 9,
    dez: 10,
    meio: 0.5,
    meia: 0.5,
  };
  /* unidade dita: não muda o peso de uma unidade do alimento */
  const UNIDADE = 'unidades?|pedacos?|bifes?|files?|gomos?|porc(?:ao|oes)|potes?';
  const MEDIDA = 'colher(?:es)?|conchas?|copos?|xicaras?|fatias?|latas?|pratos?|gramas?|g';

  function alimento(nome: string): AlimentoTaco {
    if (!nome.startsWith('F:')) return window.TABELA.find(a => a[0] == nome)!;
    const f = window.FOOD[nome.slice(2)];
    return [f[0], f[1], f[2], []];
  }

  /* o apelido mais comprido que aparece no trecho, no singular ou no plural */
  function achar(trecho: string) {
    const t = ` ${trecho.replace(/(\S)(es|s)\b/g, '$1$2')} `;
    const bate = (a: string) =>
      new RegExp(` ${a.split(' ').join('(?:s|es)? ')}(?:s|es)? `).test(t) ||
      (a == 'pao' && / paes /.test(t));
    return APELIDOS.filter(([a]) => bate(a)).sort((x, y) => y[0]!.length - x[0]!.length)[0];
  }

  function quantidade(trecho: string) {
    const n = trecho.match(/\d+(?:[.,]\d+)?/);
    let q = n ? +n[0].replace(',', '.') : null;
    if (q === null) {
      const palavra = trecho.split(' ').find(p => p in NUMEROS);
      q = palavra ? NUMEROS[palavra] : 1;
    }
    return /\be (meio|meia)\b/.test(trecho) && q! >= 1 ? q! + 0.5 : q;
  }

  /* um trecho vira {alimento, gramas} ou null */
  function item(trecho: string) {
    const achado = achar(trecho);
    if (!achado?.[1]) return null;
    const [, nome, porcao, proprias] = achado;
    const med = trecho.match(new RegExp(`\\b(?:${MEDIDA})\\b`))?.[0];
    const q = quantidade(trecho);
    let um = porcao;
    if (med) {
      if (/^g/.test(med)) um = 1;
      else {
        const base = med.replace(/^colheres$/, 'colher').replace(/s$/, '');
        um = proprias![base] ?? MEDIDAS[base];
      }
    }
    const gramas = Math.round(um! * q!);
    if (!(gramas > 0 && gramas <= 3000)) return null;
    return { alimento: alimento(nome!), gramas };
  }

  function interpretar(frase: string) {
    const itens = [],
      naoAchei = [];
    const trechos = limpo(frase)
      /* "sem leite" e "não comi carne" não entram */
      .replace(/\bsem\b/g, ', sem')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\b(sururu)(?: cozido)?,? (?:com|no|ao|em) leite de coco\b/g, '$1 leite coco')
      /* "suco natural de caju": o adjetivo não pode esconder a fruta */
      .replace(/\bsuco(?: natural| integral| gelado)+\b/g, 'suco')
      /* "suco com açúcar" é uma coisa só: açúcar antes, no meio ou depois */
      .replace(/\bsuco com acucar (de [a-z]+)/g, 'suco $1 adocado')
      .replace(/\bcom acucar,? (suco(?: de [a-z]+)?|limonada)\b/g, '$1 adocado')
      .replace(
        new RegExp(
          '\\b(suco(?: de [a-z]+)?|limonada)(?: natural| integral| gelad[oa]| com gelo)*' +
            '(?:,| e)? (?:com |e )(?:muito |pouco |um pouco de )?acucar\\b',
          'g',
        ),
        '$1 adocado',
      )
      /* "à milanesa": o "a" não pode separar o bife do preparo */
      .replace(/\ba (milanesa|parmegiana|bolonhesa)\b/g, '$1')
      /* pratos com "com" ou "e" no nome continuam um prato só */
      .replace(/\bmacarrao (?:ao |no )?alho e oleo\b/g, 'macarrao alho oleo')
      .replace(/\bfrango com quiabo\b/g, 'frango quiabo')
      .replace(/\barroz com galinha\b/g, 'galinhada')
      .replace(/\bcarne(?:(?: de)? panela)? com batatas?\b/g, 'carne panela batata')
      .replace(/\b(panqueca|almondegas?) (?:com|ao) (carne|molho)\b/g, '$1 $2')
      /* "rocambole com carne" é um prato só */
      .replace(
        /\brocambole(?: de batata| recheado| salgado)* (?:com|de) carne(?: moida)?\b/g,
        'rocambole carne',
      )
      .split(/\s*(?:[,;+]|\.(?!\d)|\be\b(?! (?:meio|meia)\b)|\bmais\b|\bcom\b)\s*/);
    for (const t of trechos) {
      /* palavras de conversa que sobram: "comi", "no almoço" */
      const util = t
        .replace(/\b(eu|comi|almocei|jantei|tomei|bebi|hoje|agora|no|na|de|do|da)\b/g, ' ')
        .replace(/\b(cafe da manha|almoco|jantar|lanche)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!util || /^(nao|sem|nunca)\b/.test(t)) continue;
      const x = item(util);
      if (x) itens.push(x);
      // sobra só número e medida? (apagar em vez de casar tudo evita travar em texto longo)
      else if (util.replace(new RegExp(`${UNIDADE}|\\d+| `, 'g'), '')) naoAchei.push(t);
    }
    return { itens, naoAchei };
  }
  return { interpretar, APELIDOS, alimento };
})();
window.Fala = Fala;
