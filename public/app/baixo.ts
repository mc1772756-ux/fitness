/* ---------- Baixo sintetizado no aparelho (corda dedilhada, Karplus-Strong) ---------- */
/* os botões da aba Sono usam o baixo macio */
const tocarBaixo = (() => {
  /* nota: início em s, número MIDI, duração em s */
  type NotaBaixo = [number, number, number];
  const BAIXO: Record<string, NotaBaixo[]> = {
    toque: [[0, 40, 0.65]],
    marca: [
      [0, 40, 0.2],
      [0.11, 47, 0.65],
    ],
    desmarca: [
      [0, 47, 0.2],
      [0.11, 40, 0.65],
    ],
  };
  const PICO = 0.15;

  /* soma uma nota em `buf`: um período de ruído que se repete, filtrado a cada volta */
  function dedilhar(
    buf: Float32Array,
    R: number,
    [ini, midi, dur]: NotaBaixo,
    ruido: () => number,
  ) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const n = Math.round(R / f - 0.5);
    const y = new Float32Array(Math.floor(R * dur * 1.3) + n);
    const bruto = Array.from({ length: n }, ruido);
    for (let i = 0; i < n; i++) y[i] = (bruto[i] + bruto[(i + n - 1) % n]) / 2;
    const g = 10 ** (-3 / (f * 2.2));
    for (let i = n; i < y.length; i++) y[i] = g * 0.5 * (y[i - n] + y[i > n ? i - n - 1 : 0]);
    /* lê a corda um pouco mais rápido ou devagar, para afinar */
    const afina = f / (R / (n + 0.5));
    const a = Math.floor(R * ini);
    const total = Math.floor(R * dur);
    for (let i = 0; i < total && a + i < buf.length; i++) {
      const pos = Math.min(y.length - 2, (i + 1) * afina);
      const k = Math.floor(pos);
      const s = y[k] + (y[k + 1] - y[k]) * (pos - k);
      buf[a + i] += s * Math.min(1, (dur - i / R) / 0.03);
    }
  }

  return function (R: number, nome: string) {
    const notas = BAIXO[nome];
    const fim = Math.max(...notas.map(([ini, , dur]) => ini + dur));
    const buf = new Float32Array(Math.floor(R * (fim + 0.2)));
    const ruido = sorteio(31 + Object.keys(BAIXO).indexOf(nome));
    for (const nota of notas) dedilhar(buf, R, nota, ruido);
    /* saturação leve (o alto-falante pequeno ouve os harmônicos), corte e eco curto */
    for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * 2.5) / Math.tanh(2.5);
    filtrar(filtrar(buf, R, 1800, false), R, 90, true);
    const d = Math.floor(R * 0.13);
    for (let i = buf.length - 1; i >= d; i--) buf[i] += 0.12 * buf[i - d];
    let max = 0;
    for (const v of buf) max = Math.max(max, Math.abs(v));
    const ponta = R * 0.02;
    for (let i = 0; i < buf.length; i++)
      buf[i] *= (PICO / (max || 1)) * Math.min(1, (buf.length - i) / ponta);
    return buf;
  };
})();
