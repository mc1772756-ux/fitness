/* "Meu prato": montado com ingredientes da tabela. Fica só neste aparelho. */
(() => {
  const CHAVE = 'passo-prato-meus-pratos';
  const MAXIMO = 100;
  const INGREDIENTES = 20;

  const normal = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  /* aspas, barra e < > fariam o backup recusar a chave inteira */
  const limpo = (t: string, max = 60) =>
    String(t)
      .replace(/[<>"`\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);

  function ler(): MeuPrato[] {
    const l = Guardado.lerJson<MeuPrato[]>(CHAVE, []);
    if (!Array.isArray(l)) return [];
    /* um arquivo restaurado pode trazer lixo: ingrediente sem nome não entra */
    return l
      .filter(x => x && typeof x.n === 'string' && Array.isArray(x.ing))
      .map(x => ({ ...x, ing: x.ing.filter(i => i && typeof i.n === 'string') }));
  }
  const achar = (nome: string) => ler().find(x => normal(x.n) === normal(nome));
  const daTabela = (nome: string) => window.TABELA.find(a => normal(a[0]) === normal(nome));

  /* uma porção: peso, kcal, proteína, e se falta a conta de algum ingrediente */
  function porcao(x: { ing: IngredienteMeu[]; porcoes: number }) {
    const vezes = 1 / Math.max(1, x.porcoes || 1);
    const soma = (k: 'g' | 'kcal' | 'p') => x.ing.reduce((s, i) => s + (+i[k] || 0), 0) * vezes;
    return {
      g: Math.round(soma('g')),
      kcal: Math.round(soma('kcal')),
      p: Math.round(soma('p') * 10) / 10,
      incompleto: x.ing.some(i => !i.g),
    };
  }

  /* o prato no formato da tabela: valores por 100 g e a medida "porção" */
  function alimento(x: MeuPrato): AlimentoTaco {
    const u = porcao(x);
    const g = u.g || 100;
    return [x.n, (u.kcal * 100) / g, (u.p * 100) / g, [['porção', g]]];
  }

  /* o nome serve? devolve o problema, ou '' */
  function problema(nome: string, id?: string) {
    const n = limpo(nome);
    if (n.length < 2) return 'Dê um nome com pelo menos 2 letras.';
    const outros = ler().filter(x => x.id !== id);
    if (outros.some(x => normal(x.n) === normal(n))) return 'Você já tem um prato com esse nome.';
    if (daTabela(n)) return 'Esse nome já é de um alimento da tabela. Escolha outro.';
    return '';
  }

  /* cria ou atualiza; devolve o problema, ou '' se salvou */
  function salvar(x: MeuPrato) {
    const falha = problema(x.n, x.id);
    if (falha) return falha;
    if (!x.ing.length) return 'Ponha pelo menos um ingrediente.';
    /* nunca cortar em silêncio: o que sobra podia ser o alérgeno */
    if (x.ing.length > INGREDIENTES) return `O limite é de ${INGREDIENTES} ingredientes.`;
    const lista = ler();
    const i = lista.findIndex(y => y.id === x.id);
    if (i < 0 && lista.length >= MAXIMO) return `O limite é de ${MAXIMO} pratos.`;
    const novo: MeuPrato = {
      id: x.id,
      n: limpo(x.n),
      porcoes: Math.min(50, Math.max(1, Math.round(x.porcoes) || 1)),
      /* o nome da tabela fica inteiro: cortado, podia perder o alérgeno */
      ing: x.ing.map(y => ({ ...y, n: limpo(y.n, 200) })),
    };
    if (i < 0) lista.push(novo);
    else lista[i] = novo;
    return Guardado.gravarJson(CHAVE, lista) ? '' : 'Não consegui guardar neste aparelho.';
  }

  /* devolve a função que desfaz */
  function apagar(id: string) {
    const antes = ler();
    Guardado.gravarJson(
      CHAVE,
      antes.filter(x => x.id !== id),
    );
    const apagado = antes.find(x => x.id === id);
    return () => {
      if (apagado && !ler().some(x => x.id === id)) Guardado.gravarJson(CHAVE, [...ler(), apagado]);
    };
  }

  function buscar(texto: string): MeuPrato[] {
    const palavras = normal(texto)
      .split(/[\s,]+/)
      .filter(Boolean);
    return palavras.length ? ler().filter(x => palavras.every(p => normal(x.n).includes(p))) : [];
  }

  /* meu prato ou alimento da tabela, pelo nome exato */
  function opcao(nome: string): AlimentoTaco | undefined {
    const meu = achar(nome);
    return meu ? alimento(meu) : daTabela(nome);
  }

  const ingredientes = (nome: string) => achar(nome)?.ing.map(i => i.n);

  window.MeusPratos = {
    ler,
    achar,
    porcao,
    alimento,
    problema,
    salvar,
    apagar,
    buscar,
    opcao,
    ingredientes,
    limpo,
  };
})();
