/* Aprende com os gramas que a pessoa corrige na foto do prato. Fica só neste aparelho.
   Para cada alimento guarda os últimos pares [gramas da IA, gramas salvos]. */
const Correcoes = (() => {
  const CHAVE = 'passo-prato-gramas';
  const GUARDA = 5; // últimas vezes de cada alimento
  const MINIMO = 3; // correções para o mesmo lado antes de sugerir
  const FOLGA = 0.1; // diferença menor que 10% conta como acerto da IA
  const ALIMENTOS = 200;
  const par = (x: number[]) =>
    Array.isArray(x) && x.length == 2 && x.every(n => n > 0 && n <= 3000);

  function ler() {
    const pares = Object.entries(Guardado.lerJson<Record<string, ParGramas[]>>(CHAVE, {})).filter(
      ([, v]) => Array.isArray(v),
    );
    return new Map(pares.map(([k, v]): [string, ParGramas[]] => [k, v.filter(par).slice(-GUARDA)]));
  }

  function gravar(mapa: Map<string, ParGramas[]>) {
    // sem espaço no aparelho: a refeição é salva do mesmo jeito, só não aprende
    Guardado.gravarJson(CHAVE, Object.fromEntries([...mapa].slice(-ALIMENTOS)));
  }

  /* itens: [{chave, ia, gramas}], com ia = o que a IA disse antes de qualquer ajuste */
  function registrar(itens: CorrecaoGramas[]) {
    const mapa = ler();
    for (const { chave, ia, gramas } of itens) {
      const novo = [Math.round(ia), Math.round(gramas)];
      if (!chave || !par(novo)) continue;
      const antes = mapa.get(chave) || [];
      mapa.delete(chave); // volta para o fim da fila: os mais antigos saem primeiro
      mapa.set(chave, [...antes, novo].slice(-GUARDA));
    }
    gravar(mapa);
  }

  /* gramas sugeridos, ou null enquanto não houver um costume claro */
  function sugerir(chave: string, ia: number, mapa = ler()) {
    const vezes = (mapa.get(chave) || []).map(([a, b]) => b / a);
    const mais = vezes.filter(v => v > 1 + FOLGA).length;
    const menos = vezes.filter(v => v < 1 - FOLGA).length;
    if (Math.max(mais, menos) < MINIMO) return null;
    vezes.sort((a: number, b: number) => a - b);
    const meio = (vezes[(vezes.length - 1) >> 1] + vezes[vezes.length >> 1]) / 2;
    const gramas = ia * Math.min(2, Math.max(0.5, meio));
    return Math.max(1, gramas < 20 ? Math.round(gramas) : Math.round(gramas / 5) * 5);
  }
  return { registrar, sugerir, ler };
})();
window.Correcoes = Correcoes;
