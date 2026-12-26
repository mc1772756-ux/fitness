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
    try {
      const o = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      const pares = Object.entries(o).filter(([, v]) => Array.isArray(v));
      return new Map(pares.map(([k, v]: any) => [k, v.filter(par).slice(-GUARDA)]));
    } catch {
      return new Map();
    }
  }

  function gravar(mapa: any) {
    try {
      const recentes = [...mapa].slice(-ALIMENTOS);
      localStorage.setItem(CHAVE, JSON.stringify(Object.fromEntries(recentes)));
    } catch {
      // sem espaço no aparelho: a refeição é salva do mesmo jeito, só não aprende
    }
  }

  /* itens: [{chave, ia, gramas}], com ia = o que a IA disse antes de qualquer ajuste */
  function registrar(itens: any) {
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
  function sugerir(chave: any, ia: number, mapa = ler()) {
    const vezes = (mapa.get(chave) || []).map(([a, b]: any) => b / a);
    const mais = vezes.filter((v: any) => v > 1 + FOLGA).length;
    const menos = vezes.filter((v: any) => v < 1 - FOLGA).length;
    if (Math.max(mais, menos) < MINIMO) return null;
    vezes.sort((a: number, b: number) => a - b);
    const meio = (vezes[(vezes.length - 1) >> 1] + vezes[vezes.length >> 1]) / 2;
    const gramas = ia * Math.min(2, Math.max(0.5, meio));
    return Math.max(1, gramas < 20 ? Math.round(gramas) : Math.round(gramas / 5) * 5);
  }
  return { registrar, sugerir, ler };
})();
window.Correcoes = Correcoes;
