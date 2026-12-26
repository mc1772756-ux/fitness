/* Encosta a pele do boneco no chão, nos bancos e na parede, e fecha as mãos nos pesos. */
B3D.contato = (() => {
  const { V, M } = B3D;
  const DEDOS = ['index', 'middle', 'ring', 'pinky'];
  const DA_MAO = /^(hand|thumb|index|middle|ring|pinky)/;
  const NO_ALTO = ['chair', 'bench', 'stool', 'low', 'press'];
  /* face da parede e quanto o encaixe aceita mover */
  const PAREDE = 7,
    ALCANCE = 1.7;

  /* escolhe, uma vez por corpo, os vértices que podem encostar em alguma coisa */
  function preparar(nomes, d) {
    const g = { tudo: [], tronco: [], pe_l: [], pe_r: [], mao_l: [], mao_r: [], solto: [] };
    for (let i = 0; i < d.peca.length; i++) {
      let dono = 0;
      for (let k = 1; k < 4; k++) if (d.peso[4 * i + k] > d.peso[4 * i + dono]) dono = k;
      const nome = nomes[d.osso[4 * i + dono]];
      const lado = nome.slice(-1);
      if (d.peca[i] == 2) continue;
      if (d.peca[i] == 5) g[`pe_${lado}`].push(i);
      else if (DA_MAO.test(nome)) g[`mao_${lado}`].push(i);
      else if (i % 3 == 0) {
        g.solto.push(i);
        if (/^(pelvis|spine|thigh|clavicle|breast|neck|head)/.test(nome)) g.tronco.push(i);
      }
    }
    g.tudo = [...g.solto, ...g.pe_l, ...g.pe_r, ...g.mao_l, ...g.mao_r];
    return { d, g };
  }

  /* posição atual dos vértices pedidos */
  function pele(c, { d }, lista) {
    const ossos = new Map();
    const osso = i => {
      let o = ossos.get(i);
      if (o) return o;
      const b = c.ossos[i];
      c.resolver(b.n);
      const r = c.r[b.n];
      o = [r, V.soma(V.sub(c.h[b.n], M.em(r, b.a)), c.mudou)];
      ossos.set(i, o);
      return o;
    };
    return lista.map(v => {
      const x = d.pos[3 * v],
        y = d.pos[3 * v + 1],
        z = d.pos[3 * v + 2];
      const p = [0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const w = d.peso[4 * v + k] / 255;
        if (!w) continue;
        const [r, t] = osso(d.osso[4 * v + k]);
        for (let j = 0; j < 3; j++) p[j] += w * (r[0][j] * x + r[1][j] * y + r[2][j] * z + t[j]);
      }
      return p;
    });
  }

  const baixo = pts => pts.reduce((m, p) => Math.min(m, p[1]), Infinity);

  /* bancos e degraus do exercício, lidos das mesmas medidas do desenho */
  function bancos(art) {
    const lista = [];
    const nada = () => {};
    aparelhos(art.e, {
      barra: nada,
      par: nada,
      placa: nada,
      banco: (x1, x2, y) => {
        const { S } = B3D.mov;
        lista.push({ de: (x1 - 100) * S, ate: (x2 - 100) * S, topo: (141.5 - y) * S + 0.27 });
      },
      G: '',
      K: '',
      tela: () => [0, 0, 0],
      se: 0,
      por: nada,
      l1: art.l1,
      maos: [
        [0, 0, 0],
        [0, 0, 0],
      ],
      m3: () => [0, 0, 0],
      PR: '',
    });
    return lista;
  }

  /* altura do apoio embaixo de um conjunto de pontos (chão ou banco) */
  function apoio(lista, pts) {
    const z = pts.reduce((s, p) => s + p[2], 0) / (pts.length || 1);
    const y = baixo(pts);
    let topo = 0;
    for (const b of lista)
      if (z > b.de - 0.3 && z < b.ate + 0.3 && b.topo < y + 1 && b.topo > topo) topo = b.topo;
    return topo;
  }

  /* move a ponta de um braço ou perna, mantendo o joelho ou cotovelo do mesmo lado */
  function mover(c, ossos, delta, sinal) {
    const [cima, meio, fim] = ossos;
    const a = c.inicio(cima),
      b = c.onde(meio),
      p = c.onde(fim);
    const j = V.sub(b, c.mudou),
      ponta = V.sub(p, c.mudou);
    const u = V.uni(V.sub(ponta, a));
    const fora = V.sub(V.sub(j, a), V.vezes(u, V.ponto(V.sub(j, a), u)));
    c.alcancar(cima, meio, fim, V.soma(ponta, delta), lado(c, u, fora, sinal), sinal);
  }

  /* para onde a junta pode dobrar. Com o braço ou a perna quase retos, a posição atual não diz
     nada (e podia mandar o joelho para trás): vale a anatomia, pelo eixo do quadril */
  function lado(c, u, fora, sinal) {
    const eixo = M.em(c.r.pelvis, [1, 0, 0]);
    const certo = V.vezes(V.uni(V.cruz(u, eixo)), sinal);
    if (sinal > 0) return V.ponto(fora, certo) > 0 ? V.soma(fora, V.vezes(certo, 0.3)) : certo;
    return V.tam(fora) > 0.3 ? fora : V.soma(fora, V.vezes(certo, 0.3));
  }
  const perna = s => [`thigh_${s}`, `calf_${s}`, `foot_${s}`];
  const braco = s => [`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`];

  /* direção dos dedos, através da mão e para dentro da palma, no repouso */
  function palma(c, s) {
    const ini = n => c.por[`${n}_${s}`].a;
    const ao = V.uni(V.sub(ini('middle_01'), ini('hand')));
    const atraves = V.sub(ini('index_01'), ini('pinky_01'));
    let n = V.uni(V.cruz(ao, atraves));
    if (V.ponto(n, V.sub(ini('thumb_02'), ini('hand'))) < 0) n = V.vezes(n, -1);
    return { ao, atraves: V.uni(atraves), n };
  }

  /* rotação que leva a direção `de` até `para` */
  function virar(de, para) {
    const eixo = V.cruz(de, para);
    const s = V.tam(eixo);
    if (s < 1e-6) return M.um;
    return M.eixo(V.uni(eixo), Math.atan2(s, V.ponto(de, para)));
  }

  /* 'reto' para apoiar, 'fecha' para segurar */
  function dedos(c, s, jeito) {
    const { ao, n } = palma(c, s);
    c.resolver(`hand_${s}`);
    const mao = c.r[`hand_${s}`];
    c.girar(`hand_${s}`, mao);
    const a = M.em(mao, ao),
      dentro = M.em(mao, n);
    const angulos = jeito == 'fecha' ? [1.0, 2.2, 3.0] : [0, 0, 0];
    for (const dedo of DEDOS)
      angulos.forEach((g, i) => {
        const nome = `${dedo}_0${i + 1}_${s}`;
        const alvo = V.soma(V.vezes(a, Math.cos(g)), V.vezes(dentro, Math.sin(g)));
        const atual = V.uni(M.em(mao, c.dir(nome)));
        c.girar(nome, M.vezes(virar(atual, alvo), mao));
      });
    if (jeito != 'fecha') return;
    for (const i of [2, 3]) {
      const nome = `thumb_0${i}_${s}`;
      const atual = V.uni(M.em(mao, c.dir(nome)));
      const alvo = V.uni(V.soma(atual, V.vezes(dentro, i == 2 ? 0.5 : 1.1)));
      c.girar(nome, M.vezes(virar(atual, alvo), mao));
    }
  }

  /* onde o peso fica dentro da mão fechada, e a direção do cabo */
  function pegada(c, s) {
    const { atraves, n } = palma(c, s);
    c.resolver(`hand_${s}`);
    const r = c.r[`hand_${s}`];
    const junta = c.onde(`middle_01_${s}`);
    return { centro: V.soma(junta, V.vezes(M.em(r, n), 0.27)), eixo: M.em(r, atraves) };
  }

  const segura = (art, id) => art.e.w || art.e.cable || id == 'bicicleta' || id == 'legpress';
  const presa = (art, s) => (s == 'r' ? art.e.hand : art.e.hand2);

  /* corpo inteiro: deitado ou em pé, o ponto mais baixo encosta no apoio */
  /* 1 até `cheio`, 0 a partir de `nada`, sem degrau entre um quadro e outro */
  const peso = (v, cheio, nada) => Math.min(1, Math.max(0, (nada - v) / (nada - cheio)));

  /* quanto o tronco precisa subir ou descer para sentar no banco, e quanto isso vale agora */
  function noBanco(c, k, lista) {
    const tronco = pele(c, k, k.g.tronco);
    let melhor = { dy: 0, vale: 0 };
    for (const b of lista) {
      const perto = tronco.filter(p => p[2] > b.de && p[2] < b.ate);
      if (!perto.length) continue;
      const dy = b.topo - baixo(perto);
      const vale = peso(Math.abs(dy), 0.7, 2.2) * Math.min(1, perto.length / 40);
      if (vale > melhor.vale) melhor = { dy, vale };
    }
    return melhor;
  }

  function assentar(c, k, art, id, lista) {
    const { dy, vale } = lista.length ? noBanco(c, k, lista) : { dy: 0, vale: 0 };
    let sobe = dy * vale;
    /* sem banco embaixo, quem está em pé encosta no chão */
    const fora = id == 'bicicleta' || art.e.prop == 'press' || art.e.alto;
    if (!fora && vale < 1) {
      const joelho = (art.p.pin || art.e.pin)[0] == 'k';
      /* de joelhos, o apoio são joelhos e antebraços; mãos e pés se ajustam depois */
      const pts = pele(c, k, joelho ? k.g.solto : k.g.tudo);
      const y = baixo(pts);
      const limite = NO_ALTO.includes(art.e.prop) ? 1.3 : 2.5;
      sobe += -y * peso(Math.abs(y), limite * 0.6, limite) * (1 - vale);
    }
    c.mudou[1] += sobe;
  }

  /* leva a mão ou o pé ao apoio. O quanto vale é medido uma vez só, antes de mexer: assim quem
     está chegando perto se aproxima aos poucos, sem pular de um quadro para o outro */
  function encostar(c, k, lista, pontos, ossos, sinal, quanto) {
    const altura = () => {
      const pts = pele(c, k, pontos);
      return baixo(pts) - apoio(lista, pts);
    };
    let h = altura();
    if (h < -ALCANCE) return;
    const sobra = h < 0 ? 0 : h * (1 - quanto(h));
    for (let volta = 0; volta < 2; volta++) {
      if (Math.abs(h - sobra) < 0.03) break;
      mover(c, ossos, [0, sobra - h, 0], sinal);
      h = altura();
    }
  }

  function pes(c, k, art, lista) {
    for (const s of ['l', 'r']) {
      const fixo = (s == 'r' ? art.p.foot || art.e.foot : art.p.foot2 || art.e.foot2) || null;
      /* pé no ar só desce se estiver quase no apoio, ou preso num ponto do chão */
      const limite = fixo && fixo[1] >= 130 ? ALCANCE : 0.7;
      encostar(c, k, lista, k.g[`pe_${s}`], perna(s), 1, h => peso(h, limite * 0.4, limite));
    }
  }

  /* mão presa num banco ou mesa: palma para baixo, inteira em cima do tampo */
  function sobreBanco(c, art, s, lista) {
    const q = B3D.mov.ponto(presa(art, s));
    const b = lista.find(
      b => q[2] > b.de - 0.6 && q[2] < b.ate + 0.6 && Math.abs(q[1] - b.topo) < 1.5,
    );
    if (!b || b.topo < 1) return;
    const k = s == 'l' ? 1 : -1;
    const { atraves } = palma(c, s);
    const nome = `hand_${s}`;
    c.girar(nome, M.mirar(c.dir(nome), atraves, [0, -0.04, 1], [-k, 0, 0]));
    dedos(c, s, 'reto');
    const p = c.onde(nome);
    const z = Math.min(Math.max(p[2], b.de + 0.1), b.ate - 0.9);
    mover(c, braco(s), [k * 1.15 - p[0], b.topo + 0.3 - p[1], z - p[2]], -1);
  }

  function maos(c, k, art, id, lista) {
    for (const s of ['l', 'r']) {
      const alvo = presa(art, s);
      if (art.e.prop == 'wall' && alvo) {
        for (let volta = 0; volta < 2; volta++) {
          const z = Math.max(...pele(c, k, k.g[`mao_${s}`]).map(p => p[2]));
          mover(c, braco(s), [0, 0, PAREDE - z], -1);
        }
        continue;
      }
      if (segura(art, id) && !alvo) continue;
      if (alvo) sobreBanco(c, art, s, lista);
      let quanto = h => peso(h, 0.2, 0.35);
      if (alvo) quanto = h => peso(h, ALCANCE * 0.75, ALCANCE);
      else if (art.e.prop == 'mat') {
        /* se a mão está no chão ou no ar vem do desenho, que muda aos poucos */
        const mao = (s == 'r' ? art.a1 : art.a2)[1];
        const noChao = peso((141.5 - mao[1]) * B3D.mov.S, 1.6, 3);
        quanto = () => noChao;
      }
      encostar(c, k, lista, k.g[`mao_${s}`], braco(s), -1, quanto);
    }
  }

  /* quanto falta para o braço chegar ao ponto preso */
  function falta(c, art, s) {
    const [cima, meio, fim] = braco(s);
    const { ponto } = B3D.mov;
    const q = ponto(presa(art, s));
    const k = s == 'l' ? 1 : -1;
    const alvo = [k * (q[1] < 1.8 ? 2.2 : 2.1), Math.max(q[1], 0.55), q[2]];
    const ombro = V.soma(c.inicio(cima), c.mudou);
    const braco3d = V.tam(c.dir(cima, meio)) + V.tam(c.dir(meio, fim));
    return V.tam(V.sub(alvo, ombro)) - braco3d * 0.995;
  }

  /* se a mão não alcança o apoio, o tronco se inclina um pouco até ela */
  function inclinar(c, art, mas) {
    const lados = ['l', 'r'].filter(s => presa(art, s));
    if (!lados.length || art.e.prop == 'wall') return;
    const pior = () => Math.max(...lados.map(s => falta(c, art, s)));
    let mexeu = false;
    for (let volta = 0; volta < 8; volta++) {
      const antes = pior();
      if (antes < 0.05) break;
      const r = c.r.pelvis;
      const passo = Math.min(antes / 6, 0.09);
      const tenta = g => {
        c.girar('pelvis', M.vezes(M.x(g), r));
        return pior();
      };
      const [frente, tras] = [tenta(passo), tenta(-passo)];
      tenta(frente < tras ? passo : -passo);
      if (pior() >= antes) {
        c.girar('pelvis', r);
        break;
      }
      mexeu = true;
    }
    if (mexeu) B3D.mov.refazer(c, art, mas);
  }

  /* chamado depois de mov.posar; devolve as pegadas das duas mãos */
  function ajustar(c, k, art, id, mas) {
    const lista = bancos(art);
    const antes = c.mudou[1];
    assentar(c, k, art, id, lista);
    if (c.mudou[1] !== antes) B3D.mov.refazer(c, art, mas);
    inclinar(c, art, mas);
    for (const s of ['l', 'r']) {
      const alvo = presa(art, s);
      const noApoio = alvo || (art.e.prop == 'mat' && !art.e.w);
      if (segura(art, id) && !(alvo && art.e.w)) dedos(c, s, 'fecha');
      else if (noApoio) dedos(c, s, 'reto');
    }
    pes(c, k, art, lista);
    maos(c, k, art, id, lista);
    return ['r', 'l'].map(s => ({ ...pegada(c, s), presa: !!presa(art, s) }));
  }

  return { preparar, pele, ajustar };
})();
