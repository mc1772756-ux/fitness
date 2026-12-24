/* Posições e exercícios: cada osso recebe uma rotação e um ponto de partida. */
const V = {
  soma: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  vezes: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  ponto: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]],
  tam: (a) => Math.hypot(a[0], a[1], a[2]),
  uni: (a) => V.vezes(a, 1 / (V.tam(a) || 1)),
  mix: (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
};
/* matriz 3x3 guardada como três colunas */
const M = {
  um: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  em: (m, v) => [0, 1, 2].map((i) => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]),
  vezes: (a, b) => b.map((c) => M.em(a, c)),
  virar: (m) => [0, 1, 2].map((i) => [m[0][i], m[1][i], m[2][i]]),
  /* gira em torno do eixo x (positivo: a cabeça vai para a frente) */
  x: (g) => {
    const c = Math.cos(g), s = Math.sin(g);
    return [[1, 0, 0], [0, c, s], [0, -s, c]];
  },
  base: (d, lado) => {
    const x = V.uni(d);
    const y = V.uni(V.sub(lado, V.vezes(x, V.ponto(lado, x))));
    return [x, y, V.cruz(x, y)];
  },
  /* rotação que leva (direção, lado) do repouso ao destino */
  mirar: (d0, l0, d1, l1) => M.vezes(M.base(d1, l1), M.virar(M.base(d0, l0))),
};
const FRENTE = [0, 0, 1];

class Corpo {
  constructor(ossos) {
    this.ossos = ossos;
    this.por = Object.fromEntries(ossos.map((o) => [o.n, o]));
  }

  comeco() {
    this.r = {};
    this.h = {};
  }

  dir(nome) {
    const o = this.por[nome];
    return V.sub(o.b, o.a);
  }

  /* onde o osso começa agora, levado pelo pai */
  cabeca(nome) {
    const o = this.por[nome];
    if (this.h[nome]) return this.h[nome];
    if (!o.pai) return o.a;
    const p = this.por[o.pai];
    this.resolver(o.pai);
    return V.soma(M.em(this.r[o.pai], V.sub(o.a, p.a)), this.h[o.pai]);
  }

  resolver(nome) {
    const o = this.por[nome];
    if (!this.h[nome]) this.h[nome] = this.cabeca(nome);
    if (!this.r[nome]) {
      if (o.pai) this.resolver(o.pai);
      this.r[nome] = o.pai ? this.r[o.pai] : M.um;
    }
  }

  por_osso(nome, rotacao) {
    this.r[nome] = rotacao;
    this.h[nome] = this.cabeca(nome);
  }

  mirar(nome, para, lado, lado0 = FRENTE) {
    this.por_osso(nome, M.mirar(this.dir(nome), lado0, para, lado));
  }

  /* dois ossos até o alvo; `dobra` = para onde o joelho ou cotovelo aponta */
  alcancar(cima, baixo, fim, alvo, dobra, sinal) {
    const a = this.cabeca(cima);
    const l1 = V.tam(V.sub(this.por[baixo].a, this.por[cima].a));
    const l2 = V.tam(V.sub(this.por[fim].a, this.por[baixo].a));
    const d = V.sub(alvo, a);
    const dist = Math.min(V.tam(d), (l1 + l2) * .999);
    const u = V.uni(d);
    const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(l1 * l1 - x * x, 0));
    const fora = V.uni(V.sub(dobra, V.vezes(u, V.ponto(dobra, u))));
    const meio = V.soma(a, V.soma(V.vezes(u, x), V.vezes(fora, h)));
    const ponta = V.soma(a, V.vezes(u, dist));
    const lado = V.vezes(dobra, sinal);
    const seg = (n, f) => V.sub(this.por[f].a, this.por[n].a);
    this.por_osso(cima, M.mirar(seg(cima, baixo), FRENTE, V.sub(meio, a), lado));
    this.por_osso(baixo, M.mirar(seg(baixo, fim), FRENTE, V.sub(ponta, meio), lado));
  }

  /* 16 números por osso, para a placa de vídeo */
  matrizes(saida) {
    this.ossos.forEach((o, i) => {
      this.resolver(o.n);
      const r = this.r[o.n];
      const t = V.sub(this.h[o.n], M.em(r, o.a));
      saida.set([...r[0], 0, ...r[1], 0, ...r[2], 0, ...t, 1], i * 16);
    });
    return saida;
  }
}

