// Monta o treino do dia e troca o que a pessoa não pode fazer.
/* Dias seguidos de força: no 2º (e 4º) dia as pernas descansam e o foco vira tronco */
const dePerna = (id: string) =>
  /^(Pernas|Glúteos|Panturrilhas|Frente|Parte d[ea] [a-zçá ]*coxa)/.test(EX[id].m);
function pernasDescansam(d: number) {
  const W = weekPlan();
  let dt = dateOf(d);
  let antes = 0;
  while (antes < 6) {
    dt = somaD(dt, -1);
    if (!docs['treino-' + dt]?.ids?.some(dePerna) && planOf(dt, W).k != 'forca') break;
    antes++;
  }
  return antes % 2 == 1;
}
/* Troca os exercícios de pernas por tronco e abdômen que a pessoa consegue fazer */
function pouparPernas(lista: string[], cs: boolean, l: number) {
  const r = lista.filter((x: string) => !dePerna(x));
  const tronco = [
    ['parede', 'joelhos', 'flexao'][l],
    cs ? 'remadabaixa' : 'remada',
    'desenvolvimento',
    'perdigueiro',
    l ? 'inseto' : 'pranchaj',
    l ? 'prancha' : 'inseto',
    'puxada',
    'parede',
  ];
  for (const x of tronco) {
    const serve = podeEx(x) && temEq(x, cs) && !doeu(x) && PESO_NIVEL(x) <= l + 2;
    if (r.length < 5 && serve && !r.includes(x)) r.push(x);
  }
  /* sem tronco que sirva, volta com pernas leves (já sem dor) para completar 4 */
  for (const x of lista) if (r.length < 4 && !r.includes(x)) r.push(x);
  return r.length >= 3 ? r : lista;
}
/* movimentos que completam o treino quando a dor ou o aparelho tiram outros */
const ENCHER = [
  'ponte',
  'perdigueiro',
  'inseto',
  'marcha',
  'cadeira',
  'panturrilha',
  'remadabaixa',
  'puxada',
];

