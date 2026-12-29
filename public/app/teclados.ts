/* ---------- Teclas sintetizadas no aparelho: órgão, sintetizador e piano elétrico ---------- */
/* botões: órgão no Início e na Agenda, sintetizador no Perfil, piano nos Ajustes */
const tocarTeclado = (() => {
  type Voz = (R: number, midi: number, dur: number, ruido: () => number) => Float32Array;
  const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
  const volta = 2 * Math.PI;

  /* aplica começo e fim suaves, para não estalar */
  function onda(R: number, dur: number, sobe: number, desce: number, f: (t: number) => number) {
    const x = new Float32Array(Math.floor(R * dur));
    for (let i = 0; i < x.length; i++) {
      const t = i / R;
      x[i] = f(t) * Math.min(1, t / sobe) * Math.min(1, (dur - t) / desce);
    }
    return x;
  }

  /* barras de um órgão, estalo de tecla e a caixa giratória (tremor) */
  const orgao: Voz = (R, midi, dur, ruido) => {
    const barras = [
      [0.5, 0.5],
      [1, 1],
      [1.5, 0.6],
      [2, 0.7],
      [3, 0.35],
      [4, 0.25],
    ];
    const tecla = new Float32Array(Math.floor(R * dur));
    for (let i = 0; i < tecla.length; i++) tecla[i] = ruido();
    filtrar(filtrar(tecla, R, 2000, true), R, 6000, false);
    let fase = 0;
    return onda(R, dur, 0.004, 0.12, t => {
      fase += (volta * hz(midi) * (1 + 0.004 * Math.sin(volta * 6.4 * t))) / R;
      const s = barras.reduce((soma, [m, a]) => soma + a * Math.sin(m * fase), 0);
      const gira = 1 + 0.18 * Math.sin(volta * 6.4 * t + 1.3);
      return Math.tanh(0.8 * s) * gira + 0.5 * tecla[Math.floor(t * R)] * Math.exp(-t / 0.004);
    });
  };

  /* duas ondas dente de serra um pouco desafinadas, com o filtro fechando */
  const sintetizador: Voz = (R, midi, dur) => {
    const f0 = hz(midi);
    const x = onda(R, dur, 0.006, 0.05, t => {
      const corte = 900 + 5000 * Math.exp(-t / 0.1);
      let s = 0;
      for (let k = 1; k * f0 <= 9000; k++) {
        const f = k * f0;
        const ganho = 1 / Math.sqrt(1 + (f / corte) ** 4) / k;
        s += ganho * (Math.sin(volta * f * t) + Math.sin(volta * f * 1.006 * t));
      }
      return s * Math.exp(-t / (dur / 2.5));
    });
    const eco = Math.floor(R * 0.12);
    for (let i = x.length - 1; i >= eco; i--) x[i] += 0.22 * x[i - eco];
    return x;
  };

  /* uma onda modula a outra, com mais brilho no começo */
  const piano: Voz = (R, midi, dur) => {
    const f = hz(midi);
    return onda(R, dur, 0.006, 0.03, t => {
      const brilho = 1.2 * Math.exp(-t / 0.12) + 0.25;
      const corpo = Math.sin(volta * f * t + brilho * Math.sin(volta * f * t));
      const sino = 0.12 * Math.sin(volta * 4 * f * t) * Math.exp(-t / 0.05);
      return (corpo + sino) * Math.exp(-t / (dur / 3.5));
    });
  };

  /* instrumento, nota de baixo, duração longa e volume de pico */
  const TECLADOS: Record<string, [Voz, number, number, number]> = {
    orgao: [orgao, 60, 0.5, 0.12],
    sintetizador: [sintetizador, 64, 0.55, 0.13],
    piano: [piano, 64, 0.72, 0.15],
  };

  /* toque: duas notas juntas; marcar sobe; desmarcar desce */
  return function (R: number, instrumento: string, nome: string) {
    const [voz, baixa, longo, pico] = TECLADOS[instrumento];
    const alta = baixa + 7;
    const notas =
      nome == 'toque'
        ? [
            [0, baixa, longo],
            [0.01, alta, longo],
          ]
        : [
            [0, nome == 'marca' ? baixa : alta, 0.25],
            [0.11, nome == 'marca' ? alta : baixa, longo],
          ];
    const ruido = sorteio(53 + nome.length);
    const buf = new Float32Array(Math.floor(R * (longo + 0.21)));
    for (const [ini, midi, dur] of notas) {
      const x = voz(R, midi, dur, ruido);
      const a = Math.floor(R * ini);
      for (let i = 0; i < x.length && a + i < buf.length; i++) buf[a + i] += x[i];
    }
    let max = 0;
    for (const v of buf) max = Math.max(max, Math.abs(v));
    for (let i = 0; i < buf.length; i++) buf[i] *= pico / (max || 1);
    return buf;
  };
})();
