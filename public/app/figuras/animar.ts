// Anima os bonecos que estão na tela e gira com o dedo.
const mid = (id: string) => (id == 'caminhada' || id == 'marcha' ? 0 : 1500);
const setFig = (el: HTMLElement | Element, id: string) => {
  el.dataset.fig = id;
  el.setAttribute('viewBox', EX[id].prop == 'mat' ? '16 60 168 92' : '20 -14 160 166');
  el.setAttribute('aria-label', 'Figura demonstrando: ' + EX[id].n);
  delete el.dataset.giro;
  el.dataset.t = mid(id);
  pintaFig(el);
  if (el.hasAttribute('data-live')) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-description', 'Arraste, toque ou use as setas para girar.');
  }
};
let ultimo = 0;
let figT0 = 0,
  figPausa: number | null = null,
  retomar: (() => void) | null = null;
/* desenho que alguém está vendo: fora de um "Ver como fazer" fechado, dentro da tela e, com uma
   janela aberta, dentro dela */
function aVista(el: Element, janelas: Element[]) {
  if (janelas.length && !janelas.some(j => j.contains(el))) return false;
  if (el.checkVisibility?.() === false) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}
/* sem nada para animar, o laço dorme em vez de acordar o aparelho a cada quadro */
const SONO = 250;
const dormir = () => setTimeout(() => requestAnimationFrame(tick), SONO);
/* parado há um tempo, o boneco da lista mexe com metade dos quadros: gasta menos bateria.
   No treino guiado (janela aberta) vai sempre cheio */
const PARADO = 20000;
let mexeu = 0;
for (const ev of ['pointerdown', 'keydown', 'scroll', 'hashchange'])
  addEventListener(ev, () => (mexeu = performance.now()), { capture: true, passive: true });
function tick(t: number) {
  if (still.matches || document.hidden || $('treino-camera')?.open) return dormir();
  const calmo = t - mexeu > PARADO && !document.querySelector('dialog:modal');
  if (t - ultimo < (calmo ? 62 : 30)) return requestAnimationFrame(tick);
  ultimo = t;
  const janelas = [...document.querySelectorAll('dialog:modal')];
  const vis = [...document.querySelectorAll('svg[data-live][data-fig]')].filter(el =>
    aVista(el, janelas),
  );
  if (!vis.length) return dormir();
  requestAnimationFrame(tick);
  for (const el of daVez(vis)) {
    if (el.id == 'pf' && figPausa != null && +el.dataset.t == figPausa) continue;
    el.dataset.t =
      el.id == 'pf' ? (figPausa ?? Math.max(0, t - figT0) * (window.Extra?.ritmo() ?? 1)) : t;
    pintaFig(el);
  }
}
/* boneco 3D custa caro: com muitos na tela, cada volta anima só alguns, em rodízio */
const TETO_3D = 3;
let rodizio = 0;
function daVez(vis: Element[]) {
  if (vis.length <= TETO_3D || !window.Boneco3D?.ligado()) return vis;
  rodizio = (rodizio + TETO_3D) % vis.length;
  return Array.from({ length: TETO_3D }, (_, i) => vis[(rodizio + i) % vis.length]);
}
const giroDe = (el: Element) => +(el.dataset.giro ?? EX[el.dataset.fig]?.giro ?? GIRO),
  pintaFig = (el: Element) => {
    const t = +el.dataset.t || 0;
    if (window.Boneco3D?.pintar(el, el.dataset.fig, t, giroDe(el))) return;
    el.innerHTML = draw(el.dataset.fig, t, giroDe(el));
  },
  girar = (el: Element, g: number) => {
    el.dataset.giro = ((Math.round(g) % 360) + 360) % 360;
    pintaFig(el);
  };
const proxima = (el: Element, g: number) => {
  girar(
    el,
    (EX[el.dataset.fig].prop == 'mat' ? DEITADO : VISTAS).find(v => v > g) ?? (g == 0 ? GIRO : 0),
  );
  el.setAttribute(
    'aria-description',
    'Vista em ' + giroDe(el) + ' graus. Arraste, toque ou use as setas para girar.',
  );
};
/* girar: arrastar de lado, tocar (próxima vista) ou setas. As miniaturas da lista não giram */
let pega: GiroDoDedo | null = null;
const figDe = (e: Event): Element | null | undefined =>
  e.target!.closest?.('svg[data-live][data-fig]');
addEventListener('pointerdown', e => {
  const el = figDe(e);
  if (el && e.button == 0 && e.isPrimary)
    pega = { el, x: e.clientX, y: e.clientY, g: giroDe(el), mexeu: false };
});
addEventListener('pointermove', e => {
  if (!pega) return;
  const d = e.clientX - pega.x;
  if (Math.abs(d) > 6) {
    pega.mexeu = true;
    girar(pega.el, pega.g + d * 1.2);
  }
});
addEventListener('pointerup', e => {
  if (pega && !pega.mexeu && Math.hypot(e.clientX - pega.x, e.clientY - pega.y) < 8)
    proxima(pega.el, pega.g);
  pega = null;
});
addEventListener('pointercancel', () => (pega = null));
addEventListener('keydown', e => {
  const el = figDe(e);
  if (el && (e.key == 'Enter' || e.key == ' ')) {
    e.preventDefault();
    proxima(el, giroDe(el));
  } else if (el && (e.key == 'ArrowLeft' || e.key == 'ArrowRight')) {
    e.preventDefault();
    girar(el, giroDe(el) + (e.key == 'ArrowLeft' ? -30 : 30));
  }
});
