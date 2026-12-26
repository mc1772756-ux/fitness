// Base das novidades visuais: repinta junto com o app e guarda preferências no aparelho.
(() => {
  const ouvintes: any = [];
  const ler = (k: string, v = '') => {
    try {
      return localStorage.getItem('passo-prato-' + k) ?? v;
    } catch {
      return v;
    }
  };
  const gravar = (k: string, v: string) => {
    try {
      localStorage.setItem('passo-prato-' + k, v);
    } catch {
      /* sem armazenamento */
    }
  };
  const repintar: any = () => {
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
  render = function (this: any, ...a: []) {
    original.apply(this, a);
    repintar();
  };
  const parado = matchMedia('(prefers-reduced-motion:reduce)');
  window.Design = {
    ler,
    gravar,
    parado,
    aoPintar(f: any) {
      ouvintes.push(f);
      if (loaded) f();
    },
  };
})();
