/* Lembra o nome que a pessoa corrigiu na foto. Só neste aparelho; nunca troca sozinho.
   Guarda: chave do nome dado pela IA -> [alimento escolhido, vezes seguidas sem aceitar]. */
(() => {
  const CHAVE = 'passo-prato-nomes';
  const GUARDA = 200;
  const DESISTE = 2;

  function ler() {
    const pares = Object.entries(
      Guardado.lerJson<Record<string, [string, number]>>(CHAVE, {}),
    ).filter(([, v]) => Array.isArray(v) && typeof v[0] === 'string');
    return new Map(pares as [string, [string, number]][]);
  }

  /* o que a pessoa escolheu da outra vez para esse nome, ou null */
  const sugerir = (lido: string) => ler().get(window.Casar.chave(lido))?.[0] ?? null;

  /* ao salvar a refeição: o que foi corrigido vale; sugestão ignorada 2 vezes é esquecida */
  function registrar(itens: { lido: string; escolhido?: string; ignorou?: boolean }[]) {
    const mapa = ler();
    for (const { lido, escolhido, ignorou } of itens) {
      const k = window.Casar.chave(lido);
      if (!k) continue;
      const antes = mapa.get(k);
      if (escolhido) {
        mapa.delete(k);
        mapa.set(k, [escolhido, 0]);
      } else if (ignorou && antes) {
        if (antes[1] + 1 >= DESISTE) mapa.delete(k);
        else mapa.set(k, [antes[0], antes[1] + 1]);
      }
    }
    Guardado.gravarJson(CHAVE, Object.fromEntries([...mapa].slice(-GUARDA)));
  }

  window.NomesFoto = { sugerir, registrar };
})();
