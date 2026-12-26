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
  const MEDIDAS: Record<string, string[]> = {
    joelho: ['quadril', 'joelho', 'tornozelo'],
    cotovelo: ['ombro', 'cotovelo', 'punho'],
    quadril: ['ombro', 'quadril', 'joelho'],
    braco: ['quadril', 'ombro', 'cotovelo'],
  };

  // Avisos de postura. Só o que dá para ver numa imagem de duas dimensões.
  const troncoMax = (lim: number, dica: string) => ({ tipo: 'troncoMax', lim, dica });
  const troncoMin = (lim: number, dica: string) => ({ tipo: 'troncoMin', lim, dica });
  const anguloMin = (med: string, lim: number, dica: string) => ({ tipo: 'min', med, lim, dica });
  const anguloMax = (med: string, lim: number, dica: string) => ({ tipo: 'max', med, lim, dica });
  // Sentado: só vale inclinar para o lado contrário dos joelhos (para trás).
  const troncoAtras = (lim: number, dica: string) => ({ tipo: 'troncoAtras', lim, dica });
  const coxa = (lim: number, dica: string) => ({ tipo: 'coxa', lim, dica });
  const linha = (lim: number) => ({ tipo: 'linha', lim });

  // de: ângulo na posição inicial; ate: ângulo que completa a repetição.
  const rep = (
    med: string,
    de: number,
    ate: number,
    curto: string,
    confere: string,
    extra?: Partial<RegraCamera>,
  ) => ({
    med,
    de,
    ate,
    curto,
    confere,
    avisos: [],
    ...extra,
  });
  const tempo = (
    confere: string,
    avisos: { tipo: string; lim: number }[] | { tipo: string; lim: number; dica: string }[],
    extra: { deitado: string } | { joelhos: number[]; fora: string },
  ) => ({
    tempo: true,
    confere,
    avisos,
    ...extra,
  });

  const agacha = (
    extra?:
      { perna: string } | { perna: string; avisos: { tipo: string; lim: number; dica: string }[] },
  ) =>
    rep('joelho', 170, 110, 'Desça um pouco mais', 'a descida e a inclinação do tronco', {
      avisos: [troncoMax(55, 'Levante o peito')],
      ...extra,
    });
  const flexao = (ate: number, extra: { deitado: string } | { inclinado: number }) =>
    rep(
      'cotovelo',
      165,
      ate,
      'Desça o peito um pouco mais',
      'a descida e o alinhamento do quadril',
      { avisos: [linha(150)], ...extra },
    );
  const puxa = (confere: string, avisos: { tipo: string; lim: number; dica: string }[]) =>
    rep('cotovelo', 160, 95, 'Puxe até o cotovelo passar do tronco', confere, { avisos });
  const sentado = puxa('o quanto você puxa e o balanço do tronco', [
    troncoAtras(35, 'Não jogue o tronco para trás'),
  ]);
  const ponte = rep('quadril', 130, 163, 'Suba mais o quadril', 'a altura do quadril');
  const dobradica = (joelho: number) =>
    rep(
      'quadril',
      170,
      115,
      'Leve o quadril mais para trás',
      'o quanto o quadril vai para trás e os joelhos',
      { avisos: [anguloMin('joelho', joelho, 'Dobre menos os joelhos')] },
    );
  const prancha = (extra?: { deitado: string }) =>
    tempo('o alinhamento do quadril', [linha(155)], { deitado: 'tornozelo', ...extra });

  const REGRAS: Record<string, RegraCamera> = {
    agachamento: agacha(),
    goblet: agacha(),
    cadeira: agacha(),
    afundo: agacha({ perna: 'dobrada' }),
    agachaafastado: agacha({
      perna: 'dobrada',
      avisos: [troncoMax(30, 'Mantenha o tronco reto')],
    }),
    agachaparede: tempo(
      'a altura do agachamento e as costas retas',
      [troncoMax(20, 'Encoste as costas na parede'), anguloMin('joelho', 75, 'Suba um pouco')],
      { joelhos: [60, 145], fora: 'Desça até dobrar os joelhos' },
    ),
    flexao: flexao(100, { deitado: 'tornozelo' }),
    joelhos: flexao(100, { deitado: 'joelho' }),
    parede: flexao(110, { inclinado: 8 }),
    flexaoinclinada: flexao(105, { inclinado: 20 }),
    supino: rep('cotovelo', 160, 95, 'Desça o peso um pouco mais', 'o quanto os braços descem'),
    supinochao: rep(
      'cotovelo',
      165,
      105,
      'Desça até os braços encostarem no chão',
      'o quanto os braços descem',
      { deitado: 'quadril' },
    ),
    mergulho: rep(
      'cotovelo',
      165,
      110,
      'Dobre um pouco mais os cotovelos',
      'a descida, sem exagero',
      { avisos: [anguloMin('cotovelo', 70, 'Não desça tanto')] },
    ),
    rosca: rep(
      'cotovelo',
      165,
      65,
      'Suba até perto dos ombros',
      'a subida, o cotovelo junto do corpo e o balanço',
      {
        avisos: [
          troncoMax(15, 'Não balance o tronco'),
          anguloMax('braco', 40, 'Mantenha o cotovelo junto do corpo'),
        ],
      },
    ),
    triceps: rep(
      'cotovelo',
      165,
      75,
      'Desça mais o peso atrás da cabeça',
      'a descida e a posição dos cotovelos',
      {
        cotoveloAcima: true,
        avisos: [
          anguloMin('braco', 140, 'Aponte o cotovelo para o teto'),
          troncoMax(15, 'Não arqueie as costas'),
        ],
      },
    ),
    elevacaofrontal: rep(
      'braco',
      15,
      75,
      'Suba até a altura dos ombros',
      'a altura dos braços, os cotovelos e o balanço',
      {
        avisos: [
          anguloMax('braco', 115, 'Pare na altura dos ombros'),
          anguloMin('cotovelo', 135, 'Estique um pouco mais os braços'),
          troncoMax(15, 'Não jogue o corpo'),
        ],
      },
    ),
    remada: puxa('o quanto você puxa e a inclinação do tronco', [
      troncoMin(30, 'Incline mais o tronco'),
    ]),
    remadaunilateral: puxa('o quanto você puxa e a inclinação do tronco', [
      troncoMin(40, 'Mantenha o tronco inclinado'),
    ]),
    remadabaixa: sentado,
    puxada: sentado,
    pullover: rep(
      'braco',
      95,
      155,
      'Leve os pesos um pouco mais para trás',
      'o caminho dos braços e os cotovelos',
      {
        deitado: 'quadril',
        avisos: [anguloMin('cotovelo', 130, 'Mantenha os braços quase retos')],
      },
    ),
    ponte,
    ponte1: ponte,
    pelvica: ponte,
    terra: dobradica(115),
    bomdia: dobradica(130),
    coice: rep(
      'quadril',
      100,
      160,
      'Suba um pouco mais a perna',
      'a altura da perna do lado da câmera',
      { perna: 'estendida', deitado: 'quadril' },
    ),
    flexajoelho: rep(
      'joelho',
      170,
      80,
      'Leve o calcanhar mais alto',
      'a subida do pé e o joelho apontado para baixo',
      {
        perna: 'dobrada',
        avisos: [coxa(30, 'Mantenha o joelho apontado para baixo')],
      },
    ),
    extensaojoelho: rep(
      'joelho',
      95,
      160,
      'Estique mais a perna',
      'o quanto a perna estica e as costas',
      {
        perna: 'estendida',
        avisos: [troncoMax(20, 'Sente com as costas retas')],
      },
    ),
    desenvolvimento: rep(
      'cotovelo',
      85,
      155,
      'Estique mais os braços',
      'a subida dos braços e o tronco',
      {
        maoAcima: true,
        frente: true,
        avisos: [troncoMax(20, 'Não incline as costas')],
      },
    ),
    anjoparede: rep('braco', 60, 140, 'Suba um pouco mais os braços', 'a altura dos braços', {
      frente: true,
    }),
    prancha: prancha(),
    pranchaj: prancha({ deitado: 'joelho' }),
    pranchaalta: prancha(),
  };

  const angulo = (a: Junta, b: Junta, c: Junta) => {
    const d =
      (Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180) /
      Math.PI;
    return d > 180 ? 360 - d : d;
  };
  // Inclinação em relação à vertical (0 = em pé) do segmento de baixo para cima.
  const inclinacao = (baixo: Junta, cima: Junta) =>
    (Math.atan2(Math.abs(cima.x - baixo.x), baixo.y - cima.y) * 180) / Math.PI;
  const deitado = (a: Junta, b: Junta) => Math.abs(a.y - b.y) <= Math.abs(a.x - b.x);

  const corpo = (pts: PontoCorpo[], lado: number, prop: number) =>
    Object.fromEntries(
      Object.entries(PONTOS).map(([nome, i]) => {
        const p = pts[i[lado]];
        return [nome, { x: p.x * prop, y: p.y, v: p.visibility ?? 1 }];
      }),
    );
  const visivel = (c: Record<string, Junta>, nomes: (string | number)[] | string[]) =>
    Math.min(...nomes.map(n => c[n].v));

  // Devolve a dica quando o aviso está valendo, ou '' quando está tudo certo ou não dá para ver.
  function conferir(a: AvisoPostura, c: Record<string, Junta>, ponta: string | number) {
    const ve = (...n: (string | number)[]) => visivel(c, n) >= 0.6;
    if (a.tipo === 'troncoMax' || a.tipo === 'troncoMin') {
      if (!ve('ombro', 'quadril')) return '';
      const i = inclinacao(c.quadril, c.ombro);
      return (a.tipo === 'troncoMax' ? i > a.lim : i < a.lim) ? a.dica! : '';
    }
    if (a.tipo === 'troncoAtras') {
      if (!ve('ombro', 'quadril', 'joelho')) return '';
      const atras = (c.ombro.x - c.quadril.x) * (c.joelho.x - c.quadril.x) < 0;
      return atras && inclinacao(c.quadril, c.ombro) > a.lim ? a.dica! : '';
    }
    if (a.tipo === 'coxa') {
      return ve('quadril', 'joelho') && inclinacao(c.joelho, c.quadril) > a.lim ? a.dica! : '';
    }
    if (a.tipo === 'linha') {
      if (!ve('ombro', 'quadril', ponta)) return '';
      const o = c.ombro,
        q = c.quadril,
        p = c[ponta];
      if (angulo(o, q, p) >= a.lim || Math.abs(p.x - o.x) < 1e-6) return '';
      // Altura que o quadril teria na reta entre o ombro e o pé. Na imagem, y cresce para baixo.
      const reta = o.y + ((p.y - o.y) * (q.x - o.x)) / (p.x - o.x);
      return q.y > reta ? 'Suba o quadril' : 'Baixe o quadril';
    }
    const n = MEDIDAS[a.med!];
    if (!ve(...n)) return '';
    const g = angulo(...(n.map(x => c[x]) as [Junta, Junta, Junta]));
    return (a.tipo === 'min' ? g < a.lim : g > a.lim) ? a.dica! : '';
  }

  function criar(id: string) {
    const R = REGRAS[id];
    if (!R) return null;
    let n: number,
      seg: number,
      ang: number | null,
      fase: string,
      pico: number,
      inicio: number,
      ultimo: number | null,
      avisoDesde: Record<string, number>;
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
    const persiste = (chave: string | number, ruim: boolean, t: number) => {
      if (!ruim) {
        delete avisoDesde[chave];
        return false;
      }
      avisoDesde[chave] ??= t;
      return t - avisoDesde[chave] >= 500;
    };

    // pts: 33 pontos normalizados (0 a 1); t em milissegundos; prop = largura / altura da imagem.
    function quadro(pts: PontoCorpo[] | undefined, t: number, prop = 1): QuadroCamera {
      const nada = (aviso: string): QuadroCamera => ({ n, seg, ok: false, aviso, fim: false });
      const fora = (motivo: string) => {
        if (ultimo !== null && t - ultimo > 1000) {
          fase = 'parado';
          ang = null;
        }
        ultimo ??= t;
        avisoDesde = {};
        return nada(motivo);
      };
      if (!pts || pts.length < 29) return fora('Apareça por inteiro na câmera');
      const lados = [corpo(pts, 0, prop), corpo(pts, 1, prop)];
      const ponta = R.deitado || 'tornozelo';
      const precisa = [...(R.tempo ? [] : MEDIDAS[R.med!])];
      if (R.tempo) precisa.push('ombro', 'quadril', R.joelhos ? 'joelho' : ponta);
      if (R.joelhos) precisa.push('tornozelo');
      if (R.deitado || R.inclinado) precisa.push('ombro', ponta);
      const c = visivel(lados[0], precisa) >= visivel(lados[1], precisa) ? lados[0] : lados[1];
      if (visivel(c, precisa) < 0.5) return fora('Apareça por inteiro na câmera');
      // Depois de sumir por mais de 1 s, o primeiro quadro não soma tempo nem continua a repetição.
      const sumiu = ultimo !== null && t - ultimo > 1000;
      if (sumiu) {
        fase = 'parado';
        ang = null;
      }
      const dt = ultimo === null || sumiu ? 0 : Math.min(t - ultimo, 200);
      ultimo = t;

      const tronco = Math.hypot(c.ombro.x - c.quadril.x, c.ombro.y - c.quadril.y);
      const largura = Math.abs(lados[0].ombro.x - lados[1].ombro.x);
      if (!R.frente && largura > tronco * 0.55) return nada('Fique de lado para a câmera');
      const emPosicao =
        (!R.deitado || deitado(c.ombro, c[ponta])) &&
        (!R.inclinado || inclinacao(c[ponta], c.ombro) >= R.inclinado);
      if (!emPosicao) {
        fase = 'parado';
        avisoDesde = {};
        return nada('Entre na posição do exercício');
      }

      const avisar = () => {
        let dica = '';
        R.avisos.forEach((a, i) => {
          const texto = conferir(a, c, ponta);
          if (persiste(i, !!texto, t)) dica ||= texto;
        });
        return dica;
      };

      if (R.tempo) {
        if (R.joelhos) {
          const j = angulo(c.quadril, c.joelho, c.tornozelo);
          if (j > R.joelhos[1]) return nada(R.fora!);
        }
        // O relógio só para junto com o aviso na tela, nunca sem explicação.
        const dica = avisar();
        if (!dica) seg += dt / 1000;
        return { n, seg, ok: !dica, aviso: dica, fim: false };
      }

      const nomes = MEDIDAS[R.med!];
      const medir = (lado: Record<string, Junta>) =>
        angulo(...(nomes.map(x => lado[x]) as [Junta, Junta, Junta]));
      let medida = medir(c);
      if (R.perna) {
        const outro = lados[0] === c ? lados[1] : lados[0];
        if (visivel(outro, nomes) >= 0.5) {
          medida = (R.perna === 'dobrada' ? Math.min : Math.max)(medida, medir(outro));
        }
      }
      ang = ang === null ? medida : ang + (medida - ang) * 0.5;
      // Desenvolvimento e tríceps só contam na posição certa do braço.
      if (R.maoAcima && c.punho.y >= c.cotovelo.y) {
        fase = 'parado';
        return nada('Comece com as mãos na altura dos ombros');
      }
      if (R.cotoveloAcima && c.cotovelo.y >= c.ombro.y) {
        fase = 'parado';
        return nada('Levante os cotovelos acima dos ombros');
      }

      const aviso = avisar();
      const p = (ang - R.de!) / (R.ate! - R.de!); // 0 na posição inicial, 1 na posição final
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
          } else if (pico >= 0.6 && pico < 1) curto = R.curto!;
          fase = 'pronto';
        }
      }
      return { n, seg, ok: true, aviso: curto || aviso, fim };
    }
    return { quadro, zerar };
  }

  // Frase para a tela: o que a câmera confere neste exercício e o que ela não enxerga.
  const nota = (id: string) =>
    REGRAS[id]
      ? `A câmera confere ${REGRAS[id].confere}. Ela não vê costas curvadas nem joelho para dentro.`
      : 'A câmera não confere bem este exercício. Siga as instruções e o boneco.';

  raiz.Contagem = { criar, angulo, nota, REGRAS };
})(typeof window === 'undefined' ? globalThis : window);
