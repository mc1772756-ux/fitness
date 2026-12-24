// Carrega o código real do index.html em Node, com uma tela de mentira e um relógio que o simulador controla.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export function carregar(caminho) {
  let agora = Date.parse('2026-01-05T12:00:00');
  class Relogio extends Date {
    constructor(...a) {
      super(...(a.length ? a : [agora]));
    }
    static now() {
      return agora;
    }
  }
  const nada = () =>
    new Proxy(function () {}, {
      get(t, k) {
        if (k === Symbol.toPrimitive) return () => '';
        if (k === Symbol.iterator) return function* () {};
        if (!(k in t) || k === 'name' || k === 'length')
          Object.defineProperty(t, k, {
            value:
              k === 'value' || k === 'textContent' || k === 'innerHTML' || k === 'hash'
                ? ''
                : nada(),
            writable: true,
            configurable: true,
          });
        return t[k];
      },
      set(t, k, v) {
        Object.defineProperty(t, k, { value: v, writable: true, configurable: true });
        return true;
      },
      apply: () => nada(),
      construct: () => nada(),
    });
  const ids = new Map();
  const el = id => ids.get(id) ?? ids.set(id, nada()).get(id);
  const document = nada();
  document.getElementById = el;
  const guarda = new Map();
  const ctx = vm.createContext({
    document,
    window: {},
    navigator: nada(),
    location: { hash: '', protocol: 'file:' },
    localStorage: {
      getItem: k => guarda.get(k) ?? null,
      setItem: (k, v) => guarda.set(k, v),
      removeItem: k => guarda.delete(k),
    },
    sessionStorage: nada(),
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    scrollTo() {},
    requestAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    Date: Relogio,
    FormData: nada(),
    URL,
    console,
    AbortController,
  });
  const html = readFileSync(caminho, 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const fim = script.lastIndexOf('}');
  const ponte = `
  let __form; readF = () => __form;
  globalThis.__app = {
    DEF, EX, MENU, FOOD,
    estado(p, d) { prof = p; docs = d; },
    enviarPerfil(o) { __form = o; prof = null; loaded = true; $('fErr').textContent = ''; F.onsubmit({ preventDefault() {} }); return { salvo: prof, erro: $('fErr').textContent }; },
    ver(dia) { sel = dia; lugar = null; const p = pf(), W = weekPlan(), d = W.o[dia];
      const ids = d.k == 'forca' ? session(d.v) : [];
      return { p, plano: W, d, ids, podem: ids.filter((i) => !podeEx(i)), local: onde(),
        doses: ids.map((i) => ({ id: i, ...doseDe(i) })), min: d.k == 'forca' ? mins(d.v) : d.min || 0 }; },
    tela(dia) { sel = dia; render(); },
    metas: () => goals(),
    cardapio: (i) => opts(i),
    porcao: () => (typeof planoDia == 'function' ? planoDia(MENU.map((_, i) => pickOf(i)[2] || null)).f : 1),
    checagem: (s, d, g) => judge(s, d, g) || (typeof aten == 'function' ? aten(s, d, g) : ''), // aviso que pede um segundo toque também conta
    evolucao: () => evo(),
    viz: (i, k, ids) => viz(i, k, ids),
  };`;
  vm.runInContext(script.slice(0, fim) + ponte + script.slice(fim), ctx, { filename: 'index.js' });
  const app = ctx.__app;
  app.relogio = ms => {
    agora = ms;
  };
  app.hoje = () => {
    const d = new Relogio();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  return app;
}
