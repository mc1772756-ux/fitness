/* ---------- Plano ---------- */
const L: Record<string, number> = { ini: 0, int: 1, adv: 2 };
/* Iniciante: começa em 100 min de caminhada e soma 10 por semana com treino, até 150.
   Quem fica 21 dias parado volta ao começo, como na força */
function metaIniciante() {
  const datas = Object.values(docs)
    .filter(v => v.type == 'treino')
    .map(v => v.date)
    .sort();
  const atual = segD(today());
  const semanas = new Set();
  let depois: string = today();
  for (const data of datas.reverse()) {
    if (Date.parse(depois) - Date.parse(data!) >= 21 * 864e5) break;
    if (data! < atual) semanas.add(segD(data!));
    depois = data!;
  }
  return Math.min(150, 100 + 10 * semanas.size);
}
function weekPlan() {
  const p = pf(),
    st = [...p.dias].map(Number).sort((a, b) => (a || 7) - (b || 7)),
    free = [1, 2, 3, 4, 5, 6, 0].filter(d => !st.includes(d)),
    rest = free.includes(0) ? 0 : free[free.length - 1],
    w = free.filter(d => d !== rest),
    goal =
      (p.nivel == 'ini' ? metaIniciante() : [100, 150, 200][L[p.nivel]]) +
      (window.Musculos?.minutosExtra(p) || 0) +
      (window.Foco?.minutos(p) || 0),
    min = w.length
      ? p.pend
        ? 15
        : clamp(Math.ceil(goal / w.length / 5) * 5 + 5 * (evo().caminhada?.st || 0), 15, 60)
      : 0;
  const o: Record<string, DiaPlano> = {};
  st.forEach((d, i) => (o[d] = { k: 'forca', v: 'AB'[i % 2] }));
  w.forEach(d => (o[d] = { k: 'caminhada', min }));
  o[rest] = { k: 'descanso' };
  return { o, min, walk: min * w.length, n: st.length + w.length };
}
/* Aparelhos: em casa, peso improvisado vale; na academia só o que a pessoa marcou */
const EQCASA = [
    ['halteres', 'Halteres'],
    ['banco', 'Banco firme'],
    ['esteira', 'Esteira'],
    ['bike', 'Bicicleta ergométrica'],
  ],
  EQACAD = [
    ['halteres', 'Halteres'],
    ['banco', 'Banco'],
    ['legpress', 'Leg press'],
    ['extensora', 'Cadeira extensora'],
    ['flexora', 'Cadeira flexora'],
    ['puxada', 'Puxada alta'],
    ['remadacabo', 'Remada no cabo'],
    ['esteira', 'Esteira'],
    ['bike', 'Bicicleta ergométrica'],
  ];
const PRECISA: Record<string, string[]> = {
  legpress: ['legpress'],
  extensora: ['extensora'],
  flexora: ['flexora'],
  puxada: ['puxada'],
  remadabaixa: ['remadacabo'],
  supino: ['halteres', 'banco'],
};
const PESO_NIVEL = (id: string) => NV[id] || 1,
  temEq = (id: string, cs: boolean) => {
    const t = cs ? pf().eqacad : pf().eqcasa,
      n = PRECISA[id] || (cs && EX[id].w ? ['halteres'] : []),
      /* exercícios extras dizem o que usam; em casa o peso pode ser improvisado */
      extra = (INFO[id]?.eq || []).filter((x: string) => cs || x != 'halteres');
    return [...n, ...extra].every(x => t.includes(x));
  };
const SEM: Record<string, string[]> = {
  legpress: ['extensora', 'agachamento', 'cadeira', 'ponte'],
  extensora: ['legpress', 'cadeira'],
  flexora: ['ponte', 'terra'],
  puxada: ['remadabaixa', 'remada', 'perdigueiro'],
  remadabaixa: ['puxada', 'remada', 'perdigueiro'],
  supino: ['flexao', 'joelhos', 'parede', 'perdigueiro'],
  terra: ['flexora', 'ponte'],
  goblet: ['agachamento', 'cadeira'],
  remada: ['remadabaixa', 'puxada', 'perdigueiro'],
  desenvolvimento: ['perdigueiro', 'inseto'],
};
