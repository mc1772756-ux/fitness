// Carrega o código real do index.html em Node, com uma tela de mentira e um relógio que o simulador controla.
import { codigoDoApp, nucleo } from '../fonte.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = fileURLToPath(new URL('../../gerado/', import.meta.url));
// Módulos fora de app/ que mudam treino, cardápio ou avisos
const EXTRAS =
  /^(design\/pesquisa-lista|frases\/[a-z]+|aparelho\/lembretes|cardapio\/(metas|trocar-prato|agua|alergia|passo|bebida-menu|bebidas|proteina|suplementos|regioes|regioes-mais|porcoes|receitas|receitas-mais|receitas-air|receitas-cafe|receitas-almoco|receitas-lanche|receitas-jantar|equipamentos|variar|compra|compra-tela|repetir|prato|favoritos|marmita|safra|troca|tematicas|tematicas-receitas)|plano\/(corpo|foco|inteligente)|cerebro\/[a-z-]+|frase-livre\/[a-z-]+|futuro\/(simular|respostas|conta)|sono\/(sono-planos|sono-deitar)|sono\/(sono|sono-analise)|voz\/conversa|memoria\/(comparar|nao|validade|dia|especiais|conhece|datas|assunto|imprevistos|imprevisto-tela|contos|carta|carta-tela|avisos|antes|volta-pergunta|frases|habitos|motivos|dados|recado|perguntas|respostas|posso|dialogo|jeitos)|objetivos\/(corrida|forca|posparto|lesao|barriga|dez|flexao|postura|escada|regras))\.js$/;
import vm from 'node:vm';

