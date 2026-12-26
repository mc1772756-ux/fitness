/* ---------- Boneco: monta pernas, tronco, cabeça e braços com músculos e roupa ---------- */
const Corpo = (() => {
  const ROUPA = 'var(--roupa,#2b3342)',
    ROUPA2 = 'var(--roupa2,#1b212c)';
  const K = 'var(--k)',
    B = 'var(--pele)',
    V = 'var(--musc)';

  const caminho = (d: string, cor: string, extra = '') =>
    d ? `<path d="${d}" fill="${cor}" ${extra}/>` : '';
  const contornado = (d: string, cor: string) =>
    caminho(d, cor, `stroke="${K}" stroke-width=".7" stroke-opacity=".6" stroke-linejoin="round"`);

  /* cor base, sombra de um lado e brilho do outro */
  function volume(t: TuboDesenho, cor: string, longe?: boolean, cap?: number) {
    const d = t.contorno(cap);
    return (
      contornado(d, cor) +
      caminho(t.faixa(t.escuro, 0.4, 0.93), '#000', 'fill-opacity=".17"') +
      (longe
        ? caminho(d, '#000', 'fill-opacity=".2"')
        : caminho(t.faixa(-t.escuro, 0.3, 0.72), '#fff', 'fill-opacity=".2"'))
    );
  }

  /* relevo discreto em todos; o músculo trabalhado fica colorido */
  function musculos(
    t: TuboDesenho,
    lista: { letra: string; pts: number[][] }[],
    hl: string,
    roupa?: boolean,
  ) {
    return lista
      .map(({ letra, pts }) => {
        const d = t.mancha(pts);
        if (letra && hl.includes(letra)) {
          return (
            caminho(d, V, `stroke="${K}" stroke-width=".6" stroke-opacity=".5"`) +
            caminho(t.mancha(pts, 0.5), '#fff', 'fill-opacity=".16"')
          );
        }
        return caminho(
          d,
          roupa ? '#fff' : '#000',
          `fill-opacity="${roupa ? 0.06 : 0.07}" stroke="${roupa ? '#fff' : K}" ` +
            `stroke-width=".55" stroke-opacity="${roupa ? 0.16 : 0.3}"`,
        );
      })
      .join('');
  }

  /* o: {por, tela, co, se, mas, hl, H, S, hd, ang, pernas, bracos, A, T} */
  function montar(o: PedidoCorpo) {
    const { por, tela, co, se, mas, hl, H, S, hd } = o;
    const cam = { tela, co, se };
    /* enfeites do modo jogo (guarda-roupa.js); o mapa do corpo fica sem eles */
    const E = o.limpo ? null : globalThis.Enfeites;
    const M = mas ? Medidas.m : Medidas.f;
    const v3 = (q: Ponto2D, z: number) => [q[0], q[1], z];
    const longe = (z: number) => z * co < -3.5;
    const QU = mas ? 5.6 : 6.4,
      OM = mas ? 13 : 11;
    /* cabeça maior e mais perto dos ombros: proporção de gente */
    const CAB = 1.18,
      PESCOCO = 0.81;

    /* pernas */
    for (const { l, z, pe, abreJ, abreP } of o.pernas) {
      const q = v3(H, z),
        j = v3(l[0], z + abreJ),
        c = v3(l[1], z + abreP);
      const atras = longe((z + j[2] + c[2]) / 3);
      const coxa = Forma.tubo(cam, q, j, M.coxa);
      const canela = Forma.tubo(cam, j, c, M.canela);
      const calcao = Forma.tubo(cam, q, j, M.perna);
      /* perna esticada em relação ao tronco: fica atrás da bermuda, sem emenda */
      const reto =
        ((l[0][0] - H[0]) * (H[0] - S[0]) + (l[0][1] - H[1]) * (H[1] - S[1])) /
          (Math.hypot(l[0][0] - H[0], l[0][1] - H[1]) * o.T || 1) >
        0.82;
      const dc = reto ? Math.min(coxa.prof, tela(v3(H, 0))[2] - 0.3) : coxa.prof;
      por(dc, volume(coxa, B, atras) + musculos(coxa, Musculos.coxa, hl));
      por(
        dc + 0.05,
        volume(calcao, ROUPA, atras, 0.3) +
          musculos(
            calcao,
            Musculos.coxa
              .map(m => ({
                letra: m.letra,
                pts: m.pts.map(([u, g]) => [Math.min(u, 0.45), g]),
              }))
              .filter(m => m.pts.some(([u]) => u < 0.4)),
            hl,
            true,
          ),
      );
      por(canela.prof, volume(canela, B, atras) + musculos(canela, Musculos.canela, hl));
      E?.perna({ por, cam, joelho: j, tornozelo: c, d: canela.prof, mas });
      Cabeca.tenis({
        por,
        tela,
        c,
        bico: v3(P(l[1], pe, 8), c[2]),
        d: Math.max(tela(c)[2], canela.prof) + 0.2,
      });
    }

    /* tronco: frente = para onde a pessoa olha, no plano do movimento */
    const ux = (S[0] - H[0]) / o.T,
      uy = (S[1] - H[1]) / o.T;
    const frente = [-uy, ux];
    const A = v3(H, 0),
      Z = v3(S, 0);
    const tronco = Forma.tubo(cam, A, Z, M.tronco, frente);
    const calcao = Forma.tubo(cam, A, Z, M.calcao, frente);
    const d = tronco.prof;
    let svg = volume(tronco, B, false, 0.45);
    /* regata no homem, top na mulher */
    const peca = Forma.tubo(cam, A, Z, M.blusa, frente);
    const pele = Musculos.tronco.filter(m => !'g'.includes(m.letra || ' '));
    svg += musculos(tronco, pele, hl);
    svg += volume(peca, ROUPA, false, 0.12) + volume(calcao, ROUPA2, false, 0.2);
    /* na roupa: relevo do peito e abdômen, e o músculo trabalhado */
    const porCima = Musculos.tronco.filter(m => {
      const u = m.pts.reduce((s, p) => s + p[0], 0) / m.pts.length;
      const coberto = u < 0.24 || (mas ? u > 0.34 && u < 0.9 : u > 0.58 && u < 0.9);
      return coberto && (mas || m.letra != 'a' || u > 0.58);
    });
    svg += musculos(tronco, porCima, hl, true);
    por(d, svg);
    E?.peito({ por, t: tronco, d });

    /* pescoço e cabeça */
    const nuca = [0, 1].map(i => lerp(S[i], hd[i], PESCOCO));
    const meio = [0, 1].map(i => lerp(S[i], nuca[i], 0.75));
    const pesc = Forma.tubo(
      cam,
      v3(S, 0),
      v3(meio, 0),
      mas
        ? [
            [0, 3.6, 4.4, 4.8],
            [0.5, 3, 3.2, 3.4],
            [1, 3, 3.2, 3.2],
          ]
        : [
            [0, 2.8, 3.4, 3.4],
            [0.5, 2.3, 2.5, 2.5],
            [1, 2.4, 2.6, 2.5],
          ],
      frente,
    );
    por(d + 0.02, volume(pesc, B));
    const cu = Math.cos(o.ang),
      su = Math.sin(o.ang);
    const cab = (sobe: number, fr: number, z = 0) => [
      nuca[0] + (cu * sobe - su * fr) * CAB,
      nuca[1] + (su * sobe + cu * fr) * CAB,
      z * CAB,
    ];
    Cabeca.cabeca({
      por,
      tela,
      cab,
      olha: -su * se,
      co,
      mas,
      d: Math.max(tela(v3(nuca, 0))[2], d) + 0.6,
    });

    E?.cabeca({
      por,
      tela,
      cab,
      olha: -su * se,
      co,
      d: Math.max(tela(v3(nuca, 0))[2], d) + 0.6,
    });

    /* braços */
    const maos = [];
    for (const { a, s, abreC, abreM, peso } of o.bracos) {
      const om = [S[0], S[1], s * OM];
      const c = [a[0][0], a[0][1], s * (OM + 2 + abreC)];
      const m = [a[1][0], a[1][1], s * (OM + 2 + abreM)];
      maos.push(m);
      const atras = longe((om[2] + c[2] + m[2]) / 3);
      const cima = Forma.tubo(cam, om, c, M.braco);
      const ante = Forma.tubo(cam, c, m, M.antebraco);
      por(cima.prof, volume(cima, B, atras) + musculos(cima, Musculos.braco, hl));
      por(ante.prof, volume(ante, B, atras) + musculos(ante, Musculos.antebraco, hl));
      E?.braco({ por, cam, cotovelo: c, mao: m, d: ante.prof, mas });
      Cabeca.mao({ por, tela, m, c, mas, d: tela(m)[2] + 1.9 });
      if (peso) peso(m, m[2]);
    }
    return maos;
  }
  return { montar };
})();
