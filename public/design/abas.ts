// Deslizar de lado troca de aba. No treino guiado o deslize é do treino.
(() => {
  let ini: number[] | null | false = null;
  const LIVRE = 'input,select,textarea,svg[data-live],.week,.cal,.chips,dialog,video,canvas';
  addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0];
      ini =
        e.touches.length == 1 &&
        e.target!.closest('main') &&
        !e.target!.closest(LIVRE) &&
        !document.querySelector('dialog[open]')
          ? [t.clientX, t.clientY, Date.now()]
          : null;
    },
    { passive: true },
  );
  addEventListener(
    'touchcancel',
    () => {
      ini = null;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    e => {
      if (!ini) return;
      const t = e.changedTouches[0],
        dx = t.clientX - ini[0],
        dy = t.clientY - ini[1],
        tempo = Date.now() - ini[2];
      ini = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy) || tempo > 800) return;
      const abas = [...document.querySelectorAll('nav a')]
        .filter(a => a.getClientRects().length)
        .map(a => a.hash.slice(1));
      const i = abas.indexOf(tab),
        alvo = abas[i + (dx < 0 ? 1 : -1)];
      if (i < 0 || !alvo) return;
      document.documentElement.dataset.lado = dx < 0 ? 'dir' : 'esq';
      location.hash = alvo;
    },
    { passive: true },
  );
  addEventListener(
    'click',
    e => {
      if (e.target!.closest('nav a')) delete document.documentElement.dataset.lado;
    },
    true,
  );
})();
