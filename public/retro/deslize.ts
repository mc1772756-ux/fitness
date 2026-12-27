// "Exagerei hoje": um toque anota o dia. O plano e a comida não mudam.
(() => {
  function pintar() {
    const b = $('deslizeBox');
    const chave = 'deslize-' + today();
    const feito = docs[chave];
    if (!feito) {
      b.innerHTML = '<button type="button" class="ghost" id="deslizeSim">Exagerei hoje</button>';
      $('deslizeSim').onclick = () => {
        if (!ready()) return;
        const vezes = Object.values(docs).filter(v => v.type == 'deslize').length;
        save(chave, { type: 'deslize', date: today(), f: vezes });
      };
      return;
    }
    const frase = Frases.deslize[(feito.f || 0) % Frases.deslize.length];
    b.innerHTML =
      `<p class="small" role="status">${esc(frase)}</p>` +
      '<button type="button" class="link" id="deslizeNao">Desfazer</button>';
    $('deslizeNao').onclick = () => ready() && save(chave, null);
  }

  Design.aoPintar(pintar);
})();
