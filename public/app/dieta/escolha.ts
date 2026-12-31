// Quais pratos servem para a pessoa.
const semAcento = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
/* palavra do campo "não como" -> ingredientes que ela tira do cardápio */
const SIN = [
  [/^ovo/, 'ovo ovof'],
  [/^(leite|lacteo|lactose|laticinio|derivado)/, 'leite iogurte queijo mussarela ricota whey'],
  [/^queijo/, 'queijo mussarela ricota'],
  [/^(peixe|frutos do mar|pescado)/, 'peixe pintado atum sardinha'],
  [/^carne( (vermelha|bovina|de boi))?$/, 'carne moida porco linguica'],
  [/^(carne (de )?)?(porco|suin[oa])/, 'porco linguica'],
  [/^(ave|galinha)( |$)/, 'frango coxa'],
  [/^(gluten|trigo)/, 'paof pao macarrao aveia'],
  [/^pao/, 'paof pao'],
  [/^massa/, 'macarrao'],
  [/^(fruta)/, 'banana maca laranja mamao manga morango goiaba caju cupuacu acai pequi'],
  [/^(noz|oleaginosa|castanha)/, 'castanha'],
  [/^(verdura|folha)/, 'salada couve'],
  [/^soja/, 'tofu'],
  [/^amendoi/, 'amendoim'],
  [/^milho/, 'milho cuscuz polenta'],
  [/^(mandioca|aipim|macaxeira)/, 'mandioca tapioca farofa tucupi'],
] as [RegExp, string][];
function vetados(termos: string[]) {
  const out = new Set<string>();
  termos.forEach(t => {
    /* "carne de frango" é frango; "batata-doce" e "batata doce" são o mesmo */
    const nome = (x: string) => semAcento(x).replace(/-/g, ' ');
    const w = nome(t)
      .replace(/^carne de (?=frango|peixe)/, '')
      .replace(/s$/, '');
    SIN.forEach(([re, ks]) => re.test(w) && ks.split(' ').forEach(k => out.add(k)));
    Object.entries(FOOD).forEach(
      ([k, f]) =>
        (nome(f[0]).split(' ')[0] == w.split(' ')[0] ||
          nome(f[0]) == w ||
          /* "Pasta de amendoim" também é amendoim */
          nome(f[0]).endsWith(' de ' + w)) &&
        !/ de porco/.test(w) &&
        out.add(k),
    );
  });
  return out;
}
/* com doença ou a partir dos 60 anos, a folga de proteína acima da meta é menor */
const teto = () => (pf().doe.length || +pf().idade >= 60 ? 1.15 : 1.3);
/* comida de todo dia, que pode se repetir */
const DIARIOS = 'arroz integral feijao salada tomate cenoura azeite cebola'.split(' ');
/* 1 barato, 2 médio, 3 mais caro; almoço e jantar (ímpares) têm faixas maiores */
function faixaPreco(x: Prato, i: number, regiao = fatorRegiao()) {
  const cu = custoX(x) * regiao;
  return cu <= (i % 2 ? 6 : 3) ? 1 : cu <= (i % 2 ? 9 : 5) ? 2 : 3;
}
/* a mesma lista era refeita mais de cem vezes para desenhar uma tela: dentro de um desenho
   (comEscolhas) ela é guardada. A chave leva tudo o que pode mudar no meio dele. */
