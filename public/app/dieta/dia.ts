// Porções do dia, bebidas e desconto.
/* Aproxima o dia da meta: cada refeição tem a sua porção, perto da meta dela (metas.ts; até 1,5;
   sem doença, 1,75 ou 2 com gasto muito alto; até 1,25 com semaglutida), e reforços tirados das
   opções de lanche (até 3; até 5 se o dia ficar muito abaixo).
   Com semaglutida e enjoo, intestino preso ou diarreia a porção não cresce: entram só lanches
   pequenos, para comer ao longo do dia. */
function planoDia(dia: DiaCardapio, casa?: Set<string>, bebido = 0, wd?: number): PlanoDoDia {
  const p = pf(),
    G = goals(),
    o = { f: MENU.map(() => 1), extras: [] as PratoPontuado[] };
  /* abaixo do peso: o dia mira a meta inteira; sem doença e antes dos 60, a proteína pode passar mais */
  const magro = imc(p) > 0 && imc(p) < 18.5,
    folga = magro && !p.doe.length && !p.pend && +p.idade < 60 ? 1.6 : teto();
  /* sem meta na tela, as porções seguem uma referência que não é mostrada */
  const meta = Metas.energia(p, G);
  if (!meta) return o;
  /* gasto muito alto: a meta de proteína vira uma fatia pequena da energia, e o teto dela travava as
     porções. O teto acompanha as calorias: 18% sem doença dos 18 aos 59 anos, 15% nos outros, nunca
     acima de 2 g por quilo (faixa aceita: 10 a 35%, DRI, IOM 2005,
     https://doi.org/10.17226/10490) */
  const fatia = !p.doe.length && +p.idade >= 18 && +p.idade < 60 ? 0.18 : 0.15;
  const pelaEnergia = p.pend || p.care.d.renal ? 0 : Math.min((meta * fatia) / 4, 2 * +p.peso);
  const tetoP = G.p ? Math.max(G.p * folga, pelaEnergia) : 0;
  const doente = !!p.doe.length || !!p.pend;
  /* refeição fixa e marmita contam no total, mas a porção delas não muda */
  const soma = (n: 1 | 2, fixa: boolean, f = o.f) =>
    dia.reduce(
      (s, x, i) => s + (x && !!(x.fixa || x.marmita) == fixa ? x.x[n] * fatorDe(x, f[i]) : 0),
      0,
    );
  const base = soma(1, false),
    bebidas = dia.flatMap((x, i) => bebidaDe(i, x) ?? []),
    fixoK = soma(1, true) + bebidas.reduce((s, b) => s + b.kcal, 0),
    fixoP = soma(2, true) + bebidas.reduce((s, b) => s + b.p, 0);
  if (!base && !fixoK) return o;
  const sintomas = p.care.m.glp1 && p.gi.length;
  const protBase = soma(2, false);
  if (!sintomas && base) {
    const metas = Metas.dia(wd);
    /* a bebida sugerida faz parte da refeição dela */
    const comBebida = metas.map((m, i) => {
      const b = bebidaDe(i, dia[i] || null);
      return m && { kcal: m.kcal - (b?.kcal || 0), p: m.p - (b?.p || 0) };
    });
    o.f = dia.map((x, i) => (x && !x.fixa && !x.marmita ? Metas.porcao(x.x, comBebida[i]) : 1));
    /* o dia inteiro não passa do teto de proteína nem de 110% das calorias: encolhe primeiro
       a refeição que mais passa da meta dela */
    const reduzir = (n: 1 | 2, limite: number, menor: (i: number) => number) => {
      while (soma(n, false) + (n == 1 ? fixoK : fixoP) > limite) {
        const passa = (i: number) =>
          dia[i]!.x[n] * o.f[i] - ((n == 1 ? comBebida[i]?.kcal : comBebida[i]?.p) || 0);
        const [i] = dia
          .map((_, i) => i)
          .filter(i => dia[i] && !dia[i]!.fixa && !dia[i]!.marmita && o.f[i] > menor(i))
          .sort((a, b) => passa(b) - passa(a));
        if (i === undefined) break;
        o.f[i] -= 0.25;
      }
    };
    reduzir(1, meta * 1.1, i => Metas.menor(dia[i]!.x, comBebida[i] || { kcal: meta, p: 0 }));
    if (G.p) reduzir(2, tetoP, () => 1);
    if (window.Compra?.ativa()) o.f = Compra.porcao(dia, o.f);
  }
  let k = fixoK + soma(1, false),
    pr = fixoP + soma(2, false);
  /* sem meta de proteína, os reforços só completam a energia */
  const prot = G.p || 0;
  const usados = new Set(dia.map(x => x?.x[0]));
  /* passado o teto de proteína, lanche quase sem proteína, como fruta, ainda cabe com pouca folga:
     5%, ou 15% enquanto o dia está abaixo de 80% das calorias */
  const cabe = (x: PratoPontuado) =>
    !usados.has(x.x[0]) &&
    k + x.x[1] <= meta * 1.1 &&
    (!G.p || pr + x.x[2] <= tetoP + (x.x[2] <= 5 ? G.p * (k < meta * 0.8 ? 0.15 : 0.05) : 0)) &&
    (!sintomas || x.x[1] <= 250);
  /* as bebidas já dão parte da energia: reforço só por caloria fica de fora */
  /* meta alta com pouca proteína: três lanches não bastam. Vão até cinco, só enquanto o dia está
     abaixo de 80% das calorias; o teto de proteína continua valendo (cabe) */
  const falta3 = () => k + bebido < meta * (magro ? 0.95 : 0.85) || pr < prot * 0.85;
  const falta5 = () => !doente && !p.care.m.glp1 && k + bebido < meta * 0.8;
  /* dia grande: um segundo lanche, mesmo com as refeições já perto da meta */
  const segundo = () => meta >= Metas.GRANDE && !o.extras.length && k + bebido < meta * 0.95;
  while (segundo() || (o.extras.length < 3 && falta3()) || (o.extras.length < 5 && falta5())) {
    const falta = pr < prot * 0.85;
    let c = saudaveis(opts(2, dia).filter(cabe));
    if (window.Compra?.ativa()) c = Compra.reforcos(c, dia, o);
    if (!c.length) break;
    const e = Variar.reforco(c, falta ? prot * 0.85 - pr : 0, meta * 0.85 - k, dia, o.extras, casa);
    usados.add(e.x[0]);
    o.extras.push(e);
    k += e.x[1];
    pr += e.x[2];
  }
  return o;
}
/* quantas porções do prato, num dia em que as outras são f */
const gramasDe = (nome: string, g: number) => window.Caseira?.gramas(nome, g) ?? `${g} g`;
const fatorDe = (o: PratoPontuado, f: number) => (o.fixa ? 1 : (o.marmita ?? f));
const vezes = (f: number) => f.toLocaleString('pt-BR');
const PRN = ['', 'Barato', 'Preço médio', 'Mais caro'],
  CON = ['', 'Bem comum', 'Conhecido', 'Menos comum'];
