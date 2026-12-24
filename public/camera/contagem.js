// Contagem de repetições e avisos de postura a partir dos pontos do corpo. Sem DOM, para testar no Node.
(function (raiz) {
  const PONTOS = {
    ombro: [11, 12],
    cotovelo: [13, 14],
    punho: [15, 16],
    quadril: [23, 24],
    joelho: [25, 26],
    tornozelo: [27, 28],
  };
  const MEDIDAS = {
    joelho: ['quadril', 'joelho', 'tornozelo'],
    cotovelo: ['ombro', 'cotovelo', 'punho'],
    quadril: ['ombro', 'quadril', 'joelho'],
  };
  // de: ângulo na posição inicial; ate: ângulo que completa a repetição.
  const agacha = ate => ({
    med: 'joelho',
    de: 170,
    ate,
    curto: 'Desça um pouco mais',
    tronco: 55,
    dicaTronco: 'Levante o peito',
  });
  const flexao = (ate, deitado) => ({
    med: 'cotovelo',
    de: 165,
    ate,
    curto: 'Desça o peito um pouco mais',
    deitado,
    linha: 150,
    dicaLinha: 'Alinhe o quadril com o corpo',
  });
  const puxa = { med: 'cotovelo', de: 160, ate: 95, curto: 'Puxe até o cotovelo passar do tronco' };
  const REGRAS = {
    agachamento: agacha(110),
    goblet: agacha(110),
    cadeira: agacha(110),
    afundo: { ...agacha(110), doisLados: true },
    flexao: flexao(100, true),
    joelhos: { ...flexao(100, true), ponta: 'joelho' },
    parede: flexao(110, false),
    supino: { med: 'cotovelo', de: 160, ate: 95, curto: 'Desça o peso um pouco mais' },
    remada: puxa,
    remadabaixa: puxa,
    puxada: puxa,
    ponte: { med: 'quadril', de: 130, ate: 163, curto: 'Suba mais o quadril' },
    terra: {
      med: 'quadril',
      de: 170,
      ate: 115,
      curto: 'Leve o quadril mais para trás',
      joelhoMin: 115,
      dicaJoelho: 'Dobre menos os joelhos',
    },
    desenvolvimento: {
      med: 'cotovelo',
      de: 85,
      ate: 155,
      curto: 'Estique mais os braços',
      acima: true,
      tronco: 20,
      dicaTronco: 'Não incline as costas',
      frente: true,
    },
    prancha: { tempo: true, linha: 155, dicaLinha: 'Alinhe o quadril com o corpo', deitado: true },
    pranchaj: {
      tempo: true,
      linha: 155,
      dicaLinha: 'Alinhe o quadril com o corpo',
      deitado: true,
      ponta: 'joelho',
    },
  };

  const angulo = (a, b, c) => {
    const d =
      (Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180) /
      Math.PI;
    return d > 180 ? 360 - d : d;
  };
  // Inclinação em relação à vertical (0 = em pé) do segmento de baixo para cima.
  const inclinacao = (baixo, cima) =>
    (Math.atan2(Math.abs(cima.x - baixo.x), baixo.y - cima.y) * 180) / Math.PI;
  const deitado = (a, b) => Math.abs(a.y - b.y) <= Math.abs(a.x - b.x);

  const corpo = (pts, lado, prop) =>
    Object.fromEntries(
      Object.entries(PONTOS).map(([nome, i]) => {
        const p = pts[i[lado]];
        return [nome, { x: p.x * prop, y: p.y, v: p.visibility ?? 1 }];
      }),
    );
  const visivel = (c, nomes) => Math.min(...nomes.map(n => c[n].v));

  function criar(id) {
    const R = REGRAS[id];
    if (!R) return null;
    let n, seg, ang, fase, pico, inicio, ultimo, avisoDesde;
    const zerar = () => {
      n = 0;
      seg = 0;
      ang = null;
      fase = 'parado';
      pico = 0;
      inicio = 0;
      ultimo = null;
      avisoDesde = {};
    };
    zerar();

    // Um aviso de postura só vale depois de meio segundo seguido, para não reagir a tremidas.
    const persiste = (chave, ruim, t) => {
      if (!ruim) {
        delete avisoDesde[chave];
        return false;
      }
      avisoDesde[chave] ??= t;
      return t - avisoDesde[chave] >= 500;
    };

    // pts: 33 pontos normalizados (0 a 1); t em milissegundos; prop = largura / altura da imagem.
    function quadro(pts, t, prop = 1) {
      const fora = motivo => {
        if (ultimo !== null && t - ultimo > 1000) {
          fase = 'parado';
          ang = null;
        }
        ultimo ??= t;
        return { n, seg, ok: false, aviso: motivo, fim: false };
      };
      if (!pts || pts.length < 29) return fora('Apareça por inteiro na câmera');
      const lados = [corpo(pts, 0, prop), corpo(pts, 1, prop)];
      const ponta = R.ponta || 'tornozelo';
      const precisa = R.tempo ? ['ombro', 'quadril', ponta] : MEDIDAS[R.med];
      const c = visivel(lados[0], precisa) >= visivel(lados[1], precisa) ? lados[0] : lados[1];
      if (visivel(c, precisa) < 0.5) return fora('Apareça por inteiro na câmera');
      // Depois de sumir por mais de 1 s, o primeiro quadro não soma tempo nem continua a repetição.
      const dt = ultimo === null || t - ultimo > 1000 ? 0 : Math.min(t - ultimo, 200);
      ultimo = t;

      const tronco = Math.hypot(c.ombro.x - c.quadril.x, c.ombro.y - c.quadril.y);
      const largura = Math.abs(lados[0].ombro.x - lados[1].ombro.x);
      if (!R.frente && largura > tronco * 0.7)
        return { n, seg, ok: false, aviso: 'Fique de lado para a câmera', fim: false };
      if (R.deitado && !deitado(c.ombro, c[ponta])) {
        fase = 'parado';
        return { n, seg, ok: false, aviso: 'Entre na posição do exercício', fim: false };
      }

      let aviso = '';
      if (R.linha && persiste('linha', angulo(c.ombro, c.quadril, c[ponta]) < R.linha, t))
        aviso = R.dicaLinha;
      if (R.tempo) {
        const alinhado = angulo(c.ombro, c.quadril, c[ponta]) >= R.linha;
        if (alinhado) seg += dt / 1000;
        return { n, seg, ok: alinhado, aviso, fim: false };
      }

      let medida = angulo(...MEDIDAS[R.med].map(x => c[x]));
      if (R.doisLados) {
        const outro = lados[0] === c ? lados[1] : lados[0];
        if (visivel(outro, precisa) >= 0.5)
          medida = Math.min(medida, angulo(...MEDIDAS[R.med].map(x => outro[x])));
      }
      ang = ang === null ? medida : ang + (medida - ang) * 0.5;
      // Desenvolvimento só conta com a mão acima do cotovelo, para não valer braço solto ao lado do corpo.
      if (R.acima && c.punho.y >= c.cotovelo.y) {
        fase = 'parado';
        return { n, seg, ok: false, aviso: 'Comece com as mãos na altura dos ombros', fim: false };
      }

      if (R.tronco && persiste('tronco', inclinacao(c.quadril, c.ombro) > R.tronco, t))
        aviso ||= R.dicaTronco;
      if (
        R.joelhoMin &&
        persiste('joelho', angulo(c.quadril, c.joelho, c.tornozelo) < R.joelhoMin, t)
      )
        aviso ||= R.dicaJoelho;

      const p = (ang - R.de) / (R.ate - R.de); // 0 na posição inicial, 1 na posição final
      let fim = false,
        curto = '';
      if (fase === 'parado') {
        if (p < 0.25) fase = 'pronto';
      } else if (fase === 'pronto') {
        if (p > 0.4) {
          fase = 'indo';
          pico = p;
          inicio = t;
        }
      } else {
        pico = Math.max(pico, p);
        if (p < 0.25) {
          if (pico >= 1 && t - inicio >= 600) {
            n++;
            fim = true;
          } else if (pico >= 0.6 && pico < 1) curto = R.curto;
          fase = 'pronto';
        }
      }
      return { n, seg, ok: true, aviso: curto || aviso, fim };
    }
    return { quadro, zerar };
  }

  raiz.Contagem = { criar, angulo, REGRAS };
})(typeof window === 'undefined' ? globalThis : window);
