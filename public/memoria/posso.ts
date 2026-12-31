// "Posso comer pizza?": os números do alimento e do dia. Nunca proíbe nem manda compensar.
// Alergia já foi conferida antes (respostas.ts). Com condição de saúde, não diz que cabe.
(() => {
  /* palavras da pergunta que não são o alimento */
  const SOBRA = new RegExp(
    '\\b(hoje|agora|amanha|mais|tambem|um pouco|pouco|de noite|a noite|no jantar|no almoco|' +
      'no lanche|no cafe|antes de dormir|antes do treino|depois do treino)\\b',
    'g',
  );
  const ARTIGO = /^((uma?|uns|umas|o|a|os|as|esse|essa|de|do|da|\d+)\s+)+/;
  const MEDIDA =
    /^(fatias?|pedacos?|unidades?|porc(ao|oes)|pratos?|copos?|latas?|colher(es)?)\s+de\s+/;
  const ALCOOL = /\b(cerveja|chopp?e?|vinho|caipirinha|cachaca|vodka|whisky|uisque|alcool|drink)\b/;
  const SUPLEMENTO = /\b(whey|creatina|cafeina|termogenico|suplemento|pre treino|energetico)\b/;
  const virgula = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

  interface Achado {
    nome: string;
    /* nome do alimento na tabela, para conferir a alergia */
    alimento: string;
    kcal: number;
    p: number;
  }

  /* o que a pessoa falou, já sem acento: a fala (TACO) e depois a busca por nome */
  function procurar(comida: string): Achado[] {
    const limpa = comida.replace(SOBRA, ' ').replace(/\s+/g, ' ').trim();
    if (!limpa || !window.Fala || !window.TABELA) return [];
    const fala = window.Fala.interpretar(limpa);
    if (fala.itens.length && !fala.naoAchei.length)
      return fala.itens.map(i => ({
        nome: `${i.gramas} g de ${i.alimento[0]}`,
        alimento: i.alimento[0],
        kcal: (i.alimento[1] * i.gramas) / 100,
        p: (i.alimento[2] * i.gramas) / 100,
      }));
    const pedida = MEDIDA.exec(limpa.replace(ARTIGO, ''))?.[1];
    const nome = limpa.replace(ARTIGO, '').replace(MEDIDA, '');
    const a = nome.length > 2 ? Tabela.daTabela(nome, 1)[0] : undefined;
    /* a palavra precisa abrir o nome: "banho" não vira alimento */
    if (!a || !Tabela.normal(a[0]).startsWith(nome.split(' ')[0].replace(/s$/, ''))) return [];
    const m =
      a[3].find(x => pedida && Tabela.normal(x[0]).startsWith(pedida.slice(0, 4))) || a[3][0];
    const g = m?.[1] || 100;
    return [
      {
        nome: m ? `1 ${m[0]} de ${a[0]}` : `100 g de ${a[0]}`,
        alimento: a[0],
        kcal: (a[1] * g) / 100,
        p: (a[2] * g) / 100,
      },
    ];
  }

  /* saúde ou remédio marcado, sem meta ou abaixo do peso: quem diz o que cabe é o profissional */
  function reservado() {
    const p = pf(),
      c = p.care,
      imc = +p.peso / (+p.altura / 100) ** 2;
    return (
      !!c.noGoal ||
      !!c.hipo ||
      [...Object.values(c.d), ...Object.values(c.m)].some(Boolean) ||
      !!p.pend ||
      imc < 18.5
    );
  }

  function responder(comida: string): RespostaLupa | null {
    if (SUPLEMENTO.test(comida)) return null;
    const achados = procurar(comida);
    if (!achados.length) return null;
    const p = pf();
    /* o alimento achado pode ter o alérgeno que a pergunta não diz */
    const alergia = window.Alergia?.itens(
      p,
      achados.map(x => ({ n: x.alimento })),
    );
    if (alergia?.length)
      return {
        t: 'Atenção: alergia',
        linhas: [`Você marcou alergia a: ${alergia.join(', ')}.`],
        b: [],
      };
    const renal = !!p.care.d.renal,
      numeros = p.nums != 'nao' && !renal && !p.care.d.gest;
    const kcal = achados.reduce((s, x) => s + x.kcal, 0),
      prot = achados.reduce((s, x) => s + x.p, 0);
    const nomes = achados.map(x => x.nome).join(', ');
    const linhas = numeros
      ? [`${nomes}: cerca de ${R(kcal)} kcal e ${virgula(prot)} g de proteína.`]
      : [];
    const b = [{ r: 'Ver na dieta', faz: () => Memoria.ir('dieta') }];
    const pronta = (t: string) => ({ t, linhas, b });
    if (reservado()) {
      linhas.push('Pela sua saúde, não digo se pode. Confirme com quem cuida de você.');
      return pronta(numeros ? 'O que tem nisso' : 'Vale perguntar antes');
    }
    const meta = goals().kcal;
    if (!numeros || !meta || ALCOOL.test(comida)) {
      linhas.push('Para isso eu não digo se cabe.');
      return pronta(numeros ? 'O que tem nisso' : 'Não faço essa conta para você');
    }
    const hoje = mealsOf(today()).flatMap(m => m[1].items as ItemRefeicao[]);
    const resta = meta - sum(hoje).kcal;
    linhas.push(
      resta > 0 ? `Hoje faltam cerca de ${R(resta)} kcal.` : 'A meta de hoje já foi alcançada.',
    );
    if (!hoje.length) linhas.push('Conto só o que está anotado, e hoje não há nada.');
    if (kcal <= resta) return pronta('Cabe no seu dia');
    linhas.push('Não precisa compensar depois.');
    return pronta(
      kcal - resta <= meta * 0.15
        ? 'Passa um pouco da meta, sem problema'
        : 'Passa da meta de hoje',
    );
  }

  window.Posso = { responder, procurar };
})();
