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
        save(chave, { type: 'deslize', date: today() });
      };
      return;
    }
    const frase = Frases.dizer('comida.deslize', {}, { hoje: today() });
    b.innerHTML =
      `<p class="small" role="status">${esc(frase)}</p>` +
      '<button type="button" class="link" id="deslizeNao">Desfazer</button>';
    $('deslizeNao').onclick = () => ready() && save(chave, null);
  }

  Design.aoPintar(pintar);
})();
