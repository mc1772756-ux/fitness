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
  return [...r.filter(x => !fim.includes(x)), ...r.filter(x => fim.includes(x))];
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
/* Tira o que doeu (ou troca por um mais fácil) e alivia quando faltou força */
function semDor(r: string[], cs: boolean, d: number) {
  const usados: string[] = [],
    out: string[] = [];
  tirados = r.filter(doeu);
  const dia = dateOf(d);
  const sai = (x: string) => doeu(x) || (!!window.Resposta && doeuHaPouco(x, dia));
  poupados = r.filter(x => sai(x) && !doeu(x));
  const fraco = window.Resposta?.forca(dia);
  for (let x of r) {
    if (!sai(x)) {
      /* faltou força: a versão mais fácil, quando existe */
      if (fraco) x = viz(x, -1, [...r, ...usados]) || x;
      out.push(x);
      continue;
    }
    const t = viz(x, -1, [...r, ...usados]);
    if (t && !sai(t) && temEq(t, cs)) {
      usados.push(t);
      out.push(t);
    }
  }
  return { out, sai };
}
/* Treino recebido: os exercícios que vieram, com as mesmas travas; nada é acrescentado */
function sessaoRecebida(itens: ItemManual[], d: number, cs: boolean) {
  const p = pf();
  const serve = (x: string) => window.Recebidos!.serve(x, cs) && !p.fora.includes(x);
  const lista: string[] = [];
  for (const { id } of itens) {
    const troca = p.troca[id];
    const x = troca && serve(troca) ? troca : serve(id) ? id : (SEM[id] || []).find(serve) || '';
    if (x && !lista.includes(x)) lista.push(x);
  }
  const { out } = semDor(lista, cs, d);
  return out.length ? out : ['alongar'];
}
/* Tira o que a pessoa não quer e inclui o que ficou para este treino */
function ajustarRotina(lista: string[], p: Perfil, cs: boolean) {
  const r = lista.filter((x: string) => !p.fora.includes(x));
  for (const x of p.depois) {
    if (EX[x] && !r.includes(x) && !p.fora.includes(x) && podeEx(x) && temEq(x, cs) && !doeu(x))
      r.push(x);
  }
  return r.length ? r : ['alongar'];
}
/* Exercício que doeu 2 vezes ou mais em 60 dias sai do treino, trocado por um mais fácil quando houver */
let tirados: string[] = [];
let poupados: string[] = [];
const doeu = (id: string) => {
  const de = Date.parse(today()) - 60 * 864e5;
  const dias = Object.values(docs)
    .filter(
      v =>
        Date.parse(v.date!) >= de &&
        ((v.type == 'treino' && v.fb == 'dor' && v.dor?.includes(id)) ||
          (v.type == 'dor' && v.id == id)),
    )
    .map(v => v.date);
  return new Set(dias).size >= 2;
};
/* Exercícios que não combinam com a limitação informada */
function podeEx(id: string) {
  const p = pf(),
    g = p.care.d.gest;
  return (
    !(
      (p.lim.includes('joelho') &&
        ['agachamento', 'goblet', 'afundo', 'extensora', 'legpress'].includes(id)) ||
      (p.lim.includes('coluna') && ['goblet', 'terra', 'remada'].includes(id)) ||
      (p.lim.includes('ombro') &&
        [
          'parede',
          'joelhos',
          'flexao',
          'prancha',
          'pranchaj',
          'supino',
          'desenvolvimento',
        ].includes(id)) ||
      ((p.care.d.has || p.care.d.cardio) && ['prancha', 'pranchaj'].includes(id)) ||
      (g &&
        [
          'ponte',
          'ponte1',
          'extensora',
          'flexora',
          'joelhos',
          'flexao',
          'prancha',
          'pranchaj',
          'inseto',
          'supino',
          'goblet',
          'afundo',
        ].includes(id))
    ) && !vetado(id)
  );
}
const viz = (id: string, d: number, ids: string[]) => {
  const q = FILA.find(f => f.includes(id));
  const p = pf();
  /* "mais difícil" não vale para quem evolui devagar, nem passa do nível da pessoa */
  if (!q || p.pend || (d > 0 && (lento(p) || evo()[id]?.dor || cansou(id)))) return '';
  /* com 70 anos ou mais, ou IMC 40 ou mais, não oferece nível difícil */
  const teto = +p.idade >= 70 || imc(p) >= 40 ? 2 : 3;
  for (let i = q.indexOf(id) + d; i >= 0 && i < q.length; i += d)
    if (
      PESO_NIVEL(q[i]) <= teto &&
      (d < 0 || NV[q[i]] <= L[p.nivel] + 2) &&
      podeEx(q[i]) &&
      temEq(q[i], onde() == 'academia') &&
      !doeu(q[i]) &&
      !ids.includes(q[i])
    )
      return q[i];
  return '';
};
function trocar(de: string, para: string) {
  if (!ready()) return;
  const t: Record<string, string> = { ...base().troca },
    b = Object.keys(t).find(k => t[k] == de) || de;
  if (b == para) delete t[b];
  else t[b] = para;
  save('perfil', { ...(prof || {}), troca: t });
  const el = $('exList').querySelector(`details[data-ex="${para}"]`);
  if (el) {
    el.open = true;
    el.querySelector('summary')!.focus();
  }
  toast('Trocado por ' + EX[para].n.toLowerCase() + '.');
}
const dose = (): Dose => {
  const p = pf(),
    l = L[p.nivel],
    h = p.care.d.has || p.care.d.cardio;
  return {
    sets: h ? Math.min(3, l + 2) : Math.min(p.care.d.gest ? 3 : 4, [2, 3, 4][l]),
    reps: [10, 12, 12][l],
    sec: h ? 20 : [20, 30, 45][l],
    rest: descansoEscolhido((h ? 90 : [60, 60, 75][l]) + (window.Foco?.descanso(p) || 0), p),
  };
};
/* @evolucao: função pura, testada em tests/.
   Lê os treinos registrados e devolve o degrau (0 a 4) de cada exercício */
