// Contas das poses, nível e músculos de cada exercício.
const P = (p: Ponto2D, a: number, l: number) => [
  p[0] + l * Math.cos((a * Math.PI) / 180),
  p[1] + l * Math.sin((a * Math.PI) / 180),
];
function ik(p: Ponto2D, q: number[], l: number, sg: number) {
  let dx = q[0] - p[0],
    dy = q[1] - p[1],
    d = Math.hypot(dx, dy) || 1,
    c = Math.min(d, l * 2 - 0.01),
    ux = dx / d,
    uy = dy / d,
    h = Math.sqrt(l * l - (c * c) / 4);
  return [
    [p[0] + (ux * c) / 2 + sg * uy * h, p[1] + (uy * c) / 2 - sg * ux * h],
    [p[0] + ux * c, p[1] + uy * c],
  ];
}
function mix(A: Pose, B: Pose, t: number): Pose {
  const o: Record<string, unknown> = {};
  for (const k in A) {
    const a = (A as unknown as PoseSolta)[k],
      b = (B as unknown as PoseSolta)[k] ?? a;
    o[k] = Array.isArray(a)
      ? a.map((v, i) => (typeof v == 'number' ? lerp(v, (b as number[])[i], t) : v))
      : lerp(a, b as number, t);
  }
  return o as unknown as Pose;
}
/* 1 fácil, 2 médio, 3 difícil. As trocas seguem cada fila, do mais fácil para o mais difícil */
const NV: Record<string, number> = {
    cadeira: 1,
    parede: 1,
    ponte: 1,
    panturrilha: 1,
    pranchaj: 1,
    marcha: 1,
    caminhada: 1,
    alongar: 1,
    legpress: 1,
    extensora: 1,
    flexora: 1,
    remadabaixa: 1,
    puxada: 1,
    agachamento: 2,
    joelhos: 2,
    remada: 2,
    desenvolvimento: 2,
    prancha: 2,
    inseto: 2,
    terra: 2,
    supino: 2,
    perdigueiro: 2,
    goblet: 3,
    flexao: 3,
    afundo: 3,
    ponte1: 3,
  },
  NN = ['', 'Fácil', 'Médio', 'Difícil'],
  FILA = [
    ['cadeira', 'agachamento', 'goblet', 'afundo'],
    ['parede', 'joelhos', 'flexao'],
    ['ponte', 'ponte1'],
    ['pranchaj', 'prancha'],
  ];
/* músculos em destaque: t coxa, g glúteo, k panturrilha, p peito, c costas, a abdômen, s ombro, b braço */
const HL: Record<string, string> = {
  agachamento: 'tg',
  cadeira: 'tg',
  goblet: 'tga',
  afundo: 'tg',
  legpress: 'tg',
  extensora: 't',
  flexora: 't',
  parede: 'pbs',
  joelhos: 'pbs',
  flexao: 'pbs',
  supino: 'pbs',
  remada: 'cb',
  remadabaixa: 'cb',
  puxada: 'cb',
  ponte: 'gt',
  ponte1: 'gt',
  terra: 'gct',
  desenvolvimento: 'sb',
  prancha: 'a',
  pranchaj: 'a',
  inseto: 'a',
  panturrilha: 'k',
  perdigueiro: 'cg',
  marcha: 't',
  caminhada: 'tk',
};
/* caminhada, marcha e exercícios `liso`: curva contínua pelas poses, sem tranco em cada uma */
function passada(k: Pose[], i: number, t: number) {
  const n = k.length,
    q = (j: number) => k[(i + j + n) % n],
    o = mix(q(0), q(1), t) as unknown as PoseSolta;
  const curva = (v: (j: number) => number) => {
    const m1 = (v(1) - v(-1)) / 2,
      m2 = (v(2) - v(0)) / 2,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * v(0) +
      (t3 - 2 * t2 + t) * m1 +
      (3 * t2 - 2 * t3) * v(1) +
      (t3 - t2) * m2
    );
  };
  for (const c in o) {
    const em = (j: number) => q(j)[c as 't'] ?? q(0)[c as 't'] ?? (o[c] as number);
    if (typeof o[c] == 'number') o[c] = curva(em);
    else if (Array.isArray(o[c]))
      o[c] = o[c].map((x, k) =>
        typeof x == 'number' ? curva(j => (em(j) as unknown as number[])[k]) : x,
      );
  }
  return o;
}
let corpo = 'f';
/* ---------- Boneco 3D: as poses dão x e y; a largura do corpo dá z (z>0 é o lado de perto). Gira
   em torno do eixo vertical ---------- */
/* vistas do toque; deitado não se vê bem de frente */
const GIRO = 30,
  VISTAS = [90, 180, 270],
  DEITADO = [60, 120, 180];
/* quanto cotovelo, mão, joelho e pé se afastam para o lado, em cada pose */
const ABRE: Record<string, number[][]> = {
  desenvolvimento: [
    [16, 15],
    [9, 3],
  ],
  puxada: [
    [6, 13],
    [18, 12],
  ],
  supino: [
    [9, 7],
    [20, 12],
  ],
  flexao: [
    [5, 4],
    [14, 4],
  ],
  joelhos: [
    [5, 4],
    [14, 4],
  ],
  parede: [
    [5, 4],
    [13, 4],
  ],
  agachamento: [
    [2, 2, 1, 1],
    [4, 3, 6, 3],
  ],
  goblet: [
    [9, -5, 1, 1],
    [10, -5, 7, 3],
  ],
  remada: [
    [3, 2],
    [9, 3],
  ],
  remadabaixa: [
    [3, 0],
    [6, 0],
  ],
  alongar: [
    [3, 3],
    [7, 2],
  ],
  cadeira: [
    [2, 2],
    [2, 2],
  ],
};
