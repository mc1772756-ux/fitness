// Treino guiado: o quadro do boneco ocupa o que sobra da tela até o botão principal.
(() => {
  const dlg = $('dlg'),
    play = $('play');
  /* o que precisa aparecer inteiro acima do botão, e a explicação, que entra se couber */
  const PRECISA = '.in > h2, .in > h2 + p, .in > #pre, .in > .clock, .in > #serieBox';
  const EXPLICA = '.in > p.small:not(#faixa)';
  let pedido = 0;

  const fundo = (seletor: string) =>
    Math.max(
      0,
      ...[...play.querySelectorAll<HTMLElement>(seletor)].map(
        e => e.getBoundingClientRect().bottom,
      ),
    );

  function medir() {
    pedido = 0;
    const figura = play.querySelector<SVGElement>(':scope > #pf'),
      botao = play.querySelector<HTMLElement>('.acao');
    if (!figura || !botao || !dlg.classList.contains('cheio')) return;
    const caixa = play.getBoundingClientRect(),
      quadro = figura.getBoundingClientRect();
    if (!caixa.width || !quadro.height) return;
    /* com "Letras grandes" há zoom: volta para a escala do CSS */
    const zoom = Math.round((caixa.width / play.offsetWidth) * 100) / 100 || 1;
    const alto = dlg.clientHeight;
    const cabe = (seletor: string) => {
      const usado = (quadro.top - caixa.top + fundo(seletor) - quadro.bottom) / zoom;
      return alto - usado - botao.offsetHeight - 12;
    };
    const comTexto = cabe(`${PRECISA}, ${EXPLICA}`);
    const sobra = comTexto >= alto * 0.34 ? comTexto : cabe(PRECISA);
    const altura = Math.min(alto * 0.52, Math.max(alto * 0.22, sobra));
    play.style.setProperty('--quadro', `${Math.floor(altura)}px`);
  }
  const agendar = () => (pedido ||= requestAnimationFrame(medir));

  /* o texto muda de altura (campos do peso, perguntas, botões): mede de novo */
  const tamanhos = new ResizeObserver(agendar);
  new MutationObserver(() => {
    tamanhos.disconnect();
    for (const el of play.querySelectorAll(':scope > .in, :scope > .respira')) tamanhos.observe(el);
    tamanhos.observe(dlg);
    agendar();
  }).observe(play, { childList: true });
})();