function evoluir(treinos: Registro[], { lento = false, hoje, zera = {} }: OpcoesEvoluir) {
  const R: Record<string, Grau> = {},
    n = (d: string) =>
      Date.UTC(
        ...(d.split('-').map((x, i) => (i == 1 ? (x as unknown as number) - 1 : +x)) as [
          number,
          number,
          number,
        ]),
      ) / 864e5,
    precisa = lento ? 4 : 2;
  const parado = (e: Grau, ate: string) => {
    const g = n(ate) - n(e.ult);
    if (g >= 21) {
      e.st = 0;
      e.f = 0;
    } else if (g >= 10) {
      e.st = Math.max(0, e.st - 1);
      e.f = 0;
    }
  };
  for (const t of [...treinos].sort((a, b) =>
    a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : a.at! - b.at!,
  ))
    for (const id of t.ids || []) {
      if (zera[id] >= t.at!) continue;
      const e = (R[id] ??= { st: 0, f: 0, dor: false, ult: t.date! });
      parado(e, t.date!);
      e.ult = t.date!;
      if (t.fb == 'dor') {
        e.al = false;
        e.f = 0;
        e.dor = (t.dor || []).includes(id);
        if (e.dor) e.st = Math.max(0, e.st - 2);
        continue;
      }
      /* sem resposta: o alívio do "difícil" já foi usado neste treino */
      if (!t.fb) {
        if (!t.curto) e.al = false;
        continue;
      }
      /* difícil alivia já no próximo: desce um degrau ou, no primeiro, tira 1 série (al).
         Se a pessoa disse qual, só aquele; falta de fôlego muda o descanso, não a dificuldade */
      if (t.fb == 'dificil' && t.falta != 'folego' && (!t.dif || t.dif.includes(id))) {
        e.dor = false;
        e.f = 0;
        e.al = !e.st;
        e.st = Math.max(0, e.st - 1);
        continue;
      }
      /* treino curto não muda o degrau; dor e difícil, acima, continuam valendo */
      if (t.curto) continue;
      e.al = false;
      e.dor = false;
      /* fácil em dia de sono ruim ou de cansaço não sobe o degrau */
      if ((t.leve || t.cansado) && t.fb == 'facil') continue;
      if (t.fb == 'facil') {
        e.d = 0;
        if (++e.f >= precisa) {
          e.st = Math.min(4, e.st + 1);
          e.f = 0;
        }
      } else e.f = 0;
    }
  for (const id in R) parado(R[id], hoje);
  return R;
}
/* Momento do dia, em minutos: o treino vem primeiro, depois o sono */
const PAL = {
  manha: '#ffc21a',
  tarde: '#8ccff5',
  nascer: '#f7b6a6',
  por: '#9c2f62',
  treino: '#ff4a1c',
  noite: '#2c3166',
  sono: '#172544',
};
function momento(
  t: number,
  {
    treino = null,
    cafe = 420,
    almoco = 750,
    jantar = 1170,
    dorme = 1380,
  }: Partial<HorasDoDia> = {},
) {
  const dentro = (a: number, b: number) =>
    (((t - a) % 1440) + 1440) % 1440 < (((b - a) % 1440) + 1440) % 1440;
  t = ((t % 1440) + 1440) % 1440;
  if (treino != null && dentro(treino - 60, treino + 90)) return 'treino';
  /* nascer do sol: meia hora antes e depois do café */
  if (dentro(cafe - 30, cafe + 30)) return 'nascer';
  if (dentro(dorme - 60, cafe)) return 'sono';
  if (dentro(cafe, almoco)) return 'manha';
  /* pôr do sol: a última hora da tarde, antes da noite */
  if (dentro(almoco, jantar - 60)) return dentro(jantar - 120, jantar - 60) ? 'por' : 'tarde';
  return 'noite';
}
const oklab = (h: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const hexde = ([L, a, b]: CorLab) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return (
    '#' +
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
      .map(c =>
        Math.round(
          255 *
            Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)),
        )
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
/* Mistura as cores de 20 minutos antes e depois, para a troca ser aos poucos */
const corDe = (t: number, o: HorasDoDia) => {
  const c = Array.from({ length: 41 }, (_, k) => oklab(PAL[momento(t + k - 20, o)]));
  return hexde([0, 1, 2].map(i => c.reduce((s, x) => s + x[i], 0) / c.length));
};
const lum = (h: string) =>
    [0.2126, 0.7152, 0.0722].reduce((s, k, i) => {
      const c = parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
      return s + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0),
  contraste = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
/* Mesma cor, mais escura ou mais clara até dar para ler sobre o fundo */
const legivel = (h: string, f: string) => {
  const c = oklab(h),
    d = lum(f) > 0.4 ? -0.02 : 0.02;
  for (let i = 0; i < 45 && contraste(hexde(c), f) < 4.8; i++) c[0] += d;
  return hexde(c);
};
/* @fim */
let corFixa = 'hora',
  treinando = false;
corFixa = Guardado.ler('passo-prato-cor') || 'hora';
const emMin = (h: string) => {
  const [a, b] = (h || '').split(':').map(Number);
  return a * 60 + b || 0;
};
/* @evolucao: datas em texto, sem depender do aparelho */
const somaD = (i: string, n: number) => {
    const [a, m, d] = i.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
  },
  segD = (i: string) => somaD(i, -((new Date(i + 'T12:00Z').getUTCDay() + 6) % 7));
/* Treino de força que passou sem registro nesta semana e o dia livre que pode recebê-lo (nunca dois no mesmo dia) */
function remarcar(hoje: string, planoDe: (d: string) => DiaPlano, feito: (d: string) => unknown) {
  const seg = segD(hoje),
    dias = [0, 1, 2, 3, 4, 5, 6].map(i => somaD(seg, i)),
    faltas = dias.filter(d => d < hoje && planoDe(d).k == 'forca' && !feito(d)),
    de = faltas.at(-1);
  if (!de) return null;
  const livres = dias.filter(d => d >= hoje && planoDe(d).k == 'caminhada' && !feito(d)),
    f = (n: number) => (d: string) => {
      const x = somaD(d, n);
      return planoDe(x).k == 'forca' && (x >= hoje || feito(x));
    },
    antes = f(-1),
    depois = f(1),
    colado = (d: string) => antes(d) || depois(d),
    tres = (d: string) =>
      (antes(d) && depois(d)) || (antes(d) && f(-2)(d)) || (depois(d) && f(2)(d));
  /* prefere dia sem força ao lado; nunca forma três dias de força seguidos */
  return {
    de,
    para: livres.find(d => !colado(d)) || livres.find(d => !tres(d)) || null,
    v: planoDe(de).v,
  };
}
/* Próxima carga: só aumenta quando as repetições do plano saem completas */
function sugerirCarga(hist: Registro[], alvo: number, opcoes: OpcoesCarga = {}) {
  const { dor = false, lento = false, segurar = false, agora } = opcoes;
  const h = [...hist].sort((a, b) => a.at! - b.at!),
    u = h.at(-1);
  if (!u) return null;
  const meio = (x: number) => Math.round(x * 2) / 2,
    menos = Math.max(0.5, Math.min(meio(u.kg * 0.9), u.kg - 0.5)),
    leve = u.kg < 5,
    mais = leve ? u.kg + 0.5 : Math.max(u.kg + 0.5, meio(u.kg * 1.05)),
    /* sobraram 3 ou mais repetições: uma vez no alvo basta, salvo para quem evolui devagar */
    folga = !lento && u.rir >= 3,
    n = lento ? 2 : 1,
    cheias = h.slice(-(n + (leve ? 1 : 0))).filter(x => x.kg == u.kg && x.reps >= alvo).length;
  if (dor)
    return {
      kg: menos,
      acao: 'baixar',
      txt: `Como doeu, use ${String(menos).replace('.', ',')} kg ou pule.`,
    };
  if (u.reps < alvo - 3)
    return {
      kg: menos,
      acao: 'baixar',
      txt: `Pesado demais. Tente ${String(menos).replace('.', ',')} kg.`,
    };
  /* mais de 21 dias parado ou último treino "Difícil": repete a carga */
  const parado = !!agora && agora - u.at! > 21 * 864e5;
  if (parado || segurar)
    return {
      kg: u.kg,
      acao: 'manter',
      txt:
        `Não suba agora: ${parado ? 'faz tempo' : 'o último treino foi difícil'}. ` +
        `Use ${String(u.kg).replace('.', ',')} kg ou menos.`,
    };
  if (u.rir === 0 && u.reps >= alvo)
    return {
      kg: u.kg,
      acao: 'manter',
      txt:
        `Você foi até o limite. Mantenha ${String(u.kg).replace('.', ',')} kg até ` +
        `sobrar 1 ou 2 repetições.`,
    };
  if (cheias >= n + (leve ? 1 : 0) || (folga && cheias >= 1))
    return {
      kg: mais,
      acao: 'subir',
      txt: `Tente ${String(mais).replace('.', ',')} kg no próximo treino.`,
    };
  return {
    kg: u.kg,
    acao: 'manter',
    txt:
      `Mantenha ${String(u.kg).replace('.', ',')} kg até fazer ${alvo} ` +
      `repetições${n + (leve ? 1 : 0) > 1 ? ` em ${n + (leve ? 1 : 0)} treinos` : ''}.`,
  };
}
/* Conta para a semana leve: dor, ou difícil no treino todo (não num exercício só, nem fôlego) */
function semanaPuxada(t: Registro) {
  return t.fb == 'dor' || (t.fb == 'dificil' && !t.dif && t.falta != 'folego');
}
/* Plano de 12 semanas: a semana só avança com pelo menos metade dos treinos; cansaço ou dor deixam a semana leve */
function plano12({ ini, hoje, treinos, porSemana }: PedidoPlano12) {
  const atual = segD(hoje),
    na = (x: string) => {
      const ate = somaD(x, 6); // uma vez só: com um ano de treinos, repetir pesa no celular
      return treinos.filter(t => t.kind == 'forca' && t.date! >= x && t.date! <= ate);
    };
  let s = 1,
    rep = false;
  for (let w = segD(ini); w < atual; w = somaD(w, 7)) {
    const resta =
      w < ini
        ? Math.max(1, Math.round((porSemana * (7 - (Date.parse(ini) - Date.parse(w)) / 864e5)) / 7))
        : porSemana;
    if (na(w).length >= Math.ceil(resta / 2)) {
      s++;
      rep = false;
    } else rep = true;
  }
  const fim = s > 12;
  s = Math.min(s, 12);
  const ruins = na(somaD(atual, -7)).filter(semanaPuxada).length,
    cansado = ruins >= 2,
    desc = s % 4 == 0;
  return {
    semana: s,
    fim,
    fase: s <= 4 ? 'Adaptação' : s <= 8 ? 'Base' : 'Progressão',
    leve: cansado || desc,
    repetida: rep,
    motivo: cansado
      ? 'A semana passada foi puxada, então esta vem mais leve.'
      : desc
        ? 'Semana de recuperação, com menos séries.'
        : rep
          ? 'Como faltaram treinos, esta etapa se repete.'
          : s <= 4
            ? 'Aprenda os movimentos com poucas séries.'
            : s <= 8
              ? 'Volume normal para ganhar constância.'
              : 'Suba repetições e carga conforme o treino ficar fácil.',
  };
}
/* @fim */
const treinosFeitos = () => Object.values(docs).filter(v => v.type == 'treino');
const planOf = (dt: string, W = weekPlan()): DiaPlano => {
  const t = docs['dia-' + dt];
  if (t) return { k: t.k, v: t.v, min: t.min };
  const m = docs['remarca-' + dt];
  if (m) return { k: 'forca', v: m.v };
  if (Object.values(docs).some(v => v.type == 'remarca' && v.from == dt))
    return { k: 'descanso', movido: 1 };
  const recebido = window.Recebidos?.doDia(dt);
  if (recebido) return { k: 'forca', v: recebido.id };
  return W.o[new Date(dt + 'T12:00Z').getUTCDay()];
};
const plano = () => {
  const p = pf();
  return p.plano?.ini
    ? plano12({
        ini: p.plano.ini,
        hoje: today(),
        treinos: treinosFeitos(),
        porSemana: p.dias.length,
      })
    : null;
};
const cargas = (id: string) =>
  Object.values(docs)
    .filter(v => v.type == 'carga' && v.id == id)
    .sort((a, b) => a.at! - b.at!);
const comPeso = (id: string) => !!(EX[id].w || EX[id].cable || EX[id].prop == 'press');
const virgula = (x: string | number) => String(x).replace('.', ',');
function pintar() {
  pintarAcordar();
  const p = pfDia(today()),
    d = new Date(),
    x = planOf(today()),
    o: HorasDoDia = {
      treino: x.k != 'descanso' && !docs['treino-' + today()] ? emMin(p.hora) : null,
      cafe: emMin(p.hcafe || '07:00'),
      almoco: emMin(p.halm || '12:30'),
      jantar: emMin(p.hjan || '19:30'),
      dorme: emMin(p.hdorme || '23:00'),
    },
    t = d.getHours() * 60 + d.getMinutes(),
    m = treinando || corFixa == 'viva' ? 'treino' : corFixa == 'fria' ? 'sono' : momento(t, o),
    c = treinando || corFixa != 'hora' ? PAL[m] : corDe(t, o),
    e = document.documentElement,
    P = '#0d0f14',
    /* na hora do sono o branco puro vira um tom quente e suave (design/sono-suave.css) */
    claro = m == 'sono' ? '#dcd4c2' : '#ffffff',
    f = contraste(c, P) >= contraste(c, claro) ? P : claro,
    set = (k: string, v: string) => e.style.setProperty(k, v);
  set('--field', c);
  set('--fon', f);
  set('--acL', legivel(c, '#ffffff'));
  set('--acD', legivel(c, '#0c1118'));
  set('--corpo', f == P ? '#fff' : 'color-mix(in srgb,' + c + ',#000 35%)');
  e.dataset.momento = m;
  e.style.colorScheme = m == 'sono' ? 'dark' : '';
  document.querySelector('meta[name=theme-color]')!.content = c;
}
const lento = (p: Perfil) =>
  !!(
    p.doe.length ||
    p.rem.length ||
    p.lim.length ||
    p.lesao ||
    +p.idade >= 60 ||
    p.hist == 'nunca'
  );
const evo = () => {
  const p = pf();
  return evoluir(
    Object.values(docs).filter(v => v.type == 'treino' && v.ids),
    { lento: lento(p), hoje: today(), zera: p.zera },
  );
};
const poupar = (dt?: string) =>
    !!dt && (docs['treino-' + dt] ? !!docs['treino-' + dt].leve : !!window.Sono?.leve(docs, dt)),
  doseDe = (id: string, E: Record<string, Grau> = evo(), dt?: string) => {
    const d = doseManual(id, window.Recebidos?.item(id, dt || dateOf(sel))),
      st = pf().pend ? 0 : E[id]?.st || 0,
      c = pf().care,
      max = c.d.has || c.d.cardio || c.d.gest ? 3 : 5,
      pl = plano(),
      noPlano = pl && !pl.fim,
      /* depois das 4 semanas de adaptação o teto sobe 1 série por semana, sem saltar de 2 para 4 */
      teto = !noPlano ? 9 : pl.semana <= 4 ? 2 : pl.semana <= 6 ? pl.semana - 2 : 9,
      up = st >= 3 && d.sets < Math.min(max, teto),
      k = st >= 3 ? (up ? st - 3 : 2) : st;
    const cheio = Math.min(teto, max, d.sets + (up ? 1 : 0) + atrasado(id) + extraRitmo());
    /* semana leve ou volta depois de parar: vale o maior corte, sem somar os dois */
    const dia = dataDe(dt);
    /* faltou fôlego: o descanso cresce, então quem faz mais de 3 séries faz uma a menos */
    const longo = cheio > 3 && window.Resposta?.folego(dia!);
    const dificil = E[id]?.al || window.Resposta?.forca(dia!) || longo ? 1 : 0;
    const humor = dt ? humorDe(dt) : 'normal';
    const corte = Math.max(
      humor == 'cansado' ? 1 : 0,
      noPlano && pl.leve ? 1 : 0,
      window.Pausa?.corte(cheio, dt!) || 0,
      window.Especiais?.leveNaVolta(dataDe(dt)!) ? 1 : 0,
      dificil,
    );
    /* ajuste próprio do exercício, pelo que foi anotado (ajuste.js) */
    const aj = window.Ajuste?.de(id) || { rest: 0, reps: 0, sec: 0 };
    const pausa = window.Resposta?.folego(dia!) ? 30 : 0;
    /* disposto: 1 série a mais, dentro dos mesmos tetos e só sem nenhum outro corte */
    const mais = humor == 'disposto' && !corte && !poupar(dt) && podeSubir() ? 1 : 0;
    const sets = Math.max(1, Math.min(teto, max, cheio + mais) - corte - (poupar(dt) ? 1 : 0));
    /* o que de fato tirou série, para o recado e as perguntas (memoria/motivos.ts) */
    const cortes: string[] = [];
    if (sets < cheio && corte > 1) cortes.push('pausa', ...(poupar(dt) ? ['sono'] : []));
    else if (sets < cheio) {
      if (humor == 'cansado') cortes.push('cansado');
      if (noPlano && pl.leve) cortes.push('plano');
      if (window.Especiais?.leveNaVolta(dia!)) cortes.push('viagem');
      if (window.Pausa?.corte(cheio, dt!)) cortes.push('pausa');
      if (E[id]?.al) cortes.push('dificil');
      if (window.Resposta?.forca(dia!)) cortes.push('forca');
      if (longo) cortes.push('folego');
      if (poupar(dt)) cortes.push('sono');
    }
    return {
      ...d,
      sets,
      cortes,
      /* pressão e coração: a diretriz de hipertensão para em 15 repetições */
      reps: Math.min(c.d.has || c.d.cardio ? 15 : 99, d.reps + 2 * k + aj.reps),
      sec: d.sec + 5 * k + aj.sec,
      rest: d.rest + Math.max(pausa, aj.rest),
      st,
    };
  };
const extraRitmo = () => window.Foco?.series(pf()) || 0;
/* Músculo atrasado nas medidas (prof.prioridade, letras de HL) ganha 1 série */
const atrasado = (id: string) =>
  [...(HL[id] || '')].some(g => pf().prioridade?.includes(g)) && !pf().care.d.gest ? 1 : 0;
const dtx = (id: string, d: Dose) => `${d.sets} × ${EX[id].time ? d.sec + ' s' : d.reps}`;
const mins = (v: string, d = sel, dt?: string) => {
  const E = evo(),
    series = session(v, d).flatMap(id => {
      const q = doseDe(id, E, dt);
      return Array(q.sets).fill({ lado: !!EX[id].side, descanso: q.rest });
    });
  return Math.round((Duracao.previsto(series) * Duracao.fator(docs)) / 300) * 5;
};
const dateOf = (wd: number) => {
  const n = new Date(),
    d = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  d.setDate(d.getDate() + ((wd || 7) - (n.getDay() || 7)));
  return iso(d);
};
const IC: Record<string, string> = {
  forca: '<path d="M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11"/>',
  caminhada:
    '<circle cx="13" cy="4" r="2"/><path d="M12 8.500l-1 6 3.500 3 .5 ' +
    '4M11 14.500l-3 7M12 9l-4 2.500-1 3M12.500 9.500l2 2.500 3 1"/>',
  descanso: '<path d="M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10z"/>',
  ok: '<path d="M5 5.500C9 9 15 15 19.500 19M18.500 4.500C14 9 9 14 5 19.500"/>',
};
