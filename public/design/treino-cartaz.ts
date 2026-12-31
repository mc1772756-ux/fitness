// Treino guiado em cartaz: boneco, número grande e um botão. O resto fica na gaveta.
(() => {
  const dlg = $('dlg'),
    play = $('play');
  /* o que sai da tela principal e vai para a gaveta, nesta ordem */
  const DENTRO =
    '#serieBox, #cm, #tr, #ocupado, #faixa, #rk, #vozBox, #av, #flow, #cen, #bk, #fim'.split(', ');

  function serie(texto: Element) {
    const m = texto.textContent!.match(/Série (\d+) de (\d+)/);
    if (!m) return;
    const [n, de] = [+m[1], +m[2]];
    const pontos = document.createElement('div');
    pontos.className = 'pontos';
    pontos.setAttribute('aria-hidden', 'true');
    pontos.innerHTML = Array.from(
      { length: de },
      (_, i) => `<i${i < n ? ' class="f"' : ''}></i>`,
    ).join('');
    texto.after(pontos);
  }

  /* o peso mora na gaveta; ao lado da série, um link mostra o valor e abre */
  function botaoDoPeso(gaveta: HTMLDetailsElement, dentro: Element) {
    const campo = gaveta.querySelector<HTMLInputElement>('#sKg');
    if (!campo) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link peso';
    const nome = () => (b.textContent = campo.value ? `${campo.value} kg` : 'Anotar peso');
    nome();
    campo.addEventListener('input', nome);
    b.onclick = () => {
      gaveta.open = true;
      const abre = gaveta.querySelector<HTMLDetailsElement>('#sAbre');
      if (abre) abre.open = true;
      campo.focus();
    };
    (dentro.querySelector(':scope > .pontos') || dentro).append(b);
  }

  function mudar(caixa: Element) {
    for (const q of DENTRO) {
      const el = play.querySelector(q);
      if (el && !caixa.contains(el)) caixa.append(el);
    }
  }

  function montar() {
    const figura = play.querySelector<SVGElement>(':scope > #pf'),
      dentro = play.querySelector(':scope > .in');
    if (!figura || !dentro || !dlg.classList.contains('cheio')) return;
    /* voz e aviso chegam depois: vão para a gaveta quando aparecem */
    const pronta = play.querySelector('.gaveta > div');
    if (pronta) return mudar(pronta);
    const id = figura.dataset.fig!;
    play.classList.toggle('chao', EX[id]?.prop == 'mat');
    const texto = dentro.querySelector(':scope > p')!;
    serie(texto);
    const gaveta = document.createElement('details');
    gaveta.className = 'gaveta';
    gaveta.innerHTML = '<summary aria-label="Como fazer e mais opções"></summary><div></div>';
    const caixa = gaveta.querySelector('div')!;
    /* "como fazer" é o parágrafo de explicação do exercício */
    const como = dentro.querySelector(':scope > p.small:not(#faixa)');
    if (como) {
      caixa.insertAdjacentHTML('beforeend', '<h3>Como fazer</h3>');
      caixa.append(como);
    }
    mudar(caixa);
    botaoDoPeso(gaveta, dentro);
    const sair = play.querySelector<HTMLElement>('#quit');
    if (sair) sair.setAttribute('aria-label', 'Sair');
    play.append(gaveta);
  }
  new MutationObserver(montar).observe(play, { childList: true, subtree: true });
})();
