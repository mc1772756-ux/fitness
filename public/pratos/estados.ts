/* O mesmo ingrediente em outro estado: cru, picado, amassado ou modelado em bolinhos.
   A chave ganha um sufixo, por exemplo 'tomate~p' ou 'frango~cru'. */
(() => {
  const P = window.Pratos;
  const { peca, monte, espalha, caminho, oval, em, traco } = P;

  /* cor de cada carne antes de ir ao fogo */
  const CRUAS: Record<string, string> = {
    frango: '#f0b3a6',
    coxa: '#eda99c',
    carne: '#c2434a',
    moida: '#c9555a',
    musculo: '#b83e45',
    porco: '#eea0a0',
    peixe: '#e9d3cf',
    pintado: '#e6d0cc',
  };
  /* cor dos bolinhos pelo ingrediente principal */
  const MASSAS: Record<string, string> = {
    moida: '#7b3216',
    lentilha: '#8d6a2c',
    grao: '#c99b45',
    sardinha: '#b98a55',
    aveia: '#c8964f',
    banana: '#d8a84a',
  };

  const hex = (c: string) => (c.length === 4 ? c.replace(/[0-9a-f]/gi, '$&$&') : c);
  const partes = (c: string) => [1, 3, 5].map(i => parseInt(hex(c).slice(i, i + 2), 16));
  const luz = (c: string) => partes(c).reduce((a, b) => a + b, 0) / 765;
  const tingir = (cor: string, forca: number) =>
    '#' +
    partes(cor)
      .map(v => Math.round(Math.min(255, v * forca)))
      .map(v => v.toString(16).padStart(2, '0'))
      .join('');

  /* troca as cores da peça, mantendo as sombras; osso e detalhes brancos ficam */
  const cru = (k: string) => (r: Sorteio) =>
    peca[k](r).replace(
      /(fill|stroke)="(#[0-9a-f]{3,6})"/gi,
      (igual: string, onde: string, cor: string) => {
        const l = luz(cor);
        if (l > 0.85 || l < 0.08) return igual;
        return `${onde}="${tingir(CRUAS[k], 0.65 + l * 0.6)}"`;
      },
    );

  /* cor da polpa quando difere da casca ou do desenho inteiro */
  const POLPA: Record<string, string> = {
    cebola: '#b8569e',
    goiaba: '#ef7a85',
    banana: '#ffe58a',
    brocolis: '#3f9e3a',
    abobrinha: '#b5d77c',
    cenoura: '#f58a1f',
    iogurte: '#fbf6e6',
  };
  const corDe = (k: string, r: Sorteio) =>
    POLPA[k] || peca[k](r).match(/fill="(#[0-9a-f]{3,6})"/i)?.[1] || '#d9a866';

  const picado = (k: string) => (r: Sorteio) => {
    const cor = corDe(k, r);
    const cubo = 'M-6-5L5-6L6 5L-5 6Z';
    const borda = traco(tingir(cor, luz(cor) > 0.85 ? 0.8 : 0.65), 1.4);
    return espalha(11, 23, r, (x, y) => em(x, y, caminho(cubo, cor, borda), 1, r() * 90));
  };

  const amassado = (k: string) => (r: Sorteio) => {
    const cor = corDe(k, r);
    const borda = traco(tingir(cor, luz(cor) > 0.85 ? 0.8 : 0.7), 1.2);
    return (
      monte(28, cor, r, borda) +
      espalha(7, 18, r, (x, y) => oval(x, y, 7, 3, tingir(cor, 1.12), r() * 180, ''))
    );
  };

  const bolinhos = (k: string) => () => {
    const cor = MASSAS[k] || MASSAS.aveia;
    const um =
      oval(0, 0, 17, 14, cor, 0, traco(tingir(cor, 0.6), 1.6)) +
      oval(-4, -4, 7, 4, tingir(cor, 1.2), -20, '');
    return em(-18, -9, um) + em(17, -11, um) + em(0, 15, um);
  };

  /* picado antes de ir ao fogo: cubinhos na cor crua */
  const picadoCru = (k: string) => (r: Sorteio) => {
    const cor = CRUAS[k];
    const borda = traco(tingir(cor, 0.65), 1.4);
    return espalha(11, 23, r, (x, y) =>
      em(x, y, caminho('M-6-5L5-6L6 5L-5 6Z', cor, borda), 1, r() * 90),
    );
  };

  /* ovo batido, ainda cru: uma poça amarela */
  const batido = () => (r: Sorteio) => monte(30, '#ffd95c', r, traco('#d9a520', 1.4));

  const FAZER: Record<string, (k: string) => PecaPrato> = {
    cru,
    pcru: picadoCru,
    p: picado,
    a: amassado,
    bolo: bolinhos,
    batido,
  };

  /* cria a variante na primeira vez que é pedida e devolve a chave dela */
  P.estado = (k: string, sufixo: string) => {
    const chave = `${k}~${sufixo}`;
    if (!peca[k] || (sufixo.endsWith('cru') && !CRUAS[k])) return k;
    peca[chave] ||= FAZER[sufixo](k);
    return chave;
  };
})();
