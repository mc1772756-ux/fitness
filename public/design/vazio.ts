// Tela ainda sem dados: um desenho do que vai aparecer, uma frase e um botão.
(() => {
  const DESENHOS = {
    linha:
      '<path class="guia" d="M30 146 110 112 176 122 242 66 300 34"/>' +
      '<g class="pontos"><circle cx="110" cy="112" r="8"/><circle cx="176" cy="122" r="8"/>' +
      '<circle cx="242" cy="66" r="8"/></g><circle class="cor" cx="30" cy="146" r="22"/>',
    barras:
      '<path class="cor" d="M0 138h68v42H0z"/>' +
      '<path class="fundo" d="M84 104h68v76H84zM168 62h68v118h-68zM252 14h68v166h-68z"/>',
  };
  function html(tipo: keyof typeof DESENHOS, frase: string, botao?: { nome: string; ir: string }) {
    return (
      `<div class="vazio"><svg viewBox="0 0 320 180" aria-hidden="true">${DESENHOS[tipo]}</svg>` +
      `<p>${frase}</p>` +
      (botao
        ? `<button type="button" class="btn" data-ir="${botao.ir}">${botao.nome}</button>`
        : '') +
      '</div>'
    );
  }
  document.addEventListener('click', e => {
    const ir = (e.target as Element).closest<HTMLElement>('.vazio [data-ir]')?.dataset.ir;
    if (ir) location.hash = ir;
  });
  window.Vazio = { html };
})();
