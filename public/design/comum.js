// Base das novidades visuais: repinta junto com o app e guarda preferências no aparelho.
(() => {
  const ouvintes = [];
  const ler = (k, v = '') => {
    try {
      return localStorage.getItem('passo-prato-' + k) ?? v;
    } catch {
      return v;
    }
  };
  const gravar = (k, v) => {
    try {
      localStorage.setItem('passo-prato-' + k, v);
    } catch {
      /* sem armazenamento */
    }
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
  render = function (...a) {
    original.apply(this, a);
    repintar();
  };
  const parado = matchMedia('(prefers-reduced-motion:reduce)');
  window.Design = {
    ler,
    gravar,
    parado,
    aoPintar(f) {
      ouvintes.push(f);
      if (loaded) f();
    },
  };
})();
