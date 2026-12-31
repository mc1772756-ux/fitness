// Base das novidades visuais: repinta junto com o app e guarda preferências no aparelho.
(() => {
  const ouvintes: (() => void)[] = [];
  const ler = (k: string, v = '') => {
    return Guardado.ler('passo-prato-' + k) ?? v;
  };
  const gravar = (k: string, v: string) => {
    Guardado.gravar('passo-prato-' + k, v);
  };
  const repintar = () => {
    for (const f of ouvintes) {
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    }
  };
  const original = render;
  // eslint-disable-next-line no-global-assign
  // @ts-expect-error a função é trocada por esta, que chama a original
  render = function (this: unknown, ...a: []) {
    comEscolhas(() => {
      original.apply(this, a);
      repintar();
    });
  };
  const parado = matchMedia('(prefers-reduced-motion:reduce)');
  window.Design = {
    ler,
    gravar,
    parado,
    aoPintar(f: () => void) {
      ouvintes.push(f);
      if (loaded) f();
    },
  };
})();
