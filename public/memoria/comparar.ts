// Explicar a troca e comparar a pessoa com ela mesma. Só diz o que os números mostram. Puro.
(() => {
  /* até 2 diferenças entre o prato que saiu e o que entrou */
  function prato(velho: Prato, novo: Prato, c: PedidoTroca) {
    const l: string[] = [];
    if (!c.semNumeros) {
      const d = novo[2] - velho[2];
      l.push(
        Math.abs(d) <= 5
          ? 'tem quase a mesma proteína'
          : `tem ${Math.round(Math.abs(d))} g ${d > 0 ? 'a mais' : 'a menos'} de proteína`,
      );
    }
    const tinha = velho[4].split(' '),
      entrou = novo[4].split(' ').filter(k => !tinha.includes(k));
    const casa = entrou.find(k => c.emCasa(k)),
      epoca = entrou.find(k => c.safra(k));
    if (casa) l.push(`usa ${c.nome(casa)}, que já está na sua compra`);
    else if (epoca) l.push(`leva ${c.nome(epoca)}, que está na época`);
    else if (c.favorito) l.push('é um dos seus favoritos');
    const t = l.slice(0, 2).join(' e ');
    return t ? t[0].toUpperCase() + t.slice(1) + '.' : '';
  }

  /* só quando subiu 10% ou mais e 2 repetições ou mais, contra 21 a 60 dias antes */
  function evolucao(docs: Record<string, Registro>, id: string, hoje: string) {
    const idade = (d: string) => Math.round((Date.parse(hoje) - Date.parse(d)) / 864e5);
    const antes = (d: string) => idade(d) >= 21 && idade(d) <= 60;
    /* a partir de 2: as frases dizem "repetições", no plural */
    const subiu = (a: number, b: number) => a >= 2 && b >= a * 1.1 && b - a >= 2;
    const pares: [string, number, number][] = [];
    /* teste de repetições */
    const testes = Object.values(docs)
      .filter(v => v.type == 'teste' && (v.v as Record<string, { n: number }>)?.[id])
      .sort((a, b) => a.date!.localeCompare(b.date!));
    const n = (v: Registro) => (v.v as Record<string, { n: number }>)[id].n;
    const t1 = testes.filter(v => antes(v.date!)).at(-1),
      t2 = testes.filter(v => idade(v.date!) >= 0 && idade(v.date!) <= 6).at(-1);
    if (t1 && t2) pares.push([t1.date!, n(t1), n(t2)]);
    /* mesma carga, mais repetições */
    const cargas = Object.values(docs)
      .filter(v => v.type == 'carga' && v.id == id && idade(v.date!) >= 0)
      .sort((a, b) => a.at! - b.at!);
    const u = cargas.filter(v => idade(v.date!) <= 6).at(-1);
    const a = u && cargas.filter(v => antes(v.date!) && v.kg == u.kg).at(-1);
    if (u && a) pares.push([a.date!, +a.reps!, +u.reps!]);
    const x = pares.find(([, de, para]) => subiu(de, para));
    return x ? { dias: idade(x[0]), de: x[1], para: x[2] } : null;
  }

  const frase = (nome: string, e: { dias: number; de: number; para: number }) =>
    `Há ${e.dias} dias você fazia ${e.de} repetições de ${nome}. Agora fez ${e.para}.`;

  window.Comparar = { prato, evolucao, frase };
})();
