/* ---------- Bateria sintetizada no aparelho (tambores, caixa, bumbo e prato) ---------- */
type Peca = (R: number, ruido: () => number) => Float32Array;

/* tudo aqui dentro, para os nomes das peças não colidirem com os do resto do app */
const tocarBateria = (() => {
  const faixa = (x: Float32Array, R: number, de: number, ate: number) =>
    filtrar(filtrar(x, R, de, true), R, Math.min(ate, R * 0.45), false);

  /* onda de `dur` segundos, calculada ponto a ponto */
  function onda(R: number, dur: number, f: (t: number) => number) {
    const x = new Float32Array(Math.floor(R * dur));
    for (let i = 0; i < x.length; i++) x[i] = f(i / R);
    return x;
  }

  /* tom: nota que cai um pouco, mais o estalo da baqueta */
  const tambor =
    (f: number, dur = 0.55, pele = 0.12, queda = 1.6): Peca =>
    (R, ruido) => {
      const estalo = faixa(onda(R, dur, ruido), R, 800, 6000);
      let fase = 0;
      return onda(R, dur, t => {
        fase += (2 * Math.PI * f * (1 + (queda - 1) * Math.exp(-t / 0.03))) / R;
        const corpo = Math.sin(fase) + 0.35 * Math.sin(1.59 * fase) * Math.exp(-t / 0.08);
        const bate = pele * estalo[Math.floor(t * R)] * Math.exp(-t / 0.012);
        return corpo * Math.exp(-t / (dur / 4)) + bate;
      });
    };
  const bumbo = (dur = 0.5) => tambor(60, dur, 0.15, 2.6);

  const prato =
    (dur = 0.8): Peca =>
    (R, ruido) => {
      const metal = (t: number) =>
        [3150, 4210, 5330, 6770, 8120].reduce(
          (s, f) => s + Math.sign(Math.sin(2 * Math.PI * f * t)),
          0,
        );
      const x = faixa(
        onda(R, dur, t => metal(t) / 5 + ruido()),
        R,
        4000,
        11000,
      );
      for (let i = 0; i < x.length; i++) x[i] *= Math.exp(-i / R / (dur / 4));
      return x;
    };

  const caixa =
    (dur = 0.45): Peca =>
    (R, ruido) => {
      const esteira = faixa(onda(R, dur, ruido), R, 1200, 8000);
      const pele = tambor(190, dur, 0.1, 1.3)(R, ruido);
      return pele.map((v, i) => 0.7 * v + 0.8 * esteira[i] * Math.exp(-i / R / 0.09));
    };

  /* toms em sequência, um a cada `passo` segundos */
  const virada = (t: number, notas: number[], passo = 0.11): [number, Peca][] =>
    notas.map((f, k) => [t + k * passo, tambor(f, 0.35)]);
  const final = (t: number): [number, Peca, number?][] => [
    [t, bumbo(0.8)],
    [t, caixa(0.6), 0.6],
    [t, prato(2), 0.4],
  ];

  /* volume de pico: botões baixos, momentos mais altos */
  const BOTAO = 0.15;
  const MOMENTO = 0.35;

  const BATERIA: Record<string, [number, [number, Peca, number?][]]> = {
    toque: [BOTAO, [[0, tambor(160)]]],
    marca: [
      BOTAO,
      [
        [0, tambor(130, 0.3)],
        [0.11, tambor(200)],
      ],
    ],
    desmarca: [
      BOTAO,
      [
        [0, tambor(200, 0.3)],
        [0.11, tambor(130)],
      ],
    ],
    /* contagem 3, 2, 1, já: sobe e fecha com bumbo e prato */
    conta: [MOMENTO, [[0, tambor(200, 0.2)]]],
    conta3: [MOMENTO, [[0, tambor(130, 0.3)]]],
    conta2: [MOMENTO, [[0, tambor(165, 0.3)]]],
    conta1: [MOMENTO, [[0, tambor(210, 0.3)]]],
    ja: [
      MOMENTO,
      [
        [0, bumbo()],
        [0, prato(0.9), 0.35],
        [0, tambor(240, 0.4)],
      ],
    ],
    /* botões da aba Dieta: bumbo, caixa e prato */
    'dieta-toque': [
      BOTAO,
      [
        [0, tambor(90, 0.5, 0.25, 2.2)],
        [0, prato(0.6), 0.18],
      ],
    ],
    'dieta-marca': [
      BOTAO,
      [
        [0, tambor(90, 0.3, 0.25, 2.2)],
        [0.11, caixa()],
        [0.11, prato(), 0.25],
      ],
    ],
    'dieta-desmarca': [
      BOTAO,
      [
        [0, caixa(0.25)],
        [0.11, tambor(90, 0.55, 0.25, 2.2)],
      ],
    ],
    erro: [
      BOTAO,
      [
        [0, tambor(90, 0.25)],
        [0.13, tambor(70, 0.35)],
      ],
    ],
    serie: [MOMENTO, [...virada(0, [220, 160]), [0.24, bumbo()], [0.24, prato(0.9), 0.3]]],
    recorde: [MOMENTO, [...virada(0, [130, 160, 200, 240], 0.09), ...final(0.4)]],
    fim: [
      MOMENTO,
      [...virada(0, [240, 240, 200, 200, 160, 160, 120, 120, 95, 95], 0.1), ...final(1.05)],
    ],
  };

  return function (R: number, nome: string) {
    const [pico, golpes] = BATERIA[nome];
    const ruido = sorteio(11 + Object.keys(BATERIA).indexOf(nome));
    const pecas = golpes.map(([t, peca, vol = 1]) => ({ t, vol, x: peca(R, ruido) }));
    const fim = Math.max(...pecas.map(p => p.t + p.x.length / R));
    const buf = new Float32Array(Math.floor(R * (fim + 0.1)));
    for (const { t, vol, x } of pecas) {
      const a = Math.floor(R * t);
      for (let i = 0; i < x.length && a + i < buf.length; i++) buf[a + i] += vol * x[i];
    }
    let max = 0;
    for (const v of buf) max = Math.max(max, Math.abs(v));
    const ponta = R * 0.02;
    for (let i = 0; i < buf.length; i++)
      buf[i] *= (pico / (max || 1)) * Math.min(1, (buf.length - i) / ponta);
    return buf;
  };
})();
