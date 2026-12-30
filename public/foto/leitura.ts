/* Transforma a resposta da IA nos itens da tela: valores pela TACO quando o alimento está na
   tabela, e gramas pelo costume da pessoa quando ela já corrigiu várias vezes. */
const Leitura = (() => {
  const numero = (v: unknown, max: number) => Math.min(max, Math.max(0, Number(v) || 0));
  const uma = (n: number) => Math.round(n * 10) / 10;

  function item(
    x: NonNullable<RespostaIA['itens']>[number] | null,
    mapa: ReturnType<typeof Correcoes.ler> | null,
  ): ItemDaFoto {
    const n = String(x?.nome || 'Alimento').slice(0, 80);
    const lido = numero(x?.gramas, 3000);
    const contado = window.Unidades.achar(n);
    // meia unidade em meia unidade; sem contagem da IA, estima pelo peso
    const un = contado
      ? Math.round(2 * (numero(x?.unidades, 20) || Math.max(1, lido / contado.peso))) / 2 || 1
      : numero(x?.unidades, 20);
    const ia = contado ? Math.max(lido, Math.round(un * contado.peso)) : lido;
    const taco = contado ? contado.alimento : ia ? window.Casar.achar(n) : null;
    const chave = taco ? taco[0] : window.Casar.chave(n);
    // em unidades a quantidade é contada: o costume de gramas não vale
    const costume = mapa && ia && !un ? window.Correcoes.sugerir(chave, ia, mapa) : null;
    const gr = costume || ia;
    const vezes = lido ? gr / lido : 1;
    return {
      n,
      gr,
      kcal: taco ? Math.round((taco[1] * gr) / 100) : numero(x?.kcal, 5000) * vezes,
      p: taco ? uma((taco[2] * gr) / 100) : numero(x?.proteina, 500) * vezes,
      q: 1,
      ia,
      chave,
      costume: gr != ia,
      ...(un && { un }),
    };
  }

  /* só a foto usa o costume: no texto a própria pessoa já disse a quantidade */
  function itens(resposta: RespostaIA | null, daFoto: boolean) {
    const lista = Array.isArray(resposta?.itens) ? resposta.itens : [];
    const mapa = daFoto ? window.Correcoes.ler() : null;
    return lista.slice(0, 20).map(x => {
      const i = item(x, mapa);
      /* o nome original da IA não muda quando a pessoa troca o item */
      return daFoto ? { ...i, lido: i.n } : i;
    });
  }

  /* chamada ao salvar a refeição da foto */
  function aprender(lista: ItemDaFoto[]) {
    window.Correcoes.registrar(
      lista.filter(x => x.ia && !x.un).map(x => ({ chave: x.chave, ia: x.ia, gramas: x.gr * x.q })),
    );
  }
  return { itens, aprender };
})();
window.Leitura = Leitura;
