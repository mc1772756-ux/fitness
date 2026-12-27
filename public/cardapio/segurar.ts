/* Segurar o dedo numa refeição abre as opções: copiar a de ontem, metade ou o dobro. */
(() => {
  const ESPERA = 550;
  /* tocar nestes não conta como segurar */
  const FORA = 'button, summary, a, input, select, textarea, .segurado';

  function fechar() {
    document.querySelectorAll('.segurado').forEach(e => e.remove());
  }

  /* caixa: onde procurar; alvo: o que se segura; opcoes: [texto, o que fazer] */
  function ligar(
    caixa: HTMLElement,
    alvo: string,
    opcoes: (el: HTMLElement) => [string, () => void][],
  ) {
    let relogio = 0,
      x = 0,
      y = 0;
    const soltar = () => clearTimeout(relogio);
    function abrir(el: HTMLElement) {
      soltar();
      fechar();
      const lista = opcoes(el);
      if (!lista.length) return;
      const menu = document.createElement('div');
      menu.className = 'segurado row';
      for (const [rotulo, fazer] of [...lista, ['Fechar', () => {}] as [string, () => void]]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ghost';
        b.textContent = rotulo;
        b.onclick = e => {
          e.stopPropagation();
          fechar();
          fazer();
        };
        menu.append(b);
      }
      el.append(menu);
      menu.querySelector('button')!.focus({ preventScroll: true });
    }
    const achar = (e: Event) => {
      const t = e.target as HTMLElement;
      return t.closest(FORA) ? null : t.closest<HTMLElement>(alvo);
    };
    caixa.addEventListener('pointerdown', e => {
      const el = achar(e);
      soltar();
      if (!el || e.button) return;
      ({ clientX: x, clientY: y } = e);
      relogio = window.setTimeout(() => abrir(el), ESPERA);
    });
    caixa.addEventListener('pointermove', e => {
      if (Math.hypot(e.clientX - x, e.clientY - y) > 10) soltar();
    });
    for (const fim of ['pointerup', 'pointercancel', 'pointerleave'])
      caixa.addEventListener(fim, soltar);
    /* botão direito no computador e toque longo no Android */
    caixa.addEventListener('contextmenu', e => {
      const el = achar(e);
      if (!el) return;
      e.preventDefault();
      abrir(el);
    });
  }

  window.Segurar = { ligar, fechar };
})();
