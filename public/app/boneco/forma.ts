/* ---------- Boneco: geometria. Cada parte é um tubo com largura variável ---------- */
const Forma = (() => {
  const f1 = (v: number) => v.toFixed(1);
  /* caminho fechado e curvo passando pelos pontos (Catmull-Rom em Bézier) */
  function suave(p: Ponto2D[]) {
    const n = p.length;
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n],
        b = p[i],
        c = p[(i + 1) % n],
        e = p[(i + 2) % n];
      d +=
        `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ` +
        `${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ` +
        `${f1(c[0])} ${f1(c[1])}`;
    }
    return d + 'Z';
  }
  /* valor do perfil na altura u; linhas [u, frente, costas, lado] */
  function medida(perfil: PerfilTubo, u: number) {
    let i = 1;
    while (i < perfil.length - 1 && perfil[i][0] < u) i++;
    const a = perfil[i - 1],
      b = perfil[i];
    const t = clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1);
    return [1, 2, 3].map(j => lerp(a[j], b[j], t));
  }
  /* cam: {tela, co, se}. A e B em 3D. frente: [x, y] para onde a parte "olha" */
  function tubo(
    cam: CameraDesenho,
    A: Ponto3D,
    B: Ponto3D,
    perfil: PerfilTubo,
    frente?: number[],
  ): TuboDesenho {
    const { tela, co, se } = cam;
    const reta = [B[0] - A[0], B[1] - A[1]];
    const len = Math.hypot(...reta) || 1;
    const fr = frente || [reta[1] / len, -reta[0] / len];
    const eixo = (u: number) => [0, 1, 2].map(j => lerp(A[j] || 0, B[j] || 0, u));
    const a = tela(A),
      b = tela(B);
    const vx = b[0] - a[0],
      vy = b[1] - a[1],
      vl = Math.hypot(vx, vy);
    /* eixo quase apontado para a câmera: usa a vertical */
    const dir = vl > 0.5 ? [vx / vl, vy / vl] : [0, 1];
    const n = [-dir[1], dir[0]];
    const fx = fr[0] * co,
      fy = fr[1] + fr[0] * se * 0.16;
    const zx = -se,
      zy = 0.16 * co;
    function borda(u: number, sinal: number) {
      const [f, c, l] = medida(perfil, u);
      const pf = (fx * n[0] + fy * n[1]) * sinal;
      const pz = (zx * n[0] + zy * n[1]) * sinal;
      const w = Math.hypot(pf * (pf > 0 ? f : c), pz * l);
      const q = tela(eixo(u));
      return [q[0] + n[0] * w * sinal, q[1] + n[1] * w * sinal, w];
    }
    const us = perfil.map(r => r[0]);
    const u0 = us[0],
      u1 = us[us.length - 1];
    /* cap: quanto a ponta arredondada passa do fim */
    function contorno(cap = 0.6) {
      const ida = us.map(u => borda(u, 1));
      const volta = us.map(u => borda(u, -1)).reverse();
      const ponta = (u: number, s: number) => {
        const q = tela(eixo(u));
        const r = (borda(u, 1)[2] + borda(u, -1)[2]) / 2;
        return [q[0] + dir[0] * s * r * cap, q[1] + dir[1] * s * r * cap];
      };
      return suave([ponta(u0, -1), ...ida, ponta(u1, 1), ...volta]);
    }
    /* ponto da superfície: ang 0 = frente, 90 = lado de perto, 180 = costas */
    const fase = Math.atan2(co, fr[0] * se);
    const relativo = (ang: number) => {
      const r = (ang * Math.PI) / 180 - fase;
      return Math.atan2(Math.sin(r), Math.cos(r));
    };
    const vista = (ang: number) => Math.cos(relativo(ang)) * Math.hypot(co, fr[0] * se);
    function ponto(u: number, ang: number, enc = 1) {
      const lim = Math.PI / 2;
      const g = fase + clamp(relativo(ang), -lim, lim);
      const [f, c, l] = medida(perfil, u);
      const cg = Math.cos(g),
        k = cg * (cg > 0 ? f : c) * enc;
      const q = eixo(u);
      return tela([q[0] + fr[0] * k, q[1] + fr[1] * k, q[2] + Math.sin(g) * l * enc]);
    }
    /* mancha na superfície: lista [u, ang]; some se estiver toda do outro lado */
    function mancha(pts: number[][], enc = 0.96) {
      if (!pts.some(([, g]) => vista(g) > 0.12)) return '';
      return suave(pts.map(([u, g]) => ponto(u, g, enc)));
    }
    /* faixa junto a uma borda, para sombra e luz */
    function faixa(sinal: number, de: number, ate: number) {
      const meio = us.length > 3 ? us.slice(1, -1) : us;
      const em = (u: number, k: number) => {
        const e = borda(u, sinal),
          q = tela(eixo(u));
        return [lerp(q[0], e[0], k), lerp(q[1], e[1], k)];
      };
      return suave([...meio.map(u => em(u, ate)), ...meio.map(u => em(u, de)).reverse()]);
    }
    /* de qual lado vem a sombra: a luz vem de cima e da esquerda */
    const escuro = n[0] * 0.55 + n[1] * 0.83 > 0 ? 1 : -1;
    const prof = (a[2] + b[2]) / 2;
    return { contorno, ponto, mancha, faixa, vista, escuro, prof };
  }
  return { suave, tubo, f1 };
})();
