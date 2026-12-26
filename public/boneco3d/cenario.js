/* Aparelhos e pesos em 3D, a partir das mesmas medidas do desenho. */
B3D.cenario = (() => {
  const { V } = B3D;
  const METAL = 0,
    ESCURO = 1,
    PAREDE = 2,
    COLCHONETE = 3;

  function montar() {
    const pos = [],
      nor = [],
      cor = [];
    const tri = (a, b, c, k) => {
      const n = V.uni(V.cruz(V.sub(b, a), V.sub(c, a)));
      for (const p of [a, b, c]) {
        pos.push(...p);
        nor.push(...n);
        cor.push(k, 0);
      }
    };
    const quad = (a, b, c, d, k) => {
      tri(a, b, c, k);
      tri(a, c, d, k);
    };

    /* cilindro de a até b */
    function tubo(a, b, raio, k, lados = 12) {
      const eixo = V.uni(V.sub(b, a));
      const u = V.uni(V.cruz(eixo, Math.abs(eixo[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      const v = V.cruz(eixo, u);
      const volta = (p, i) => {
        const t = (2 * Math.PI * i) / lados;
        return V.soma(p, V.soma(V.vezes(u, raio * Math.cos(t)), V.vezes(v, raio * Math.sin(t))));
      };
      for (let i = 0; i < lados; i++) {
        quad(volta(a, i), volta(a, i + 1), volta(b, i + 1), volta(b, i), k);
        tri(a, volta(a, i + 1), volta(a, i), k);
        tri(b, volta(b, i), volta(b, i + 1), k);
      }
    }

    /* placa com espessura */
    function placa(pts, esp, k) {
      const n = V.uni(V.cruz(V.sub(pts[1], pts[0]), V.sub(pts[2], pts[0])));
      const cima = pts.map(p => V.soma(p, V.vezes(n, esp / 2)));
      const baixo = pts.map(p => V.sub(p, V.vezes(n, esp / 2)));
      quad(...cima, k);
      quad(...baixo.slice().reverse(), k);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad(cima[i], baixo[i], baixo[j], cima[j], k);
      }
    }
    return { pos, nor, cor, tubo, placa };
  }

  /* `art` do desenho e as pegadas das mãos do boneco 3D já posado */
  /* um peso só: numa mão, ou 'meio' quando as duas seguram o mesmo */
  const pesos = (maos, um) => {
    if (!um) return maos;
    if (um != 'meio') return maos.slice(0, 1);
    const [a, b] = maos;
    return [{ ...a, centro: V.vezes(V.soma(a.centro, b.centro), 0.5) }];
  };
  function fazer(art, maos, colchao = [-11, 11]) {
    const { e } = art;
    const m = montar();
    const { ponto, dePonto, S } = B3D.mov;
    const em = q => ponto(q, q[2] || 0);
    const meio = (a, b, t) => [0, 1, 2].map(i => a[i] + ((b[i] || 0) - a[i]) * t);
    const barra = (a, b, w = 5, c) =>
      m.tubo(em(a), em(b), (w * S) / 2, c == 'var(--k)' ? ESCURO : METAL);
    const chapa = (pts, c) =>
      m.placa(pts.map(em), c == 'var(--longe)' ? 0.3 : 0.4, c == 'var(--longe)' ? PAREDE : METAL);
    const banco = (x1, x2, y, z = 12) =>
      m.placa(
        [
          [x1, y, z],
          [x2, y, z],
          [x2, y, -z],
          [x1, y, -z],
        ].map(em),
        0.55,
        ESCURO,
      );
    const par = (x1, y1, x2, y2, w, z = 13) => {
      for (const s of [z, -z]) barra([x1, y1, s], [x2, y2, s], w);
    };
    aparelhos(e, {
      barra,
      par,
      placa: chapa,
      banco,
      G: 'var(--longe)',
      K: 'var(--k)',
      tela: q => [q[0], q[1], 0],
      se: 0,
      por: () => {},
      l1: art.l1,
      maos: maos.map(x => dePonto(x.centro)),
      m3: meio,
      PR: 'metal',
    });
    if (e.cable) m.tubo(ponto(e.cable, -3), ponto(e.cable, 3), 4 * S, ESCURO);
    if (e.w)
      for (const { centro, eixo, presa } of pesos(maos, e.um)) {
        if (presa) continue;
        const em = d => V.soma(centro, V.vezes(eixo, d));
        m.tubo(em(-0.72), em(0.72), 0.17, METAL);
        for (const d of [-0.72, 0.72]) m.tubo(em(d - 0.17), em(d + 0.17), 0.56, ESCURO, 8);
      }
    if (e.prop == 'mat') {
      const q = (x, z) => [x, -0.1, z];
      const [de, ate] = colchao;
      m.placa([q(-4, de), q(-4, ate), q(4, ate), q(4, de)], 0.2, COLCHONETE);
    }
    return m;
  }
  return { fazer };
})();
