// Água do dia, em copos de 250 ml. A lista u guarda cada acréscimo, para o desfazer tirar o último.
(() => {
  const COPO = 250;
  const redondo = v => Math.round(v * 100) / 100;
  // x > 0 soma; x < 0 desfaz o último acréscimo (um copo, quando não há lista)
  function somar(antes, x) {
    const u = [...(antes?.u || [])];
    const n = antes?.n || 0;
    const total = redondo(Math.max(0, x > 0 ? n + x : n - (u.pop() ?? 1)));
    if (x > 0) u.push(x);
    return { n: total, u };
  }
  globalThis.Agua = {
    COPO,
    somar,
    copos: ml => redondo(ml / COPO),
    mostrar: n => redondo(n).toLocaleString('pt-BR'),
  };
})();
