// Água do dia, em copos de 250 ml. A lista u guarda cada acréscimo, para o desfazer tirar o último.
(() => {
  const COPO = 250;
  const redondo = (v: number) => Math.round(v * 100) / 100;
  // x > 0 soma; x < 0 desfaz o último acréscimo (um copo, quando não há lista)
  function somar(antes: Partial<AguaDoDia> | Registro | undefined, x: number): AguaDoDia {
    const u: number[] = [...(antes?.u || [])];
    const n = antes?.n || 0;
    const total = redondo(Math.max(0, x > 0 ? n + x : n - (u.pop() ?? 1)));
    if (x > 0) u.push(x);
    return { n: total, u };
  }
  // água do dia: os copos anotados mais a água das bebidas
  function doDia(docs: Record<string, Registro>, dia: string): number {
    const bebidas = Object.values(docs)
      .filter(v => v.type === 'meal' && v.date === dia)
      .flatMap(v => v.items as ItemRefeicao[])
      .reduce((s, x) => s + (+x.agua! || 0) * (x.q ?? 1), 0);
    return redondo((docs['agua-' + dia]?.n || 0) + bebidas);
  }
  window.Agua = {
    COPO,
    somar,
    doDia,
    copos: (ml: number) => redondo(ml / COPO),
    mostrar: (n: number) => redondo(n).toLocaleString('pt-BR'),
  };
})();
