/* Liga o nome dado pela IA ("Feijão carioca cozido") a um alimento da tabela TACO.
   Só aceita quando todas as palavras do nome são conhecidas: "bolo de banana" não vira banana.
   Sem par na tabela, devolve null e o app fica com a estimativa da IA. */
const Casar = (() => {
  /* [alimento em tabela/dados.js, nomes separados por |] */
  const NOMES = [
    ['Achocolatado, pó', 'achocolatado|achocolatado po|achocolatado em po|nescau|toddy'],
    ['Arroz, tipo 1, cozido', 'arroz|arroz branco|arroz agulhinha'],
    ['Arroz, integral, cozido', 'arroz integral'],
    ['Arroz carreteiro', 'arroz carreteiro'],
    ['Baião de dois, arroz e feijão-de-corda', 'baiao dois'],
    ['Feijão, carioca, cozido', 'feijao|feijao carioca|feijao marrom|caldo feijao'],
    ['Feijão, preto, cozido', 'feijao preto'],
    ['Feijão, fradinho, cozido', 'feijao fradinho'],
    ['Feijão tropeiro mineiro', 'feijao tropeiro'],
    ['Feijoada', 'feijoada'],
    ['Lentilha, cozida', 'lentilha'],
    ['Ervilha, enlatada, drenada', 'ervilha'],
    ['Milho, verde, enlatado, drenado', 'milho|milho verde'],
    ['Macarrão, molho bolognesa', 'macarrao bolonhesa|macarrao molho bolonhesa'],
    ['Nhoque, batata, cozido', 'nhoque|nhoque batata'],
    ['Mandioca, farofa, temperada', 'farofa|farofa mandioca'],
    ['Farinha, de mandioca, torrada', 'farinha mandioca|farinha mandioca torrada'],
    ['Cuscuz, de milho, cozido com sal', 'cuscuz|cuscuz milho|cuscuz nordestino'],
    ['Batata, inglesa, cozida', 'batata|batata inglesa'],
    ['Batata, inglesa, frita', 'batata frita|batata inglesa frita'],
    ['Batata, inglesa, sauté', 'batata saute'],
    ['Batata, doce, cozida', 'batata doce'],
    ['Batata, baroa, cozida', 'batata baroa|mandioquinha'],
    ['Mandioca, cozida', 'mandioca|aipim|macaxeira'],
    ['Mandioca, frita', 'mandioca frita|aipim frito|macaxeira frita'],
    ['Ovo, de galinha, inteiro, cozido/10minutos', 'ovo|ovo galinha'],
    ['Ovo, de galinha, inteiro, frito', 'ovo frito|ovo galinha frito'],
    ['Omelete, de queijo', 'omelete queijo'],
    [
      'Frango, peito, sem pele, grelhado',
      'frango|frango grelhado|peito frango|peito frango grelhado|file frango|file frango grelhado|' +
        'file peito frango grelhado|frango desfiado|peito frango desfiado|isca frango|' +
        'isca frango grelhada',
    ],
    ['Frango, inteiro, sem pele, assado', 'frango assado'],
    ['Frango, coxa, com pele, assada', 'coxa frango|coxa frango assada'],
    ['Frango, sobrecoxa, com pele, assada', 'sobrecoxa|sobrecoxa frango|sobrecoxa frango assada'],
    [
      'Frango, filé, à milanesa',
      'frango milanesa|file frango milanesa|frango empanado|isca frango empanada|frango empanada',
    ],
    ['Estrogonofe de frango', 'estrogonofe frango|strogonoff frango'],
    ['Estrogonofe de carne', 'estrogonofe carne|strogonoff carne|estrogonofe|strogonoff'],
    [
      'Carne, bovina, contra-filé, sem gordura, grelhado',
      'bife|bife grelhado|bife bovino|bife bovino grelhado|contrafile|contrafile grelhado|' +
        'carne grelhada|carne bovina grelhada',
    ],
    ['Bife à milanesa', 'bife milanesa|carne milanesa|bife empanado'],
    ['Carne, bovina, miolo de alcatra, sem gordura, grelhado', 'alcatra|alcatra grelhada'],
    ['Carne, bovina, picanha, com gordura, grelhada', 'picanha|picanha grelhada|picanha assada'],
    [
      'Carne, bovina, acém, moído, cozido',
      'carne moida|carne moida refogada|carne bovina moida|carne bovina moida refogada',
    ],
    ['Carne, bovina, músculo, sem gordura, cozido', 'carne|carne bovina|carne panela'],
    [
      'Carne, bovina, costela, assada',
      'costela|costela bovina|costela assada|costela bovina assada',
    ],
    ['Carne, bovina, almôndegas, fritas', 'almondega|almondega frita'],
    ['Hambúrguer, bovino, grelhado', 'hamburguer|hamburguer bovino|hamburguer grelhado'],
    ['Porco, bisteca, grelhada', 'bisteca|bisteca porco|bisteca porco grelhada|bisteca suina'],
    ['Porco, lombo, assado', 'lombo|lombo porco|lombo suino|lombo assado|lombo porco assado'],
    ['Porco, pernil, assado', 'pernil|pernil assado|pernil porco|pernil suino'],
    ['Lingüiça, porco, grelhada', 'linguica|linguica grelhada|linguica porco|linguica calabresa'],
    ['Lingüiça, porco, frita', 'linguica frita|linguica porco frita|linguica calabresa frita'],
    ['Lingüiça, frango, grelhada', 'linguica frango|linguica frango grelhada'],
    [
      'Merluza, filé, assado',
      'peixe|peixe assado|peixe grelhado|file peixe|file peixe assado|file peixe grelhado|merluza',
    ],
    ['Merluza, filé, frito', 'peixe frito|file peixe frito'],
    ['Salmão, sem pele, fresco, grelhado', 'salmao|salmao grelhado|salmao assado|file salmao'],
    /* "rocambole" sozinho fica de fora: costuma ser o doce */
    [
      'Rocambole de carne moída',
      'rolo carne|rolo carne moida|' +
        'rocambole carne|rocambole carne moida|rocambole com carne|rocambole com carne moida|' +
        'rocambole recheado carne moida|rocambole recheado com carne moida|rocambole batata|' +
        'rocambole batata carne moida|rocambole batata com carne|rocambole batata com carne moida',
    ],
    ['Peixe à delícia', 'peixe delicia|peixe delicia cearense|file peixe delicia'],
    ['Sururu, cozido', 'sururu'],
    [
      'Sururu com leite de coco',
      'sururu leite coco|sururu com leite coco|sururu molho|sururu com molho|' +
        'sururu molho cremoso|sururu com molho cremoso|moqueca sururu|ensopado sururu',
    ],
    ['Sardinha, conserva em óleo', 'sardinha lata|sardinha enlatada'],
    ['Sardinha, frita', 'sardinha frita'],
    ['Sardinha, assada', 'sardinha|sardinha assada|sardinha grelhada'],
    ['Atum, conserva em óleo', 'atum|atum lata|atum enlatado'],
    ['Alface, crespa, crua', 'alface|salada alface|salada verde|folha verde'],
    ['Rúcula, crua', 'rucula|salada rucula'],
    ['Agrião, cru', 'agriao|salada agriao'],
    ['Tomate, com semente, cru', 'tomate|salada tomate|tomate cereja'],
    ['Pepino, cru', 'pepino|salada pepino'],
    ['Cebola, crua', 'cebola|cebola crua|cebola roxa'],
    ['Cenoura, crua', 'cenoura crua|cenoura ralada|salada cenoura'],
    ['Cenoura, cozida', 'cenoura'],
    ['Beterraba, crua', 'beterraba crua|beterraba ralada'],
    ['Beterraba, cozida', 'beterraba|salada beterraba'],
    ['Repolho, branco, cru', 'repolho|repolho branco|repolho verde|salada repolho'],
    ['Repolho, roxo, cru', 'repolho roxo'],
    ['Couve, manteiga, refogada', 'couve|couve refogada|couve manteiga|couve manteiga refogada'],
    ['Couve, manteiga, crua', 'couve crua|couve manteiga crua'],
    ['Couve-flor, cozida', 'couve flor'],
    ['Brócolis, cozido', 'brocoli|brocolis'],
    ['Chuchu, cozido', 'chuchu'],
    ['Abobrinha, italiana, refogada', 'abobrinha refogada'],
    ['Abobrinha, italiana, cozida', 'abobrinha'],
    ['Abóbora, cabotian, cozida', 'abobora|abobora cabotia|abobora japonesa'],
    ['Berinjela, cozida', 'berinjela'],
    ['Espinafre, Nova Zelândia, refogado', 'espinafre|espinafre refogado'],
    ['Pimentão, verde, cru', 'pimentao|pimentao verde'],
    ['Palmito, pupunha, em conserva', 'palmito'],
    ['Azeitona, verde, conserva', 'azeitona|azeitona verde'],
    ['Azeitona, preta, conserva', 'azeitona preta'],
    ['Salada, de legumes, com maionese', 'salada maionese|maionese batata|salada batata maionese'],
    ['Salada, de legumes, cozida no vapor', 'salada legume|legume|mix legume'],
    ['Pão, trigo, francês', 'pao|pao frances|pao sal'],
    ['Pão, trigo, forma, integral', 'pao integral|pao forma integral|pao integral forma'],
    ['Pão, de queijo, assado', 'pao queijo'],
    ['Queijo, minas, frescal', 'queijo|queijo minas|queijo branco|queijo minas frescal'],
    ['Queijo, mozarela', 'mussarela|queijo mussarela|mucarela|queijo mucarela'],
    ['Queijo, prato', 'queijo prato'],
    ['Queijo, cheddar', 'cheddar|queijo cheddar'],
    ['Queijo, cheddar cremoso', 'cheddar cremoso|queijo cheddar cremoso|molho cheddar'],
    ['Empadão de frango', 'empadao|empadao frango|torta frango'],
    ['Empadão de carne', 'empadao carne|empadao carne moida'],
    ['Torta de carne', 'torta carne|torta carne moida'],
    ['Whey protein', 'whey|whey protein|proteina whey'],
    ['Albumina (clara de ovo em pó)', 'albumina'],
    ['Barra de proteína', 'barra proteina'],
    ['Queijo, parmesão', 'parmesao|queijo parmesao|queijo ralado|queijo parmesao ralado'],
    ['Queijo, requeijão, cremoso', 'requeijao|requeijao cremoso'],
    ['Presunto, sem capa de gordura', 'presunto'],
    ['Mortadela', 'mortadela'],
    ['Manteiga, com sal', 'manteiga'],
    ['Iogurte, natural', 'iogurte|iogurte natural'],
    ['Aveia, flocos, crua', 'aveia|aveia floco|floco aveia'],
    ['Coxinha de frango, frita', 'coxinha|coxinha frango|coxinha frango frita'],
    ['Pastel, de carne, frito', 'pastel carne|pastel carne frito'],
    ['Pastel, de queijo, frito', 'pastel queijo|pastel queijo frito'],
    ['Lasanha, massa fresca, cozida', 'massa lasanha'],
    ['Banana, prata, crua', 'banana|banana prata'],
    ['Banana, nanica, crua', 'banana nanica'],
    ['Maçã, Fuji, com casca, crua', 'maca'],
    ['Laranja, pêra, crua', 'laranja'],
    ['Mamão, Papaia, cru', 'mamao|mamao papaia'],
    ['Mamão, Formosa, cru', 'mamao formosa'],
    ['Manga, Tommy Atkins, crua', 'manga'],
    ['Melancia, crua', 'melancia'],
    ['Melão, cru', 'melao'],
    ['Abacaxi, cru', 'abacaxi'],
    ['Abacate, cru', 'abacate'],
    ['Morango, cru', 'morango'],
    ['Uva, Itália, crua', 'uva|uva verde'],
    ['Uva, Rubi, crua', 'uva rubi|uva roxa'],
    ['Kiwi, cru', 'kiwi'],
    ['Laranja, pêra, suco', 'suco laranja|suco laranja sem acucar|suco laranja natural'],
    ['Acerola, suco', 'suco acerola|suco acerola sem acucar|suco acerola natural'],
    ['Suco de abacaxi', 'suco abacaxi|suco abacaxi sem acucar|suco abacaxi natural'],
    ['Suco de tangerina', 'suco tangerina|suco tangerina sem acucar|suco tangerina natural'],
    ['Suco de maçã', 'suco maca|suco maca sem acucar|suco maca natural'],
    ['Suco de maracujá', 'suco maracuja|suco maracuja sem acucar|suco maracuja natural'],
    ['Suco de goiaba', 'suco goiaba|suco goiaba sem acucar|suco goiaba natural'],
    ['Suco de manga', 'suco manga|suco manga sem acucar|suco manga natural'],
    ['Suco de caju', 'suco caju|suco caju sem acucar|suco caju natural'],
    ['Suco de morango', 'suco morango|suco morango sem acucar|suco morango natural'],
    ['Suco de mamão', 'suco mamao|suco mamao sem acucar|suco mamao natural'],
    ['Suco de melão', 'suco melao|suco melao sem acucar|suco melao natural'],
    ['Suco de melancia', 'suco melancia|suco melancia sem acucar|suco melancia natural'],
    ['Suco de limão', 'suco limao|suco limao sem acucar|suco limao natural'],
    ['Suco de uva integral', 'suco uva|suco uva integral'],
    ['Suco de laranja com açúcar', 'suco laranja com acucar'],
    ['Suco de acerola com açúcar', 'suco acerola com acucar'],
    ['Suco de abacaxi com açúcar', 'suco abacaxi com acucar'],
    ['Suco de tangerina com açúcar', 'suco tangerina com acucar'],
    ['Suco de maçã com açúcar', 'suco maca com acucar'],
    ['Suco de maracujá com açúcar', 'suco maracuja com acucar'],
    ['Suco de goiaba com açúcar', 'suco goiaba com acucar'],
    ['Suco de manga com açúcar', 'suco manga com acucar'],
    ['Suco de caju com açúcar', 'suco caju com acucar'],
    ['Suco de morango com açúcar', 'suco morango com acucar'],
    ['Suco de mamão com açúcar', 'suco mamao com acucar'],
    ['Suco de melão com açúcar', 'suco melao com acucar'],
    ['Suco de melancia com açúcar', 'suco melancia com acucar'],
    ['Suco de limão com açúcar', 'suco limao com acucar'],
    ['Refrigerante, tipo cola', 'refrigerante|refrigerante cola|coca cola'],
    ['Refrigerante, tipo guaraná', 'guarana|refrigerante guarana'],
    ['Café, infusão 10%', 'cafe|cafe preto|cafe sem acucar|cafe preto sem acucar'],
    ['Coco, água de', 'agua coco'],
    ['Óleo, de soja', 'oleo|oleo soja|oleo vegetal|oleo preparo|oleo refogado|oleo cozinha'],
    ['Azeite, de oliva, extra virgem', 'azeite|azeite oliva|azeite extra virgem'],
    ['Maionese, tradicional com ovos', 'maionese'],
    ['Tomate, molho industrializado', 'molho tomate'],
    ['Shoyu', 'shoyu|molho shoyu|molho soja'],
    ['Açúcar, refinado', 'acucar|acucar refinado'],
    /* tabela/almoco.ts */
    ...(window.ALMOCO || []).map(([n, apelidos]): [string, string] => [n, apelidos]),
    ['Mel, de abelha', 'mel'],
  ];
  /* ligam palavras e não mudam o alimento; "com" fica, porque junta dois alimentos */
  const LIGA = /^(de|do|da|dos|das|a|ao|o|em|na|no)$/;
  /* cortes e modos que não mudam o valor por 100 g de forma importante */
  const NEUTRA = new RegExp(
    '^(cozid[oa]|temperad[oa]|caseir[oa]|fresc[oa]|picad[oa]|fatiad[oa]|cortad[oa]|simples|' +
      'fatia|pedaco|cubo|rodela|tira|porcao|unidade|\\d+)$',
  );
  /* plural simples: "ovos" e "pães" viram "ovo" e "pao" */
  const singular = (p: string) =>
    p
      .replace(/^paes$/, 'pao')
      .replace(/^franceses$/, 'frances')
      .replace(/(ei)joes$/, '$1jao')
      .replace(/gumes$/, 'gume')
      .replace(/oes$/, 'ao')
      .replace(/([^s])s$/, '$1');
  const palavras = (nome: string) =>
    String(nome)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/contra-?\s?file/g, 'contrafile')
      .replace(/\bsem (pele|gordura|sal)\b/g, ' ')
      .split(/[^a-z0-9]+/)
      .filter(p => p && !LIGA.test(p))
      .map(singular);
  const juntar = (lista: string[]) => [...new Set(lista)].sort().join(' ');

  /* nome igual, com as palavras em qualquer ordem, vira sempre a mesma chave */
  const chave = (nome: string) => juntar(palavras(nome));

  let indice: Map<string, AlimentoTaco> | undefined;
  const montar = () => {
    const tabela = new Map(window.TABELA.map((a): [string, AlimentoTaco] => [a[0], a]));
    const m = new Map<string, AlimentoTaco>();
    for (const [alimento, nomes] of NOMES)
      for (const n of nomes.split('|'))
        if (tabela.has(alimento)) m.set(chave(n), tabela.get(alimento)!);
    return m;
  };

  /* devolve [nome, kcal, proteína] por 100 g, ou null */
  function achar(nome: string) {
    indice ??= montar();
    const p = palavras(nome);
    return indice.get(juntar(p)) || indice.get(juntar(p.filter(x => !NEUTRA.test(x)))) || null;
  }
  return { achar, chave, NOMES };
})();
window.Casar = Casar;