function session(v: string, d = sel) {
  /* o que a pessoa não tem tido tempo de fazer vai para o fim */
  const r = montarSessao(v, d),
    fim = (docs.memoria as MemoriaApp | undefined)?.fim || [];
  const l = [...r.filter(x => !fim.includes(x)), ...r.filter(x => fim.includes(x))];
  return abrindo(l);
}
/* perfil Força: o movimento que a pessoa quer ver subir abre o treino, com ela descansada */
const MOVIMENTOS: Record<string, RegExp> = {
  agachar: /agacha|cadeira|goblet|legpress/,
  empurrar: /supino|flexao|parede|joelhos|desenvolvimento/,
  puxar: /remada|puxada/,
  chao: /terra|ponte/,
};
function abrindo(l: string[]) {
  const p = pf();
  const re = p.perfilEntrada == 'forca' ? MOVIMENTOS[p.mov] : undefined;
  return re ? [...l.filter(x => re.test(x)), ...l.filter(x => !re.test(x))] : l;
}
function montarSessao(v: string, d: number) {
  const p = pf(),
    l = L[p.nivel],
    J = p.lim.includes('joelho'),
    C = p.lim.includes('coluna'),
    O = p.lim.includes('ombro');
  if (p.pend) {
    tirados = LEVE.filter(doeu);
    const r = LEVE.filter(x => !doeu(x) && podeEx(x));
    return r.length ? r : ['alongar'];
  }
  const cs = onde(d) == 'academia',
    perna = J || !l ? 'cadeira' : l == 1 ? 'agachamento' : C ? 'agachamento' : 'goblet',
    peito = O ? 'perdigueiro' : ['parede', 'joelhos', 'flexao'][l],
    /* prancha é isométrica: fora para pressão alta e coração */
    semPrancha = O || p.care.d.has || p.care.d.cardio,
    nucleo = semPrancha ? 'inseto' : l ? 'prancha' : 'pranchaj';
  let a = cs
    ? v == 'A'
      ? [J ? 'ponte' : 'legpress', O || !l ? peito : 'supino', 'remadabaixa', 'panturrilha', nucleo]
      : [
          C || !l ? 'ponte' : 'terra',
          O ? 'remadabaixa' : 'puxada',
          J || !l ? 'cadeira' : 'afundo',
          O ? 'perdigueiro' : 'desenvolvimento',
          l ? 'inseto' : nucleo,
        ]
    : v == 'A'
      ? [perna, peito, C ? 'perdigueiro' : 'remada', 'panturrilha', nucleo]
      : [
          'ponte',
          C ? 'panturrilha' : !l ? 'cadeira' : J ? 'terra' : 'afundo',
          O ? (C ? 'panturrilha' : 'remada') : 'desenvolvimento',
          'perdigueiro',
          l ? 'inseto' : 'panturrilha',
        ];
  if (!cs && l == 2 && v == 'B' && !C && !J) a.splice(2, 0, 'terra');
  /* B também empurra: peito e costas duas vezes mesmo com 2 dias de força */
  if (v == 'B' && !O) a[a.length - 1] = peito;
  if (p.care.d.gest) {
    const g = onde(d) == 'academia';
    a =
      v == 'A'
        ? [
            'cadeira',
            O ? 'panturrilha' : 'parede',
            g ? 'remadabaixa' : C ? 'perdigueiro' : 'remada',
            'panturrilha',
            'marcha',
          ]
        : [
            'cadeira',
            O ? 'panturrilha' : 'desenvolvimento',
            'perdigueiro',
            'panturrilha',
            'marcha',
          ];
  }
  const recebido = window.Recebidos?.achar(v);
  if (recebido) return sessaoRecebida(recebido.itens, d, cs);
  /* um treino recebido que foi tirado: volta a valer o A */
  if (v[0] == 'R') v = 'A';
  const meu = manualDe(v, p);
  /* ganhar músculo: divide por dias ou acrescenta braços e ombros */
  const serveDia = (x: string) => EX[x] && podeEx(x) && temEq(x, cs) && PESO_NIVEL(x) <= l + 2;
  if (!meu && window.Inteligente) a = window.Inteligente.dividir(a, v, cs, serveDia);
  const dividiu = !!window.Inteligente?.dividido(p, cs, serveDia);
  if (meu) a = meu.map(x => x.id).filter((x: string) => EX[x] && podeEx(x));
  /* quem tem extensora ou flexora ganha o exercício no treino B; o que falta vira uma alternativa possível */
  if (cs && !p.care.d.gest && v == 'B' && !meu && !dividiu) {
    const x = ['extensora', 'flexora'].find(x => temEq(x, true) && podeEx(x));
    if (x) a[2] = x;
  }
  const serve = (x: string) => podeEx(x) && temEq(x, cs) && PESO_NIVEL(x) <= l + 2;
  a = a.map(x =>
    temEq(x, cs) ? x : (SEM[x] || []).find((y: string) => serve(y) && !a.includes(y)) || '',
  );
  a = a.filter(Boolean);
  a = [...new Set(a)];
  for (const x of p.care.d.gest
    ? ['perdigueiro', 'remada']
    : ['ponte', 'marcha', 'inseto', 'cadeira'])
    if (!meu && a.length < 5 && !a.includes(x) && podeEx(x) && temEq(x, cs)) a.push(x);
  const r = [
    ...new Set(
      a.map(x => {
        const t = p.troca[x];
        return t && podeEx(t) && temEq(t, cs) && !a.includes(t) ? t : x;
      }),
    ),
  ];
  const { out, sai } = semDor(r, cs, d);
  /* ao poupar o que doeu, completa com movimentos leves para o treino não ficar curto */
  /* sem as trocas da lista, completa com movimentos leves: 4 é o mínimo do treino */
  for (const x of ENCHER) {
    if (out.length >= 4) break;
    if (!out.includes(x) && !sai(x) && podeEx(x) && temEq(x, cs)) out.push(x);
  }
  if (!out.length)
    out.push(
      Object.keys(EX).find(
        x =>
          NV[x] == 1 && !doeu(x) && podeEx(x) && temEq(x, cs) && x != 'caminhada' && x != 'alongar',
      ) || 'alongar',
    );
  /* na divisão superior e inferior as pernas já descansam entre um dia e outro */
  const poupa = !meu && !dividiu && pernasDescansam(d);
  const meus = poupa ? pouparPernas(out, cs, l) : out;
  const rotina = ajustarRotina(meu ? meus : semIndesejados(meus, cs), p, cs);
  if (meu) return rotina;
  const serveVar = (x: string) =>
    EX[x] && podeEx(x) && temEq(x, cs) && !doeu(x) && PESO_NIVEL(x) <= l + 1 && !p.fora.includes(x);
  const lista = window.Inteligente?.ajustar(rotina, serveVar, today()) || rotina;
  if (!window.Foco) return comPreferidos(lista, cs);
  /* área em foco: entra um exercício que a pessoa possa fazer com o que tem */
  const cabeNoFoco = (x: string) =>
    EX[x] && podeEx(x) && temEq(x, cs) && !doeu(x) && PESO_NIVEL(x) <= l + 1 && !p.fora.includes(x);
  return comPreferidos(window.Foco.reforcar(lista, p.areas || [], cabeNoFoco, HL), cs);
}
