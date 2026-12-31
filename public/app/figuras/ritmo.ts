// Ritmo de cada trecho do movimento: subir contra o peso é mais vivo, descer é controlado.
const Ritmo = (() => {
  const altura = new Map<string, number[]>();
  const suave = (x: number) => x * x * (3 - 2 * x);

  /* altura do "peso" em cada pose (no desenho, y menor é mais alto) */
  function alturas(id: string, ms: number) {
    let v = altura.get(id);
    if (v) return v;
    /* enquanto mede, as poses saem no tempo exato: o ritmo não entra na conta */
    altura.set(id, (v = []));
    const lista = EX[id].k.map((_, i) => {
      const a = articular(id, i * ms);
      return (a.H[1] + a.S[1] + a.a1[1][1] + a.a2[1][1]) / 4;
    });
    v.push(...lista);
    return v;
  }

  /* quanto do caminho entre a pose i e a seguinte já foi feito, no instante t (0 a 1) */
  function trecho(id: string, ms: number, i: number, t: number) {
    const e = EX[id];
    const h = alturas(id, ms);
    const muda = h.length ? h[(i + 1) % e.k.length] - h[i] : 0;
    /* positivo: desce */
    const [de, ate, curva] =
      muda > 2 ? [0.05, 0.95, 0.5] : muda < -2 ? [0.14, 0.84, 1] : [0.1, 0.9, 1];
    const x = clamp((t - de) / (ate - de), 0, 1);
    /* exercícios com tempo próprio não param nas pontas */
    const y = e.ms ? t : x;
    return y + (suave(y) - y) * curva;
  }
  return { trecho };
})();
