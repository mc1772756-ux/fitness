/* Acessórios do modo jogo no 3D: faixa, boné, munhequeiras, meias altas e medalha. */
B3D.enfeites = (() => {
  const { V } = B3D;
  const TODOS = ['cabeca', 'pulso', 'meia', 'peito'];

  /* pontos do corpo em repouso onde cada acessório se prende */
  function preparar(ossos: Osso3D[], pos: Float32Array, olho: number) {
    const de = (n: string) => ossos.find(o => o.n == n)!.a;
    const entre = (a: number[], b: number[], t: number) => V.soma(a, V.vezes(V.sub(b, a), t));
    const trecho = (cima: string, baixo: string, t0: number, t1: number) =>
      ['l', 'r'].map(s => [
        entre(de(`${cima}_${s}`), de(`${baixo}_${s}`), t0),
        entre(de(`${cima}_${s}`), de(`${baixo}_${s}`), t1),
      ]);
    /* frente do peito e topo da cabeça, medidos na própria malha */
    const altura = de('spine_03')[1] + 0.5;
    let peito = 0,
      topo = 0,
      testa = 0;
    for (let i = 0; i < pos.length; i += 3) {
      const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
      if (Math.abs(x) < 0.3 && Math.abs(y - altura) < 0.2) peito = Math.max(peito, z);
      if (Math.abs(x) < 0.3) topo = Math.max(topo, y);
      if (Math.abs(x) < 0.3 && Math.abs(y - olho - 0.45) < 0.08) testa = Math.max(testa, z);
    }
    return {
      olho,
      altura,
      peito,
      testa,
      topo,
      pulso: trecho('lowerarm', 'hand', 0.74, 0.96),
      meia: trecho('calf', 'foot', 0.55, 0.97),
      cabeca: ossos.findIndex(o => o.n == 'head'),
      torax: ossos.findIndex(o => o.n == 'spine_03'),
    };
  }

  /* triângulos soltos, com as normais para a frente ou para cima */
  function leque(
    centro: number[],
    borda: number[][],
    normal: number[],
  ): { pos: number[]; nor: number[] } {
    const pos = [];
    for (let i = 1; i < borda.length; i++) pos.push(...centro, ...borda[i - 1], ...borda[i]);
    return {
      pos,
      nor: Array(pos.length / 3)
        .fill(normal)
        .flat(),
    };
  }

  /* cores para a pintura da pele e do cabelo; `usando` vem do guarda-roupa */
  function pintar(
    gl: WebGL2RenderingContext,
    u: (nome: string) => WebGLUniformLocation | null,
    e: EnfeitesCorpo,
    usando: Record<string, Roupa>,
    rgb: CorRgb,
  ) {
    for (const parte of TODOS) {
      const item = usando[parte];
      const cor = item ? rgb(item[4]) : [0, 0, 0];
      gl.uniform4f(
        u(`e_${parte}`),
        ...(cor as [number, number, number]),
        item ? (item[0] == 'bone' ? 2 : 1) : 0,
      );
    }
    const trechos = [...e.pulso, ...e.meia];
    gl.uniform3fv(
      u('trechoA'),
      trechos.flatMap(t => t[0]),
    );
    gl.uniform3fv(
      u('trechoB'),
      trechos.flatMap(t => t[1]),
    );
  }

  /* aba do boné e medalha: peças pequenas presas a um osso */
  function pecas(e: EnfeitesCorpo, usando: Record<string, Roupa>, rgb: CorRgb) {
    const lista = [];
    if (usando.cabeca?.[0] == 'bone') {
      const y = e.olho + 0.5;
      const borda = Array.from({ length: 13 }, (_, i) => {
        const t = (i / 12 - 0.5) * 2.2;
        return [0.66 * Math.sin(t), y - 0.08 * Math.cos(t), e.testa - 0.35 + 0.85 * Math.cos(t)];
      });
      const centro = [0, y + 0.04, e.testa - 0.3];
      lista.push({
        ...leque(centro, borda, [0, 1, 0.1]),
        cor: rgb(usando.cabeca[4]),
        osso: e.cabeca,
      });
    }
    if (usando.peito) {
      const z = e.peito + 0.07,
        y = e.altura - 0.25;
      const roda = Array.from({ length: 17 }, (_, i) => {
        const t = (i * Math.PI) / 8;
        return [0.19 * Math.cos(t), y + 0.19 * Math.sin(t), z];
      });
      const fita = [
        [-0.34, y + 0.9, z - 0.12],
        [-0.2, y + 0.92, z - 0.12],
        [0, y + 0.14, z - 0.01],
        [0.2, y + 0.92, z - 0.12],
        [0.34, y + 0.9, z - 0.12],
      ];
      lista.push({
        ...leque([0, y, z], roda, [0, 0, 1]),
        cor: rgb(usando.peito[4]),
        osso: e.torax,
      });
      lista.push({
        ...leque([0, y, z - 0.01], fita, [0, 0, 1]),
        cor: rgb('#e8432e'),
        osso: e.torax,
      });
    }
    return lista;
  }

  return { preparar, pintar, pecas };
})();
