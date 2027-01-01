// Bebida com calorias diminui um pouco as refeições seguintes do dia. Só encolhe o que dá
// energia (arroz, massa, raízes, pão, óleo): proteína, legumes e frutas não mudam.
(() => {
  const ENERGIA = new Set(
    (
      'arroz integral macarrao batata doce mandioca cara cuscuz tapioca paof pao ' +
      'farofa fritas polenta pinhao azeite'
    ).split(' '),
  );
  const MINIMO = 0.7; // nunca menos de 70% desses ingredientes

  // refeição que vem a seguir de um horário: 0 café, 1 almoço, 2 lanche, 3 jantar
  const vez = (at: number) => {
    const h = new Date(at).getHours();
    return h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3;
  };

  const soma = (x: Prato, f: number, coluna: 1 | 2) =>
    Object.entries(x[5] as Gramas)
      .filter(([k]) => ENERGIA.has(k))
      .reduce((s, [k, g]) => s + (FOOD[k][coluna] * g * f) / 100, 0);

  // Para cada refeição, por quanto multiplicar os ingredientes de energia.
  function calcular({ pratos, f, bebidas, feitas, sobra }: PedidoDesconto): number[] {
    const fatores = pratos.map(() => 1);
    const total = bebidas.reduce((s, b) => s + b.kcal, 0);
    // só desconta o que passar do que o cardápio já deixa de folga na meta
    const excesso = Math.min(total, Math.max(0, total - sobra));
    if (!excesso) return fatores;
    const energia = pratos.map((o, i) =>
      o && !o.fixa && o.x[5] ? soma(o.x, typeof f == 'number' ? f : f[i], 1) : 0,
    );
    for (const b of bebidas) {
      const depois = energia.map((kcal, i) =>
        i >= vez(b.at) && !feitas.some(m => m.i === i && m.at < b.at) ? kcal : 0,
      );
      const base = depois.reduce((s, k) => s + k, 0);
      if (!base) continue;
      const parte = (b.kcal * excesso) / total / base;
      depois.forEach((k, i) => k && (fatores[i] -= parte));
    }
    return fatores.map(v => Math.max(MINIMO, v));
  }

  // calorias, proteína e gramas de um prato na porção f, com o desconto m
  function prato(x: Prato, f: number, m: number) {
    if (m === 1 || !x[5])
      return { kcal: x[1] * f, p: x[2] * f, gramas: (k: string) => x[5][k] * f };
    return {
      kcal: x[1] * f - soma(x, f, 1) * (1 - m),
      p: x[2] * f - soma(x, f, 2) * (1 - m),
      gramas: (k: string) => x[5][k] * f * (ENERGIA.has(k) ? m : 1),
    };
  }

  window.Desconto = { calcular, prato };
})();
