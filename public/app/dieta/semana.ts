/* ---------- Semana e compras ---------- */
function bebidasDoDia(dia: DiaCardapio) {
  const nomes = dia.flatMap((o, i) => {
    const nome = bebidaDe(i, o) && BebidaMenu.da(pf(), i, o);
    return nome ? [`${nome.toLowerCase()} (${MENU[i][0].toLowerCase()})`] : [];
  });
  return nomes.length ? `<li><b>Para beber:</b> ${esc(nomes.join(', '))}</li>` : '';
}
const custoX = (x: Prato) =>
  (x.slice(4, 5) as string[])[0]
    .split(' ')
    .reduce((s, k) => s + CP[k][0] * (x[5] ? x[5][k] / FOOD[k][4] : 1), 0) *
  (!x[5] && /2 ovos/.test(x[0]) ? 1.2 : 1);
const fatorRegiao = () => window.REGIOES?.preco[pf().regiao] || 1;
/* a refeição fixa não entra no custo nem nas compras */
const custo = (o: PratoPontuado) => (o.fixa ? 0 : custoX(o.x) * fatorRegiao());
/* o de maior nota (no empate, o primeiro); cada nota é calculada uma vez só */
function maiorNota(L: PratoPontuado[], nota: (o: PratoPontuado) => number) {
  let melhor: PratoPontuado | null = null,
    maior = 0;
  for (const o of L) {
    const n = nota(o);
    if (!melhor || n > maior) [melhor, maior] = [o, n];
  }
  return melhor;
}
/* Dia 0 é o cardápio de hoje (com as trocas). Nos outros, prioriza as opções indicadas para a saúde
   e varia o preparo usando, sempre que dá, os mesmos ingredientes. `antes` é a compra anterior: o
   que já estava nela não conta como novo. */