/* o dia de hoje: pulando refeição com risco de hipoglicemia, as outras não crescem */
const planoHoje = (): PlanoDoDia =>
  window.Remedios?.travado(pf())
    ? { f: MENU.map(() => 1), extras: [] as PratoPontuado[] }
    : planoDia(
        MENU.map((_, i) => pickOf(i)[2] || null),
        undefined,
        bebidasHoje().reduce((s, b) => s + b.kcal, 0),
      );
/* a bebida sugerida com o prato da refeição i */
function bebidaDe(i: number, o: PratoPontuado | null): ItemRefeicao | null {
  return window.BebidaMenu?.item(BebidaMenu.da(pf(), i, o)) ?? null;
}
const bebidasHoje = () =>
  mealsOf(today())
    .filter(([, m]) => m.bebida)
    .map(([, m]) => ({ kcal: sum(m.items).kcal, at: m.at! }));
/* Com insulina, semaglutida, doença do coração ou dos rins e peso baixo, nada encolhe. */
function descontoHoje(f: number[]): number[] {
  const p = pf(),
    c = p.care,
    G = goals(),
    baixo = +p.peso / (+p.altura / 100) ** 2 < 18.5;
  const nada = MENU.map(() => 1);
  if (!window.Desconto || !G.kcal || p.nums == 'nao' || baixo) return nada;
  if (c.noDef || c.m.glp1 || c.d.cardio || c.d.renal || window.Remedios?.travado(p)) return nada;
  const pratos = MENU.map((_, i) => pickOf(i)[2] || null);
  const planejado = pratos.reduce(
    (s, o, i) => s + (o ? o.x[1] * fatorDe(o, f[i]) + (bebidaDe(i, o)?.kcal ?? 0) : 0),
    0,
  );
  return Desconto.calcular({
    pratos,
    f,
    bebidas: bebidasHoje(),
    feitas: mealsOf(today()).flatMap(([, m]) => {
      const i = MENU.findIndex(([n]) => n === m.name);
      return i < 0 ? [] : [{ i, at: m.at! }];
    }),
    sobra: Math.max(0, G.kcal * 0.9 - planejado),
  });
}
/* o prato de uma refeição de hoje, já com o desconto das bebidas */
const porcaoHoje = (x: Prato, f: number, m: number) =>
  window.Desconto?.prato(x, f, m) ?? {
    kcal: x[1] * f,
    p: x[2] * f,
    gramas: (k: string) => x[5][k] * f,
  };
/* `usados`: as escolhas já feitas das refeições antes desta, para não refazê-las */
const pickOf = (i: number, usados?: DiaCardapio): [Prato | null, number, PratoPontuado | null] => {
  if (window.Remedios && (!Remedios.faz(pf(), i) || Remedios.puladas().includes(i)))
    return [null, 0, null];
  const fixa = window.fixaDe?.(pf(), i);
  if (fixa) {
    const o = pratoFixo(fixa, i);
    return [o.x, 1, o];
  }
  const pote = window.Marmita?.prato(i, today());
  if (pote) return [pote.x, 1, pote];
  const trocado = window.Troca?.prato(i);
  if (trocado) return [trocado.x, 1, trocado];
  const meu = window.TrocarPrato?.escolhido(i);
  if (meu) return [meu.x, opts(i, usados).length, meu];
  const novo = window.Prato?.escolhido(i);
  if (novo) return [novo.x, opts(i, usados).length, novo];
  const a = opts(i, usados),
    o = (a.length && a[menuPick[i] % a.length]) as PratoPontuado | null;
  return [o && o.x, a.length, o];
};
