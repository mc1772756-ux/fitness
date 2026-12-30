// Cor do app conforme a hora do dia.
/* Momento do dia, em minutos: o treino vem primeiro, depois o sono */
const PAL = {
  manha: '#ffc21a',
  tarde: '#8ccff5',
  nascer: '#f7b6a6',
  por: '#9c2f62',
  treino: '#ff4a1c',
  noite: '#2c3166',
  sono: '#172544',
};
function momento(
  t: number,
  {
    treino = null,
    cafe = 420,
    almoco = 750,
    jantar = 1170,
    dorme = 1380,
  }: Partial<HorasDoDia> = {},
) {
  const dentro = (a: number, b: number) =>
    (((t - a) % 1440) + 1440) % 1440 < (((b - a) % 1440) + 1440) % 1440;
  t = ((t % 1440) + 1440) % 1440;
  if (treino != null && dentro(treino - 60, treino + 90)) return 'treino';
  /* nascer do sol: meia hora antes e depois do café */
  if (dentro(cafe - 30, cafe + 30)) return 'nascer';
  if (dentro(dorme - 60, cafe)) return 'sono';
  if (dentro(cafe, almoco)) return 'manha';
  /* pôr do sol: a última hora da tarde, antes da noite */
  if (dentro(almoco, jantar - 60)) return dentro(jantar - 120, jantar - 60) ? 'por' : 'tarde';
  return 'noite';
}
const oklab = (h: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const hexde = ([L, a, b]: CorLab) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return (
    '#' +
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
      .map(c =>
        Math.round(
          255 *
            Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)),
        )
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
/* Mistura as cores de 20 minutos antes e depois, para a troca ser aos poucos */
const corDe = (t: number, o: HorasDoDia) => {
  const c = Array.from({ length: 41 }, (_, k) => oklab(PAL[momento(t + k - 20, o)]));
  return hexde([0, 1, 2].map(i => c.reduce((s, x) => s + x[i], 0) / c.length));
};
const lum = (h: string) =>
    [0.2126, 0.7152, 0.0722].reduce((s, k, i) => {
      const c = parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
      return s + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0),
  contraste = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
/* Mesma cor, mais escura ou mais clara até dar para ler sobre o fundo */
const legivel = (h: string, f: string) => {
  const c = oklab(h),
    d = lum(f) > 0.4 ? -0.02 : 0.02;
  for (let i = 0; i < 45 && contraste(hexde(c), f) < 4.8; i++) c[0] += d;
  return hexde(c);
};
/* @fim */
let corFixa = 'hora',
  treinando = false;
corFixa = Guardado.ler('passo-prato-cor') || 'hora';