let escolhas: Map<string, PratoPontuado[]> | null = null;
function comEscolhas(fazer: () => void) {
  if (escolhas) return fazer();
  escolhas = new Map();
  try {
    fazer();
  } finally {
    escolhas = null;
  }
}
const opts = (i: number, usados?: DiaCardapio): PratoPontuado[] => {
  /* cada refeição anterior é escolhida uma vez só: chamar pickOf(j) solto repetia as de antes dele */
  const dia: DiaCardapio = [];
  if (!usados) for (let j = 0; j < i; j++) dia[j] = pickOf(j, dia)[2];
  const antes = MENU.slice(0, i).map((_, j) => (usados || dia)[j]);
  /* montando outro dia da semana, a compra muda por dentro: aí não guarda */
  const c = window.Compra;
  if (!escolhas || c?.alvo || Object.keys(c?.reservado || {}).length) return calcularOpts(i, antes);
  const chave = JSON.stringify([
    ...[i, today(), versaoDados, Guardado.versao, menuPick, !!c?.solta],
    antes.map(o => o && [o.x[0], !!o.fixa]),
  ]);
  let lista = escolhas.get(chave);
  if (!lista) escolhas.set(chave, (lista = calcularOpts(i, antes)));
  return lista;
};
const calcularOpts = (i: number, antes: DiaCardapio): PratoPontuado[] => {
  const { p: meta, kcal: metaK } = goals(),
    folga = teto();
  const excesso = (prot: number) =>
    !meta ? 0 : prot > meta * folga * 0.3 ? 4 : prot > meta * 0.25 ? 2 : 0;
  /* almoço ou jantar leve demais para a meta deixa o dia dependente de reforços */
  const leve = (x: Prato) =>
    i % 2 ? (x[2] < (meta || 0) * 0.15 ? 2 : 0) + (x[1] < (metaK || 0) * 0.15 ? 2 : 0) : 0;
  const p = pf(),
    c = p.care,
    bad = p.evitar
      .toLowerCase()
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 2),
    /* número do dia corrido, no fuso da pessoa: a volta não recomeça na virada do mês */
    day = Math.round(Date.parse(today() + 'T00:00:00Z') / 864e5),
    veto = vetados(bad),
    fora = window.Prato?.recusados(),
    passo = window.Passo?.noCardapio(i, p);
  /* gestação e amamentação: sem peixe grande e sem queijo fresco (risco de listéria) */
  if (c.d.gest) for (const k of ['atum', 'queijo', 'ricota']) veto.add(k);
  /* remédio perto desta refeição tira alguns alimentos dela */
  const semRemedio = window.Remedios?.analise(p, false).sem[i];
  /* o preço da região vale para todos os pratos: calculado uma vez */
  const regiao = fatorRegiao();
  /* evita repetir ovo, carne ou fruta no mesmo dia */
  const ja = new Set(antes.flatMap(o => o?.f || []).map(k => Variar.nome(k)));
  /* prato que, somado ao que já veio no dia, gasta cedo a proteína e deixa faltar caloria */
  const proteinaAntes = antes.reduce((s, o) => s + (o?.x?.[2] || 0), 0);
  const cheio = (prot: number) =>
    meta && proteinaAntes + prot > meta * folga * [0.35, 0.7, 0.8, 1][i];
  const L0 = (passo?.pratos || MENU[i][1])
    .map((x): PratoPontuado => {
      const f = x[4].split(' '),
        pr = faixaPreco(x, i, regiao),
        co = Math.max(...f.map(k => CP[k][1]));
      return {
        x,
        f,
        pr,
        co,
        rep:
          Variar.repetido(
            f.filter(k => !DIARIOS.includes(k)),
            ja,
          ) + (cheio(x[2]) ? 4 : 0),
        sc:
          f.reduce((s, k) => s + (p.food[k] > 0 ? 1 : 0), 0) +
          (x[7] ? 5 : 0) +
          (window.Equipamentos?.pontos(x) || 0) +
          (passo?.pontos(f) || 0) -
          excesso(x[2]) -
          leve(x) +
          (window.Foco?.nota(p, x[1], x[2]) || 0) +
          (c.dm && x[3].includes('d') ? 6 : 0) +
          ((c.d.has || c.d.dislip || c.d.cardio) && x[3].includes('h') ? 6 : 0) +
          (c.m.glp1 && x[3].includes('s') ? 6 : 0) -
          (p.estilo == 'comum' ? 2 * (co - 1) : 0) -
          (({ eco: 3, medio: 1, livre: 0 } as Record<string, number>)[p.gasto] ?? 1) * (pr - 1),
      };
    })
    .filter(
      o =>
        !fora?.has(o.x[0]) &&
        (!o.x[7] || o.x[7] == p.regiao || o.x[7] == window.Tematicas?.ativa()) &&
        p.dieta.every(t => o.x[3].includes(t)) &&
        !o.f.some(k => p.food[k.replace('ovof', 'ovo')] < 0) &&
        !o.f.some(k => veto.has(k)) &&
        !window.Alergia?.prato(p, o.x) &&
        !bad.some(b => semAcento(o.x[0]).includes(semAcento(b).replace(/s$/, ''))),
    )
    .sort((a, b) => b.sc - a.sc);
  if (semRemedio) {
    const L1 = L0.filter(
      o => !o.f.some(k => semRemedio.comidas.includes(k)) && !semRemedio.nome.test(o.x[0]),
    );
    if (L1.length) L0.splice(0, L0.length, ...L1);
  }
  if (window.Equipamentos) L0.splice(0, L0.length, ...Equipamentos.filtrar(L0));
  if (window.Tematicas) L0.splice(0, L0.length, ...Tematicas.filtrar(L0));
  if (!L0.length) return L0;
  if (window.Compra?.ativa()) return Compra.ordenar(L0, i, antes);
  /* roda entre os melhores, alternando o tipo, para o mesmo prato não voltar todo dia */
  const top = Variar.melhores(paraRodar(L0), i);
  let roda = Variar.doDia(top, day);
  if (window.Favoritos) roda = Favoritos.vez(roda, paraRodar(L0), day, i);
  const L = [...roda, ...L0.filter(o => !roda.includes(o))];
  L.forEach(o => (o.sc -= o.rep!));
  return L;
};
/* Fica com as opções que atendem mais necessidades de saúde; se for só uma, aceita também o nível
   logo abaixo, para variar. */
function saudaveis(L: PratoPontuado[]) {
  const c = pf().care,
    tags = [c.dm && 'd', (c.d.has || c.d.dislip || c.d.cardio) && 'h', c.m.glp1 && 's'].filter(
      Boolean,
    ),
    n = (o: PratoPontuado) => tags.filter(t => o.x[3].includes(t as string)).length,
    max = Math.max(0, ...L.map(n));
  if (!max) return L;
  const b = L.filter(o => n(o) == max);
  return b.length > 1 ? b : L.filter(o => n(o) >= Math.max(1, max - 1));
}
/* Pratos que entram na roda do dia. Com menos de 7 na marca de saúde completa, valem todos os bons
   para diabetes; com menos de 3 desses, a lista inteira. */
function paraRodar(L: PratoPontuado[]) {
  const bons = saudaveis(L),
    diabetes = pf().care.dm,
    dm = L.filter(o => diabetes && o.x[3].includes('d'));
  return bons.length > 6 ? bons : dm.length > 2 ? dm : L;
}
window.RECEITAS?.juntar!(FOOD, CP, MENU);
window.PORCOES?.aplicar(FOOD, MENU);
