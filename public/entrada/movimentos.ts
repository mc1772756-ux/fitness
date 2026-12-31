// Entrada: postura e movimentos dos bonecos. Parte do repouso do esqueleto e gira cada osso pelo
// menor arco, como uma articulação de verdade. Carregado só com o 3D (depois de boneco3d/).
(() => {
  const { V, M } = B3D;
  type C = Esqueleto3D;
  type Vetor = number[];
  type Curva = [number, number][];
  interface Jeito {
    abre?: number;
    cotovelo?: number;
    pes?: number;
    peso?: number;
    agacha?: number;
    anda?: number;
    abrir?: number;
    terra?: number;
    trote?: number;
  }
  interface Medida {
    y0: number;
    z0: number;
    z: number[];
    L: number;
    dx: number;
  }
  const arco = (de: Vetor, para: Vetor) => {
    const a = V.uni(de),
      b = V.uni(para),
      e = V.cruz(a, b),
      s = V.tam(e);
    return s < 1e-6 ? M.um : M.eixo(V.uni(e), Math.atan2(s, V.ponto(a, b)));
  };
  const gira = (c: C, osso: string, eixo: Vetor, ang: number) => {
    c.resolver(osso);
    c.girar(osso, M.vezes(M.eixo(eixo, ang), c.r[osso]));
  };
  /* aponta o osso (dele até o filho) para um rumo, sem torcer */
  const aponta = (c: C, osso: string, filho: string | undefined, rumo: Vetor) => {
    c.resolver(osso);
    const r = c.r[osso];
    c.girar(osso, M.vezes(arco(M.em(r, c.dir(osso, filho)), rumo), r));
  };
  const palma = (c: C, s: string) => {
    const ini = (n: string) => c.por[`${n}_${s}`].a;
    const ao = V.uni(V.sub(ini('middle_01'), ini('hand')));
    const atraves = V.sub(ini('index_01'), ini('pinky_01'));
    let n = V.uni(V.cruz(ao, atraves));
    if (V.ponto(n, V.sub(ini('thumb_02'), ini('hand'))) < 0) n = V.vezes(n, -1);
    return { ao, atraves: V.uni(atraves), n };
  };
  const dedos = (c: C, s: string, angulos: number[]) => {
    const { ao, n } = palma(c, s);
    c.resolver(`hand_${s}`);
    const mao = c.r[`hand_${s}`];
    const a = M.em(mao, ao),
      dentro = M.em(mao, n);
    for (const d of ['index', 'middle', 'ring', 'pinky'])
      angulos.forEach((g, i) =>
        aponta(
          c,
          `${d}_0${i + 1}_${s}`,
          undefined,
          V.soma(V.vezes(a, Math.cos(g)), V.vezes(dentro, Math.sin(g))),
        ),
      );
  };
  const onda = (t: number, periodo: number, fase = 0) =>
    Math.sin((t / periodo) * 2 * Math.PI + fase);
  const suave = (x: number) => x * x * x * (x * (6 * x - 15) + 10);

  /* cada perfil: afastamento dos braços, cotovelo (rad) e dos pés */
  const JEITO: Record<IdPerfil, Jeito> = {
    iniciante: { agacha: 1 },
    saude: { anda: 1 },
    musculo: { abre: 0.37, cotovelo: 0.2, pes: 0.1, peso: 1 },
    peso: { abrir: 1 },
    forca: { abre: 0.34, cotovelo: 0.24, pes: 0, terra: 1 },
    corredor: { abre: 0.2, cotovelo: 1.25, pes: 0, trote: 1 },
  };

  const rad = (g: number) => (g * Math.PI) / 180;
  const limita = (x: number) => Math.min(1, Math.max(0, x));
  /* curva fechada e lisa por pontos [fase, valor] (ângulos de um passo de corrida) */
  const ciclo = (pts: Curva, f: number) => {
    f = ((f % 1) + 1) % 1;
    const n = pts.length;
    let i = n - 1;
    while (i > 0 && pts[i][0] > f) i--;
    const em = (k: number): [number, number] => {
      const j = ((k % n) + n) % n;
      return [pts[j][0] + Math.floor(k / n), pts[j][1]];
    };
    const [a, b, d, e] = [em(i - 1), em(i), em(i + 1), em(i + 2)];
    const h = d[0] - b[0],
      u = (f - b[0]) / h;
    const m1 = ((d[1] - a[1]) / (d[0] - a[0])) * h,
      m2 = ((e[1] - b[1]) / (e[0] - b[0])) * h;
    const u2 = u * u,
      u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * b[1] +
      (u3 - 2 * u2 + u) * m1 +
      (3 * u2 - 2 * u3) * d[1] +
      (u3 - u2) * m2
    );
  };
  const liso = (pts: Curva, f: number) =>
    (ciclo(pts, f - 0.05) +
      2 * ciclo(pts, f - 0.025) +
      3 * ciclo(pts, f) +
      2 * ciclo(pts, f + 0.025) +
      ciclo(pts, f + 0.05)) /
    9;
  /* altura do corpo num ciclo inteiro, medida uma vez por corpo e amaciada: o quadril não dá soco */
  const alturas = new WeakMap<CorpoCarregado, Record<string, number[]>>();
  const altura = (p: CorpoCarregado, chave: string, f: number, pose: (x: number) => number) => {
    let m = alturas.get(p);
    if (!m) alturas.set(p, (m = {}));
    if (!m[chave]) {
      const N = 72,
        cru = Array.from({ length: N }, (_, i) => pose(i / N));
      const media = (v: number[]) =>
        v.map(
          (_, i) =>
            [-4, -3, -2, -1, 0, 1, 2, 3, 4].reduce(
              (t, k) => t + v[(i + k + N) % N] * (5 - Math.abs(k)),
              0,
            ) / 25,
        );
      m[chave] = media(media(cru));
    }
    const v = m[chave],
      N = v.length,
      x = (((f % 1) + 1) % 1) * N,
      i = Math.floor(x),
      u = x - i;
    const em = (k: number) => v[(i + k + N) % N];
    return (
      em(0) +
      0.5 *
        u *
        (em(1) -
          em(-1) +
          u *
            (2 * em(-1) -
              5 * em(0) +
              4 * em(1) -
              em(2) +
              u * (3 * (em(0) - em(1)) + em(2) - em(-1))))
    );
  };
  const QUADRIL: Curva = [
    [0, 28],
    [0.15, 12],
    [0.3, -8],
    [0.42, -14],
    [0.57, 14],
    [0.72, 40],
    [0.87, 40],
  ];
  const JOELHO: Curva = [
    [0, 18],
    [0.15, 40],
    [0.3, 24],
    [0.42, 46],
    [0.57, 100],
    [0.72, 88],
    [0.87, 34],
  ];
  const PE: Curva = [
    [0, -6],
    [0.15, 0],
    [0.3, 22],
    [0.42, 42],
    [0.57, 34],
    [0.72, 8],
    [0.87, -6],
  ];
  const PASSADA = 760;

  const solas = (c: C, p: CorpoCarregado) =>
    Math.min(
      ...B3D.contato.pele(c, p.contato, [...p.contato.g.pe_l, ...p.contato.g.pe_r]).map(q => q[1]),
    );
  /* vira a palma para onde se quer. A torção é repartida (ombro, cotovelo, punho) para a pele
     não enrolar numa junta só; `partes` diz quanto cada osso gira */
  const virarPalma = (c: C, s: string, eixo: Vetor, quer: Vetor, partes: number[]) => {
    const ossos = [`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`];
    const antes = ossos.map(o => (c.resolver(o), c.r[o]));
    const plano = (v: Vetor) => V.uni(V.sub(v, V.vezes(eixo, V.ponto(v, eixo))));
    const a = plano(M.em(antes[2], palma(c, s).n)),
      b = plano(quer);
    const ang = Math.atan2(V.ponto(V.cruz(a, b), eixo), V.ponto(a, b));
    ossos.forEach(
      (o, i) => partes[i] && c.girar(o, M.vezes(M.eixo(eixo, ang * partes[i]), antes[i])),
    );
  };
  const pegadas = (c: C) =>
    ['r', 'l'].map(s => {
      const { atraves, n } = palma(c, s);
      c.resolver(`hand_${s}`);
      const r = c.r[`hand_${s}`];
      return {
        centro: V.soma(c.onde(`middle_01_${s}`), V.vezes(M.em(r, n), 0.27)),
        eixo: M.em(r, atraves),
        presa: false,
      };
    });

  /* corrida no lugar: perna de apoio para trás, a outra recolhe o calcanhar e avança o joelho,
     braço contrário à perna, dois saltinhos por ciclo */
  function passadas(c: C, f: number) {
    c.comeco();
    const gr = 2 * Math.PI * f;
    c.girar(
      'pelvis',
      M.vezes(
        M.eixo([0, 0, 1], 0.035 * Math.sin(gr)),
        M.vezes(M.eixo([0, 1, 0], 0.09 * Math.cos(gr)), M.x(rad(5))),
      ),
    );
    ['l', 'r'].forEach((s, i) => {
      const lado = s == 'l' ? 1 : -1,
        fase = f + i * 0.5;
      const q = rad(liso(QUADRIL, fase)),
        j = rad(liso(JOELHO, fase));
      aponta(c, `thigh_${s}`, `calf_${s}`, [lado * 0.03, -Math.cos(q), Math.sin(q)]);
      aponta(c, `calf_${s}`, `foot_${s}`, [0, -Math.cos(q - j), Math.sin(q - j)]);
      c.girar(`foot_${s}`, M.x(rad(liso(PE, fase))));
    });
  }
  function correr(c: C, tempo: number, p: CorpoCarregado) {
    const f = tempo / PASSADA,
      gr = 2 * Math.PI * f;
    const alto = altura(p, 'corre', f, x => {
      passadas(c, x);
      const meio = x % 0.5;
      return -solas(c, p) + (meio > 0.3 ? 0.3 * Math.sin((Math.PI * (meio - 0.3)) / 0.2) ** 2 : 0);
    });
    passadas(c, f);
    gira(c, 'spine_01', [1, 0, 0], rad(3) + rad(1.2) * Math.cos(2 * gr - 0.6));
    gira(c, 'spine_02', [0, 1, 0], -0.09 * Math.cos(gr - 0.2));
    gira(c, 'spine_03', [0, 1, 0], -0.09 * Math.cos(gr - 0.35));
    gira(c, 'neck_01', [1, 0, 0], rad(-6) - rad(1) * Math.cos(2 * gr - 1));
    gira(c, 'neck_01', [0, 1, 0], 0.09 * Math.cos(gr - 0.2));
    ['l', 'r'].forEach((s, i) => {
      const lado = s == 'l' ? 1 : -1;
      /* o braço vai à frente com a perna do outro lado; o antebraço chega um pouco depois */
      const fase = 2 * Math.PI * (f + (1 - i) * 0.5);
      const ombro = rad(2 + 34 * Math.cos(fase - 0.15)),
        cotovelo = rad(88 + 16 * Math.cos(fase - 0.6));
      aponta(c, `upperarm_${s}`, `lowerarm_${s}`, [lado * 0.2, -Math.cos(ombro), Math.sin(ombro)]);
      const ante = V.uni([-lado * 0.1, -Math.cos(ombro + cotovelo), Math.sin(ombro + cotovelo)]);
      aponta(c, `lowerarm_${s}`, `hand_${s}`, ante);
      virarPalma(c, s, ante, [-lado, 0, 0], [0, 0.5, 1]);
      dedos(c, s, [0.7, 1.4, 2.0]);
    });
    c.mudou = [0.05 * Math.sin(gr), alto, 0];
    return pegadas(c);
  }

  /* levantamento terra: barra junto das pernas, braços estendidos, coluna reta */
  const TERRA = 6200,
    PEGA = 3.25,
    RAIO = 2.2,
    INCLINA = rad(56);
  const corpoSemBracos = new WeakMap<CorpoCarregado, number[]>();
  const semBracos = (c: C, p: CorpoCarregado) => {
    let l = corpoSemBracos.get(p);
    if (!l) {
      const { d, g } = p.contato;
      l = [...g.solto, ...g.pe_l, ...g.pe_r].filter(v => {
        let maior = 0;
        for (let k = 1; k < 4; k++) if (d.peso[4 * v + k] > d.peso[4 * v + maior]) maior = k;
        return !/arm|hand|thumb|index|middle|ring|pinky/.test(c.ossos[d.osso[4 * v + maior]].n);
      });
      corpoSemBracos.set(p, l);
    }
    return l;
  };
  /* braço estendido para baixo, mão fechada com a palma para trás */
  function estender(c: C, s: string, rumo: Vetor) {
    aponta(c, `upperarm_${s}`, `lowerarm_${s}`, rumo);
    aponta(c, `lowerarm_${s}`, `hand_${s}`, rumo);
    aponta(c, `hand_${s}`, `middle_01_${s}`, rumo);
    virarPalma(c, s, rumo, [0, 0, -1], [0.45, 0.75, 1]);
    dedos(c, s, [1.0, 2.2, 3.0]);
  }
  /* comprimento real: do ombro até o meio da mão fechada */
  const braco = (c: C) => {
    estender(c, 'l', [0, -1, 0]);
    return V.tam(V.sub(pegadas(c)[1].centro, c.onde('upperarm_l')));
  };
  const queda = (L: number, dx: number, dz: number) =>
    Math.sqrt(Math.max(L * L - dx * dx - dz * dz, 1));

  function tronco(c: C, ang: number) {
    c.girar('pelvis', M.x(ang));
    gira(c, 'neck_01', [1, 0, 0], -ang * 0.3);
    gira(c, 'head', [1, 0, 0], -ang * 0.15);
  }
  /* quadril, joelhos e tronco na altura u (0 = barra no chão, 1 = em pé) */
  function pernas(c: C, u: number, base: { y0: number; z0: number }, mais = 0) {
    c.comeco();
    const et = suave(limita((u - 0.1) / 0.9));
    tronco(c, INCLINA * (1 - et));
    const y = base.y0 + (-0.06 - base.y0) * suave(limita(u / 0.92)) + mais;
    const z = base.z0 * (1 - suave(u));
    c.mudou = [0, y, z];
    ['l', 'r'].forEach(s => {
      const lado = s == 'l' ? 1 : -1;
      const pe = c.por[`foot_${s}`].a;
      c.alcancar(
        `thigh_${s}`,
        `calf_${s}`,
        `foot_${s}`,
        V.sub([pe[0] + lado * 0.15, pe[1], pe[2]], c.mudou),
        [lado * 0.22, 0, 1],
        1,
      );
      c.girar(`foot_${s}`, M.um);
    });
    return c.onde('upperarm_l');
  }
  /* descobre, uma vez por corpo, o ponto de partida e por onde a barra passa sem encostar */
  function medir(c: C, p: CorpoCarregado): Medida {
    c.comeco();
    const L = braco(c),
      dx = PEGA - Math.abs(c.por.upperarm_l.a[0]);
    c.comeco();
    tronco(c, INCLINA);
    const ombro = c.onde('upperarm_l'),
      coxa = c.onde('thigh_l');
    const base = { y0: -3, z0: -2 };
    let zb = 1.7;
    for (let i = 0; i < 4; i++) {
      if (!i) base.y0 = RAIO + queda(L, dx, 0.5) - (ombro[1] - coxa[1]) - coxa[1];
      base.z0 = zb + 0.5 - (ombro[2] - coxa[2]) - coxa[2];
      const sh = pernas(c, 0, base);
      zb = frente(c, p, RAIO);
      /* acerta a altura do quadril até a barra parar na altura das anilhas */
      base.y0 += RAIO - (sh[1] - queda(L, dx, zb - sh[2]));
    }
    const N = 40,
      z: number[] = [];
    for (let i = 0; i <= N; i++) {
      const sh = pernas(c, i / N, base);
      let y = sh[1] - queda(L, dx, 0.5),
        q = zb;
      for (let k = 0; k < 3; k++) {
        q = frente(c, p, y);
        y = sh[1] - queda(L, dx, q - sh[2]);
      }
      z.push(q);
    }
    /* folga: o maior da vizinhança, depois média, para a barra subir sem tremer */
    const maior = z.map((_, i) => Math.max(...z.slice(Math.max(0, i - 2), i + 3)));
    const lisa = maior.map((_, i) => {
      const v = maior.slice(Math.max(0, i - 2), i + 3);
      return v.reduce((a, b) => a + b, 0) / v.length;
    });
    const fim = lisa.map((v, i) => Math.max(v, z[i]));
    /* com o caminho da barra pronto, o quadril desce até as anilhas tocarem o chão */
    for (let i = 0; i < 3; i++) {
      const sh = pernas(c, 0, base);
      base.y0 += RAIO - (sh[1] - queda(L, dx, fim[0] - sh[2]));
    }
    return { ...base, z: fim, L, dx };
  }
  /* quão para a frente vai a pele (sem os braços) na altura da barra */
  function frente(c: C, p: CorpoCarregado, y: number) {
    let z = -9;
    for (const q of B3D.contato.pele(c, p.contato, semBracos(c, p)))
      if (Math.abs(q[0]) < 3.6 && Math.abs(q[1] - y) < 0.5 && q[2] > z) z = q[2];
    return z + 0.27;
  }
  const medidas = new WeakMap<CorpoCarregado, Medida>();
  const subida = (f: number) =>
    f < 0.08
      ? 0
      : f < 0.45
        ? suave((f - 0.08) / 0.37)
        : f < 0.6
          ? 1
          : f < 0.95
            ? 1 - suave((f - 0.6) / 0.35)
            : 0;

  function levantar(c: C, tempo: number, p: CorpoCarregado) {
    let m = medidas.get(p);
    if (!m) medidas.set(p, (m = medir(c, p)));
    const u = subida((((tempo / TERRA) % 1) + 1) % 1);
    let sh = pernas(c, u, m);
    /* no alto, respira antes de descer */
    const alto = suave(limita((u - 0.9) / 0.1));
    gira(c, 'spine_02', [1, 0, 0], -0.02 * alto * onda(tempo, TERRA / 4));
    sh = c.onde('upperarm_l');
    const x = u * (m.z.length - 1),
      i = Math.min(m.z.length - 2, Math.floor(x));
    const [a, b, d, e] = [-1, 0, 1, 2].map(k => m.z[Math.max(0, Math.min(m.z.length - 1, i + k))]);
    const w = x - i;
    const zb = b + 0.5 * w * (d - a + w * (2 * a - 5 * b + 4 * d - e + w * (3 * (b - d) + e - a)));
    let y = sh[1] - queda(m.L, m.dx, zb - sh[2]);
    /* as anilhas nunca passam do chão: o quadril sobe o que faltar */
    if (y < RAIO) {
      sh = pernas(c, u, m, RAIO - y);
      y = sh[1] - queda(m.L, m.dx, zb - sh[2]);
    }
    ['l', 'r'].forEach(s => {
      const lado = s == 'l' ? 1 : -1;
      const o = c.onde(`upperarm_${s}`);
      /* o alvo da mão é corrigido até o meio da pegada cair na linha da barra */
      let alvo = [lado * PEGA, y, zb];
      for (let k = 0; k < 3; k++) {
        const rumo = V.uni(V.sub(alvo, o));
        estender(c, s, rumo);
        const g = pegadas(c)[s == 'r' ? 0 : 1].centro;
        alvo = V.soma(alvo, V.sub([lado * PEGA, y, zb], g));
      }
    });
    return pegadas(c);
  }

  /* braço pelo rumo: `frente` levanta para a frente, `lado` abre para o lado (radianos) */
  function braco3(c: C, s: string, abre: number, frente: number, cotovelo: number, dentro = 0.06) {
    const l = s == 'l' ? 1 : -1;
    aponta(c, `upperarm_${s}`, `lowerarm_${s}`, [
      l * Math.sin(abre),
      -Math.cos(abre) * Math.cos(frente),
      Math.cos(abre) * Math.sin(frente),
    ]);
    const f = frente + cotovelo;
    aponta(c, `lowerarm_${s}`, `hand_${s}`, [
      l * (Math.sin(abre) * 0.85 - dentro),
      -Math.cos(abre) * Math.cos(f),
      Math.cos(abre) * Math.sin(f),
    ]);
  }
  /* sobe, fica, desce, fica: f de 0 a 1 */
  const vaivem = (f: number, a: number, b: number, d: number, e: number) =>
    f < a
      ? 0
      : f < b
        ? suave((f - a) / (b - a))
        : f < d
          ? 1
          : f < e
            ? 1 - suave((f - d) / (e - d))
            : 0;
  const resto = (x: number) => ((x % 1) + 1) % 1;

  /* caminhada no lugar: sempre um pé no chão, calcanhar primeiro, braço contrário à perna */
  const PASSO_Q: Curva = [
    [0, 26],
    [0.12, 20],
    [0.3, 2],
    [0.5, -10],
    [0.62, -4],
    [0.75, 18],
    [0.87, 28],
  ];
  const PASSO_J: Curva = [
    [0, 6],
    [0.12, 18],
    [0.3, 6],
    [0.5, 12],
    [0.62, 40],
    [0.75, 60],
    [0.87, 26],
  ];
  const PASSO_P: Curva = [
    [0, -16],
    [0.12, 0],
    [0.3, 0],
    [0.5, 8],
    [0.62, 28],
    [0.75, 8],
    [0.87, -8],
  ];
  const CAMINHA = 1150;
  function andadas(c: C, f: number) {
    c.comeco();
    const gr = 2 * Math.PI * f;
    c.girar(
      'pelvis',
      M.vezes(
        M.eixo([0, 0, 1], 0.04 * Math.sin(gr)),
        M.vezes(M.eixo([0, 1, 0], 0.07 * Math.cos(gr)), M.x(rad(2))),
      ),
    );
    ['l', 'r'].forEach((s, i) => {
      const lado = s == 'l' ? 1 : -1,
        fase = f + i * 0.5;
      const q = rad(liso(PASSO_Q, fase)),
        j = rad(liso(PASSO_J, fase));
      aponta(c, `thigh_${s}`, `calf_${s}`, [lado * 0.035, -Math.cos(q), Math.sin(q)]);
      aponta(c, `calf_${s}`, `foot_${s}`, [lado * 0.02, -Math.cos(q - j), Math.sin(q - j)]);
      c.girar(`foot_${s}`, M.x(rad(liso(PASSO_P, fase))));
    });
  }
  function caminhar(c: C, tempo: number, p: CorpoCarregado) {
    const f = tempo / CAMINHA,
      gr = 2 * Math.PI * f;
    const alto = altura(p, 'anda', f, x => (andadas(c, x), -solas(c, p)));
    andadas(c, f);
    gira(c, 'spine_01', [0, 0, 1], -0.03 * Math.sin(gr - 0.2));
    gira(c, 'spine_02', [0, 1, 0], -0.07 * Math.cos(gr - 0.25));
    gira(c, 'spine_03', [0, 1, 0], -0.05 * Math.cos(gr - 0.45));
    gira(c, 'neck_01', [0, 1, 0], 0.05 * Math.cos(gr - 0.35) + 0.07 * Math.sin(tempo / 1900));
    gira(c, 'head', [1, 0, 0], 0.015 * Math.cos(2 * gr - 1.2));
    ['l', 'r'].forEach((s, i) => {
      /* o braço balança solto: o ombro puxa, o cotovelo e a mão vêm atrás */
      const fase = 2 * Math.PI * (f + (1 - i) * 0.5);
      braco3(c, s, 0.29, rad(2 + 20 * Math.cos(fase - 0.25)), rad(20 + 11 * Math.cos(fase - 0.85)));
      const punho = 0.14 * Math.cos(fase - 1.4);
      dedos(c, s, [0.25 + punho * 0.4, 0.6 + punho * 0.5, 0.85 + punho * 0.5]);
    });
    c.mudou = [0.12 * Math.sin(gr), alto, 0];
    return pegadas(c);
  }

  /* agachamento leve, o primeiro movimento de quem começa: quadril para trás, braços à frente */
  const AGACHA = 4200;
  function agachar(c: C, tempo: number) {
    const t = tempo;
    const em = (atraso: number) => vaivem(resto(t / AGACHA - atraso), 0.1, 0.48, 0.54, 0.94);
    const u = em(0),
      tr = em(0.012),
      br = em(0.035),
      folego = onda(t, AGACHA / 2);
    c.comeco();
    c.mudou = [0.05 * onda(t, AGACHA * 2), -0.07 - 1.9 * u, -1.25 * em(-0.012)];
    c.girar('pelvis', M.x(rad(30) * tr));
    gira(c, 'spine_03', [1, 0, 0], -rad(3) * tr - 0.008 * folego);
    gira(c, 'neck_01', [1, 0, 0], -rad(18) * tr);
    gira(c, 'head', [1, 0, 0], -rad(8) * br);
    ['l', 'r'].forEach(s => {
      const lado = s == 'l' ? 1 : -1,
        pe = c.por[`foot_${s}`].a;
      c.alcancar(
        `thigh_${s}`,
        `calf_${s}`,
        `foot_${s}`,
        V.sub([pe[0] + lado * 0.3, pe[1], pe[2]], c.mudou),
        [lado * 0.2, 0, 1],
        1,
      );
      c.girar(`foot_${s}`, M.um);
      braco3(c, s, 0.2 - 0.04 * br, rad(82) * br, rad(14) + rad(6) * em(0.07));
      const solta = em(0.08);
      dedos(c, s, [0.3 - 0.14 * solta, 0.6 - 0.25 * solta, 0.8 - 0.3 * solta]);
    });
    return pegadas(c);
  }

  /* passo para o lado abrindo os braços, sem salto: um lado, volta, o outro */
  const PASSOLADO = 3200;
  function abrirPasso(c: C, tempo: number) {
    const f = resto(tempo / PASSOLADO);
    const meio = resto(f * 2),
      sai = vaivem(meio, 0.04, 0.42, 0.56, 0.94);
    const lado0 = f < 0.5 ? 'l' : 'r',
      k0 = f < 0.5 ? 1 : -1;
    /* o pé só sai do chão enquanto anda */
    const noAr =
      meio > 0.04 && meio < 0.42
        ? Math.sin((Math.PI * (meio - 0.04)) / 0.38) ** 2
        : meio > 0.56 && meio < 0.94
          ? Math.sin((Math.PI * (meio - 0.56)) / 0.38) ** 2
          : 0;
    const bracos = vaivem(resto(meio - 0.045), 0.04, 0.44, 0.54, 0.94);
    const depois = vaivem(resto(meio - 0.09), 0.04, 0.44, 0.54, 0.94);
    c.comeco();
    c.mudou = [k0 * (0.85 * sai - 0.22 * noAr), -0.1 - 0.3 * sai - 0.05 * noAr, 0];
    gira(c, 'spine_02', [0, 0, 1], -k0 * 0.04 * bracos);
    gira(c, 'neck_01', [0, 1, 0], k0 * 0.08 * depois);
    ['l', 'r'].forEach(s => {
      const lado = s == 'l' ? 1 : -1,
        pe = c.por[`foot_${s}`].a;
      const anda = s == lado0;
      const alvo = [
        pe[0] + lado * (0.15 + (anda ? 2.1 * sai : 0)),
        pe[1] + (anda ? 0.55 * noAr : 0),
        pe[2],
      ];
      c.alcancar(
        `thigh_${s}`,
        `calf_${s}`,
        `foot_${s}`,
        V.sub(alvo, c.mudou),
        [lado * 0.14, 0, 1],
        1,
      );
      c.girar(`foot_${s}`, M.um);
      braco3(c, s, 0.3 + 0.9 * bracos, 0.18 * depois, rad(20) + rad(14) * (bracos - depois), 0);
      dedos(c, s, [0.3 - 0.18 * depois, 0.6 - 0.3 * depois, 0.85 - 0.35 * depois]);
    });
    return pegadas(c);
  }

  function postura(c: C, perfil: IdPerfil, t: number, p: CorpoCarregado): Pegada3D[] {
    const j = JEITO[perfil];
    if (j.trote) return correr(c, t, p);
    if (j.terra) return levantar(c, t, p);
    if (j.anda) return caminhar(c, t, p);
    if (j.agacha) return agachar(c, t);
    if (j.abrir) return abrirPasso(c, t);
    c.comeco();
    const pes = ['l', 'r'].map(s => c.por[`foot_${s}`].a);
    const folego = onda(t, 4200),
      troca = onda(t, 5600);
    /* quanto cada braço está dobrado: esquerdo na primeira metade, direito na segunda */
    const rosca = (i: number, atraso = 0) =>
      vaivem(resto(t / 5600 - i * 0.5 - atraso), 0.02, 0.2, 0.25, 0.49);
    c.mudou = [-0.13 * troca, -0.07 - 0.015 * folego, 0];
    gira(c, 'spine_02', [1, 0, 0], -0.012 * folego);
    gira(c, 'spine_03', [0, 0, 1], 0.014 * troca);
    gira(c, 'neck_01', [0, 1, 0], 0.05 * onda(t, 11200, 1));
    gira(c, 'spine_01', [1, 0, 0], -0.028 * (rosca(0, 0.02) + rosca(1, 0.02)));
    gira(c, 'head', [1, 0, 0], 0.02 * onda(t, 5200));
    /* na rosca, o olhar acompanha de leve o braço que trabalha */
    if (j.peso) {
      gira(c, 'head', [0, 1, 0], 0.17 * (rosca(0, 0.03) - rosca(1, 0.03)));
      gira(c, 'head', [1, 0, 0], 0.07 * (rosca(0, 0.03) + rosca(1, 0.03)));
    }
    ['l', 'r'].forEach((s, i) => {
      const lado = s == 'l' ? 1 : -1;
      const alvo = V.sub([pes[i][0] + lado * j.pes!, pes[i][1], pes[i][2]], c.mudou);
      c.alcancar(`thigh_${s}`, `calf_${s}`, `foot_${s}`, alvo, [lado * 0.06, 0, 1], 1);
      c.girar(`foot_${s}`, M.um);
      const balanco = 0.02 * onda(t, 4200, i);
      const sobe = j.abre! + 0.012 * folego;
      const frente = balanco + 0.16 * rosca(i, 0.035);
      const braco = [
        lado * Math.sin(sobe),
        -Math.cos(sobe) * Math.cos(frente),
        Math.cos(sobe) * Math.sin(frente),
      ];
      aponta(c, `upperarm_${s}`, `lowerarm_${s}`, braco);
      let dobra = j.cotovelo! + balanco;
      /* rosca devagar, um braço por vez: o cotovelo fica junto do corpo */
      if (j.peso) {
        dobra += 2.05 * rosca(i);
      }
      const ante = [lado * 0.07, -Math.cos(dobra), Math.sin(dobra)];
      aponta(c, `lowerarm_${s}`, `hand_${s}`, ante);
      if (j.peso) {
        /* a palma vira para a frente antes de subir, como na rosca de verdade */
        virarPalma(c, s, V.uni(ante), [0, Math.sin(dobra), Math.cos(dobra)], [0, 0.55, 1]);
      }
      dedos(c, s, j.peso ? [1.0, 2.2, 3.0] : [0.18, 0.45, 0.65]);
    });
    return ['r', 'l'].map(s => {
      const { atraves, n } = palma(c, s);
      c.resolver(`hand_${s}`);
      const r = c.r[`hand_${s}`];
      return {
        centro: V.soma(c.onde(`middle_01_${s}`), V.vezes(M.em(r, n), 0.27)),
        eixo: M.em(r, atraves),
        presa: false,
      };
    });
  }

  const CICLO: Record<IdPerfil, number> = {
    corredor: PASSADA,
    forca: TERRA,
    saude: CAMINHA,
    iniciante: AGACHA,
    peso: PASSOLADO,
    musculo: 5600,
  };
  window.EntradaMovimentos = { CICLO, postura };
})();