// `mais`: outros módulos e outra ponte, para simulações que precisam de mais coisas do app.
export function carregar(caminho, mais = {}) {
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
    Audio: nada(),
    fetch: () => new Promise(() => {}),
    caches: nada(),
    Option: nada(),
    IntersectionObserver: nada(),
    URL,
    console,
    AbortController,
  });
  const index = caminho ?? join(PUBLIC, 'index.html');
  ctx.window = ctx;
  const extras = [...readFileSync(index, 'utf8').matchAll(/<script src="([^"]+)"><\/script>/g)]
    .map(m => m[1])
    .filter(n => EXTRAS.test(n) || mais.extras?.test(n))
    .map(n => readFileSync(join(dirname(index), n), 'utf8'));
  const script = [mais.antes ?? '', nucleo(), ...extras, codigoDoApp(index)].join('\n');
  const ponte = `
  let __form; readF = () => __form;
  globalThis.__app = {
    DEF, EX, MENU, FOOD, Variar,
    estado(p, d) { prof = p; docs = d; },
    enviarPerfil(o) { __form = o; prof = null; loaded = true; $('fErr').textContent = ''; F.onsubmit({ preventDefault() {} }); return { salvo: prof, erro: $('fErr').textContent }; },
    ver(dia) { sel = dia; lugar = null; const p = pf(), W = weekPlan(), d = W.o[dia];
      const ids = d.k == 'forca' ? session(d.v) : [];
      return { p, plano: W, d, ids, podem: ids.filter((i) => !podeEx(i)), local: onde(),
        doses: ((E) => ids.map((i) => ({ id: i, ...doseDe(i, E) })))(evo()), min: d.k == 'forca' ? mins(d.v) : d.min || 0 }; },
    tela(dia) { sel = dia; render(); },
    metas: () => goals(),
    travado: () => !!window.Remedios?.travado(pf()),
    // alternativas que os botões de troca oferecem, e o treino curto sem aparelho
    trocas(dia, ids) { sel = dia; lugar = null; return ids.map((id) => ({ id, opcoes: [...new Set([viz(id, -1, ids), viz(id, 1, ids), ...outras(id, ids)].filter(Boolean))] })); },
    curto(dia, min) { sel = dia; lugar = null; const p = pf(); return Viagem.montar(min, { nivel: L[p.nivel], cuidado: !!(p.care.d.has || p.care.d.cardio || +p.idade >= 70), pode: (x) => podeEx(x) && !doeu(x), dose: (x) => doseDe(x), EX }).ids; },
    pode(dia, id) { sel = dia; lugar = null; return podeEx(id); },
    temAparelho(id) { return temEq(id, onde() == 'academia'); },
    info: (id) => INFO[id],
    nivelEx: (id) => NV[id] || 1,
    planos: () => ObjPlanos,
    regras: () => ObjRegras,
    cardapio: (i) => opts(i),
    // porção ajustada e reforços de lanche que o app soma ao dia
    porcao: () => (typeof planoDia == 'function' ? planoDia(MENU.map((_, i) => pickOf(i)[2] || null)) : { f: 1, extras: [] }),
    checagem: (s, d, g) => judge(s, d, g) || (typeof aten == 'function' ? aten(s, d, g) : ''), // aviso que pede um segundo toque também conta
    evolucao: () => evo(),
    musculo: id => HL[id] || '',
    livres: () => Object.keys(EX),
    series: (dia, dt) => { sel = dia; lugar = null; return session(weekPlan().o[dia].v, dia).map(id => doseDe(id, evo(), dt).sets); },
    lembretes: (data, carimbo) => Lembretes.eventos(pf(), data, carimbo),
    compras: (dias, planos) => compras(dias, planos),
    semana: () => semana(),
    escolha: i => pickOf(i)[2],
    guardar: (k, v) => localStorage.setItem(k, v),
    Compra, CompraTela, virarSemana: () => Compra.semana(),
    Alergia: window.Alergia, Proteina: window.Proteina, Suplementos: window.Suplementos, BebidaMenu: window.BebidaMenu, fixaDe: (p, i, wd) => fixaDe(p, i, wd), pf: () => pf(),
    /* tudo de comida que o app põe na frente da pessoa hoje, para a auditoria */
    sugestoes(dia) { sel = dia; const de = (o) => o?.x, p = pf();
      const pratos = MENU.map((_, i) => ({ onde: 'prato do dia', x: pickOf(i)[0] }));
      const extras = (planoHoje().extras || []).map((o) => ({ onde: 'reforço', x: de(o) }));
      const trocas = MENU.flatMap((_, i) => opts(i).map((o) => ({ onde: 'opção de troca', x: o.x })));
      const bebidas = MENU.flatMap((_, i) => [window.BebidaMenu?.da(p, i, pickOf(i)[2])].flat().filter(Boolean));
      const h = planoHoje(), total = { k: 0, p: 0 };
      for (const [i, s] of [...pratos, ...extras].entries()) if (s.x) { const f = s.onde == 'reforço' ? 1 : h.f[i]; total.k += s.x[1] * f; total.p += s.x[2] * f; }
      return { pratos: [...pratos, ...extras, ...trocas].filter((s) => s.x), bebidas, total }; },
    listaCompras() { return compras(semana().dias ?? [], semana().planos ?? []); },
    FOODn: (k) => FOOD[k]?.[0] || k,
    Marmita: window.Marmita, Troca: window.Troca, Safra: window.Safra, Favoritos: window.Favoritos, Tematicas: window.Tematicas, Equipamentos: window.Equipamentos, planoHoje: () => planoHoje(),
    trocar: i => { menuPick[i]++; },
    viz: (i, k, ids) => viz(i, k, ids),
    M: { Habitos: window.Habitos, Motivos: window.Motivos, RecadoDia: window.RecadoDia, Perguntas: window.Perguntas, Respostas: window.Respostas, Frases: window.FrasesRecado, Memoria: window.Memoria, Datas: window.Datas, Assunto: window.Assunto, Imprevistos: window.Imprevistos, ImprevistoTela: window.ImprevistoTela, Contos: window.Contos, Carta: window.Carta, Avisos: window.Avisos, VoltaPergunta: window.VoltaPergunta, Antes: window.Antes, Conhece: window.Conhece, Comparar: window.Comparar, Nao: window.Nao, Validade: window.Validade, Dia: window.Dia, Especiais: window.Especiais },
  };`;
  vm.runInContext(script + ponte + (mais.ponte ?? ''), ctx, { filename: 'index.js' });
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
