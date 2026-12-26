/* Boneco 3D: contas com vetores e o esqueleto. */
const B3D = (window.B3D = {} as ModB3D);

B3D.V = {
  soma: (a: number[], b: number[]) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  vezes: (a: number[], k: number) => [a[0] * k, a[1] * k, a[2] * k],
  ponto: (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cruz: (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  tam: (a: number[]) => Math.hypot(a[0], a[1], a[2]),
  uni: (a: number[]) => B3D.V.vezes(a, 1 / (B3D.V.tam(a) || 1)),
};

/* matriz 3x3 guardada como três colunas */
B3D.M = (() => {
  const V = B3D.V;
  const um = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const em = (m: number[][], v: number[]) =>
    [0, 1, 2].map(i => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]);
  const vezes = (a: number[][], b: number[][]) => b.map(c => em(a, c));
  const virar = (m: number[][]) => [0, 1, 2].map(i => [m[0][i], m[1][i], m[2][i]]);
  /* gira em torno do eixo x (positivo: a cabeça vai para a frente) */
  const x = (g: number) => {
    const c = Math.cos(g),
      s = Math.sin(g);
    return [
      [1, 0, 0],
      [0, c, s],
      [0, -s, c],
    ];
  };
  const base = (d: number[], lado: number[]) => {
    const i = V.uni(d);
    const j = V.uni(V.sub(lado, V.vezes(i, V.ponto(lado, i))));
    return [i, j, V.cruz(i, j)];
  };
  /* rotação que leva (direção, lado) do repouso ao destino */
  const mirar = (d0: number[], l0: number[], d1: number[], l1: number[]) =>
    vezes(base(d1, l1), virar(base(d0, l0)));
  /* gira `ang` em torno de um eixo qualquer (de tamanho 1) */
  const eixo = (a: number[], ang: number) => {
    const c = Math.cos(ang),
      s = Math.sin(ang);
    return um.map(v =>
      V.soma(V.soma(V.vezes(v, c), V.vezes(V.cruz(a, v), s)), V.vezes(a, V.ponto(a, v) * (1 - c))),
    );
  };
  return { um, em, vezes, x, mirar, eixo };
})();

B3D.Esqueleto = class {
  declare ossos: Osso3D[];
  declare por: Record<string, Osso3D>;
  declare filhos: Record<string, string[]>;
  declare r: Record<string, Matriz3>;
  declare h: Record<string, number[]>;
  declare fixo: Record<string, boolean>;
  declare mudou: number[];
  constructor(ossos: Osso3D[]) {
    this.ossos = ossos;
    this.por = Object.fromEntries(ossos.map(o => [o.n, o]));
    this.filhos = {};
    for (const o of ossos) (this.filhos[o.pai] ||= []).push(o.n);
    this.comeco();
  }

  comeco() {
    this.r = {};
    this.h = {};
    this.fixo = {};
    this.mudou = [0, 0, 0];
  }

  dir(nome: string, fim?: string) {
    const o = this.por[nome];
    return B3D.V.sub(fim ? this.por[fim].a : o.b, o.a);
  }

  /* onde o osso começa agora, levado pelo pai */
  inicio(nome: string) {
    const { V, M } = B3D;
    if (this.h[nome]) return this.h[nome];
    const o = this.por[nome];
    if (!o.pai) return o.a;
    this.resolver(o.pai);
    const p = this.por[o.pai];
    return V.soma(M.em(this.r[o.pai], V.sub(o.a, p.a)), this.h[o.pai]);
  }

  resolver(nome: string) {
    const o = this.por[nome];
    if (!this.h[nome]) this.h[nome] = this.inicio(nome);
    if (!this.r[nome]) {
      if (o.pai) this.resolver(o.pai);
      this.r[nome] = o.pai ? this.r[o.pai] : B3D.M.um;
    }
  }

  /* quem vem depois deste osso precisa ser calculado de novo */
  esquecer(nome: string) {
    for (const f of this.filhos[nome] || []) {
      delete this.h[f];
      if (!this.fixo[f]) delete this.r[f];
      this.esquecer(f);
    }
  }

  girar(nome: string, rotacao: Matriz3) {
    this.r[nome] = rotacao;
    this.fixo[nome] = true;
    delete this.h[nome];
    this.h[nome] = this.inicio(nome);
    this.esquecer(nome);
  }

  /* gira o corpo inteiro para a frente ou para trás; os ossos de `menos` mantêm a direção */
  tombar(ang: number, menos: RegExp) {
    const g = B3D.M.x(ang);
    for (const n of Object.keys(this.r))
      if (!this.fixo[n]) delete this.r[n];
      else if (!menos.test(n)) this.r[n] = B3D.M.vezes(g, this.r[n]);
    this.h = {};
  }

  /* dois ossos até o alvo; `dobra` = para onde o joelho ou cotovelo aponta */
  alcancar(
    cima: string,
    baixo: string,
    fim: string,
    alvo: number[],
    dobra: number[],
    sinal: number,
  ) {
    const { V, M } = B3D;
    const a = this.inicio(cima);
    const l1 = V.tam(this.dir(cima, baixo));
    const l2 = V.tam(this.dir(baixo, fim));
    const d = V.sub(alvo, a);
    const dist = Math.min(V.tam(d), (l1 + l2) * 0.999);
    const u = V.uni(d);
    const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(l1 * l1 - x * x, 0));
    const fora = V.uni(V.sub(dobra, V.vezes(u, V.ponto(dobra, u))));
    const meio = V.soma(a, V.soma(V.vezes(u, x), V.vezes(fora, h)));
    const ponta = V.soma(a, V.vezes(u, dist));
    const lado = V.vezes(fora, sinal);
    const F = [0, 0, 1];
    this.girar(cima, M.mirar(this.dir(cima, baixo), F, V.sub(meio, a), lado));
    this.girar(baixo, M.mirar(this.dir(baixo, fim), F, V.sub(ponta, meio), lado));
  }

  /* posição atual de um osso (com o deslocamento do corpo todo) */
  onde(nome: string) {
    this.resolver(nome);
    return B3D.V.soma(this.h[nome], this.mudou);
  }

  /* 16 números por osso, para a placa de vídeo */
  matrizes(saida: Float32Array) {
    const { V, M } = B3D;
    this.ossos.forEach((o, i) => {
      this.resolver(o.n);
      const r = this.r[o.n];
      const t = V.soma(V.sub(this.h[o.n], M.em(r, o.a)), this.mudou);
      saida.set([...r[0], 0, ...r[1], 0, ...r[2], 0, ...t, 1], i * 16);
    });
    return saida;
  }
};