const lados = [['l', 1], ['r', -1]];

function parado(c) {
  for (const [s, k] of lados) {
    c.mirar(`upperarm_${s}`, [.3 * k, -1, -.02], FRENTE);
    c.mirar(`lowerarm_${s}`, [.16 * k, -1, .16], FRENTE);
  }
}

function agachamento(c, q) {
  const bacia = c.por.pelvis;
  c.h.pelvis = V.soma(bacia.a, [0, -3.5 * q, -1.9 * q]);
  c.r.pelvis = M.x(.42 * q);
  c.por_osso('spine_01', M.x(.55 * q));
  c.por_osso('spine_03', M.x(.62 * q));
  c.por_osso('neck_01', M.x(.3 * q));
  c.por_osso('head', M.x(.1 * q));
  for (const [s, k] of lados) {
    const pe = c.por[`foot_${s}`].a;
    c.alcancar(`thigh_${s}`, `calf_${s}`, `foot_${s}`, pe, [.28 * k, 0, 1], 1);
    c.por_osso(`foot_${s}`, M.um);
    const braco = V.mix([.3 * k, -1, -.02], [.04 * k, -.06, 1], q);
    const ante = V.mix([.16 * k, -1, .16], [0, .02, 1], q);
    const lado = V.mix(FRENTE, [0, 1, 0], q);
    c.mirar(`upperarm_${s}`, braco, lado);
    c.mirar(`lowerarm_${s}`, ante, lado);
  }
}

/* altura do ombro com os braços esticados e perto do chão */
const ALTO = .33, BAIXO = .1;

function flexao(c, q) {
  const incl = ALTO + (BAIXO - ALTO) * q;
  /* corpo de bruços: o "para cima" do corpo aponta para a cabeça (z) */
  const giro = (g) => M.x(Math.PI / 2 - g);
  const corpo = giro(incl);
  const ponta = c.por.ball_l.a;
  const peDir = V.uni([0, -.92, .4]);
  const comp = V.tam(c.dir('foot_l'));
  const tornozelo = V.sub([0, .15, -6], V.vezes(peDir, comp));
  const meio = [0, c.por.foot_l.a[1], c.por.foot_l.a[2]];
  c.h.pelvis = V.soma(tornozelo, M.em(corpo, V.sub(c.por.pelvis.a, meio)));
  c.r.pelvis = corpo;
  c.por_osso('neck_01', giro(incl + .25));
  c.por_osso('head', giro(incl + .4));
  for (const [s, k] of lados) {
    c.mirar(`foot_${s}`, peDir, [0, .4, .92], [0, .9, .43]);
    c.mirar(`ball_${s}`, [0, -.05, 1], [0, 1, 0], [0, 1, 0]);
  }
  /* as mãos ficam paradas, embaixo do ombro da posição de cima */
  const alto = giro(ALTO);
  const ombro = V.soma(V.soma(tornozelo, M.em(alto, V.sub(c.por.pelvis.a, meio))),
    M.em(alto, V.sub(c.por.upperarm_l.a, c.por.pelvis.a)));
  for (const [s, k] of lados) {
    const punho = [k * (Math.abs(ombro[0]) + .75), .5, ombro[2] + .1];
    const dobra = [.75 * k, .1, -.66];
    c.alcancar(`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`, punho, dobra, -1);
    const dedos = c.dir(`hand_${s}`);
    const palma = V.sub(c.por[`index_01_${s}`].a, c.por[`pinky_01_${s}`].a);
    c.mirar(`hand_${s}`, [0, -.04, 1], [-k, 0, 0], palma);
  }
}

const EXERCICIOS = {
  parado: { nome: 'Parado', pose: parado, musculos: '', centro: [0, 8.6, 0], alt: 19.2 },
  agachamento: { nome: 'Agachamento', pose: agachamento, musculos: 'tg',
    centro: [0, 7.8, 1], alt: 18.6, largura: 14 },
  flexao: { nome: 'Flexão', pose: flexao, musculos: 'pbs', centro: [0, 3, 0], alt: 11,
    largura: 19 },
};
