// O que fica no aparelho: medidas (nunca as fotos), escolhas de treino e a data.
(() => {
  const CHAVE = 'passo-prato-corpo';
  const ler = (): CorpoGuardado => ({
    sim: [],
    nao: [],
    ...Guardado.lerJson<Partial<CorpoGuardado>>(CHAVE, {}),
  });
  function gravar(muda: Partial<CorpoGuardado>) {
    const novo = { ...ler(), ...muda };
    Guardado.gravarJson(CHAVE, novo);
    return novo;
  }
  function escolher(medida: string, quero: boolean) {
    const g = ler();
    const sem = (l: string[]) => l.filter(x => x !== medida);
    return gravar({
      sim: quero ? [...sem(g.sim), medida] : sem(g.sim),
      nao: quero ? sem(g.nao) : [...sem(g.nao), medida],
    });
  }
  /* letras do treino que ganham uma série: só o que a pessoa aceitou */
  const letras = () => [
    ...new Set(
      ler()
        .sim.map(m => window.CorpoContas?.LETRA[m] || '')
        .filter(Boolean),
    ),
  ];
  window.CorpoGuardar = { ler, gravar, escolher, letras };
})();