function semana({ antes = null as Gramas | null | undefined, inicio = 0 } = {}): SemanaCardapio {
  const p = pf(),
    uso: Record<string, number> = {},
    /* a semana que começa depois de hoje não usa as trocas de hoje */
    dias: DiaCardapio[] = inicio ? [] : [MENU.map((_, i) => pickOf(i)[2] || null)],
    primeiro = dias.length,
    pools: PratoPontuado[][][] = [];
  /* os pratos reaproveitam o que já vai ser comprado: cada ingrediente novo tira pontos */
  const comprados = new Set(Object.keys(antes || {})),
    ingredientes = (o: PratoPontuado) => o.f.map(k => k.replace('ovof', 'ovo')),
    novos = (o: PratoPontuado) => ingredientes(o).filter(k => !comprados.has(k)).length,
    conta = (o: PratoPontuado | null) => {
      if (!o || o.fixa) return;
      uso[o.x[0]] = (uso[o.x[0]] || 0) + 1;
      ingredientes(o).forEach(k => comprados.add(k));
    };
  /* quantas vezes cada base ou proteína já entrou na semana */
  const vezesTipo: Record<string, number> = {},
    contaTipo = (o: PratoPontuado | null, i: number) => {
      if (!o || o.fixa) return;
      for (const t of Variar.tipos(o.f, i))
        vezesTipo[(i % 2) + t] = (vezesTipo[(i % 2) + t] || 0) + 1;
    };
  dias[0]?.forEach(conta);
  dias[0]?.forEach(contaTipo);
  for (let d = primeiro; d < 7; d++) {
    const ontem = dias[d - 1] || [];
    const dia: DiaCardapio = [];
    MENU.forEach((_, i) => {
      const wd = (new Date().getDay() + inicio + d) % 7;
      if (window.Remedios && !Remedios.faz(p, i, wd)) return dia.push(null);
      const fixa = window.fixaDe?.(p, i, wd);
      if (fixa) {
        (pools[d] ??= [])[i] = [];
        return dia.push(pratoFixo(fixa, i));
      }
      const pote = window.Marmita?.prato(i, Compra.mais(today(), inicio + d));
      if (pote) {
        (pools[d] ??= [])[i] = [];
        conta(pote);
        contaTipo(pote, i);
        return dia.push(pote);
      }
      const P = saudaveis(opts(i, dia));
      (pools[d] ??= [])[i] = P;
      const nota = (o: PratoPontuado) =>
        o.sc +
        (window.Favoritos?.pontos(o.x[0], uso[o.x[0]] || 0) || 0) +
        (window.Safra?.pontos(o.f, Compra.mais(today(), inicio + d)) || 0) -
        (antes ? 6 : 3) * novos(o) -
        3 * (uso[o.x[0]] || 0) -
        Variar.semana(o, i, vezesTipo, ontem[i]) -
        (ontem[i]?.x[0] == o.x[0] ? 20 : 0);
      const o = maiorNota(P, nota);
      conta(o);
      contaTipo(o, i);
      dia.push(o);
    });
    dias.push(dia);
  }
  window.Passo?.trocarArroz(dias, pools, primeiro);
  /* dia acima do teto de proteína: troca o prato mais proteico por um com menos */
  const limite = goals().p! * teto();
  const semanaDe = (n: number) => (new Date().getDay() + inicio + n) % 7;
  const proteina = (d: DiaCardapio, n: number) => {
    const { f, extras } = planoDia(d, comprados, 0, semanaDe(n));
    return (
      d.reduce((s, o, i) => s + (o ? o.x[2] * fatorDe(o, f[i]) : 0), 0) +
      extras.reduce((s, o) => s + o.x[2], 0)
    );
  };
  for (let d = primeiro; limite && d < 7; d++) {
    const dia = dias[d];
    for (let n = 0; n < 8 && proteina(dia, d) > limite; n++) {
      const usados = new Set(dia.map(o => o?.x[0]));
      const porProteina = dia
        .map((o, i) => i)
        .filter(i => dia[i])
        .sort((a, b) => dia[b]!.x[2] - dia[a]!.x[2]);
      let trocou = false;
      for (const i of porProteina) {
        const menos = pools[d][i].filter(o => o.x[2] < dia[i]!.x[2] - 3 && !usados.has(o.x[0]));
        if (!menos.length) continue;
        const nota = (o: PratoPontuado) =>
          o.sc - 3 * (uso[o.x[0]] || 0) - (dias[d - 1]?.[i]?.x[0] == o.x[0] ? 20 : 0);
        const nova = maiorNota(menos, nota)!;
        uso[dia[i]!.x[0]]--;
        conta(nova);
        dia[i] = nova;
        trocou = true;
        break;
      }
      if (!trocou) break;
    }
  }
  const diaCusto = (d: DiaCardapio, n: number) => {
      const { f, extras } = planoDia(d, comprados, 0, semanaDe(n));
      return (
        d.reduce((s, o, i) => s + (o ? custo(o) * fatorDe(o, f[i]) : 0), 0) +
        extras.reduce((s, o) => s + custo(o), 0)
      );
    },
    total = () => dias.reduce((s, d, n) => s + diaCusto(d, n), 0),
    orc = +p.orc || 0;
  interface Troca {
    d: number;
    i: number;
    o: PratoPontuado;
    alt: PratoPontuado;
    /** reais que poupa */
    g: number;
  }
  /* acima do orçamento: troca o prato mais caro por outro mais barato do mesmo grupo, um de cada vez */
  const perde = orc ? window.Passo?.guarda() : undefined;
  if (orc)
    for (let n = 0; n < 100 && total() > orc; n++) {
      let m = null as Troca | null;
      for (let d = primeiro; d < 7; d++)
        dias[d].forEach((o, i) => {
          if (!o) return;
          const alt = pools[d][i]
            .filter(a => custo(a) < custo(o) - 0.01 && (uso[a.x[0]] || 0) < 3)
            .sort((a, b) => (uso[a.x[0]] || 0) - (uso[b.x[0]] || 0) || custo(a) - custo(b))[0];
          if (alt) {
            /* prato do passo da semana sai por último */
            const peso = perde?.(o, alt, i) ? 0.1 : 1;
            const g = ((custo(o) - custo(alt)) / (1 + (uso[alt.x[0]] || 0))) * peso;
            if (!m || g > m.g) m = { d, i, o, alt, g };
          }
        });
      if (!m) break;
      uso[m.o.x[0]]--;
      conta(m.alt);
      dias[m.d][m.i] = m.alt;
    }
  return {
    dias,
    planos: dias.map((d, n) =>
      n || inicio ? planoDia(d, comprados, 0, semanaDe(n)) : planoHoje(),
    ),
    total: total(),
    orc,
  };
}
