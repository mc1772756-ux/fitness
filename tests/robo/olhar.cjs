// Roda dentro da página: procura o que ficou cortado, fora da tela ou coberto.
function olhar() {
  const larg = document.documentElement.clientWidth,
    alt = innerHeight,
    achados = [];
  const nome = e => {
    const partes = [];
    for (let x = e; x && x !== document.body && partes.length < 4; x = x.parentElement) {
      if (x.id) {
        partes.unshift('#' + x.id);
        break;
      }
      const c = [...x.classList].slice(0, 2).join('.');
      partes.unshift(x.tagName.toLowerCase() + (c ? '.' + c : ''));
    }
    return partes.join(' > ');
  };
  const anota = (tipo, e, detalhe) =>
    achados.push({
      tipo,
      onde: nome(e),
      texto: (e.innerText || e.value || e.ariaLabel || '').trim().replace(/\s+/g, ' ').slice(0, 60),
      detalhe,
    });
  const topo = document.querySelector('dialog[open]');
  const raiz = topo || document.body;
  const sobra = document.documentElement.scrollWidth - larg;
  if (sobra > 1) anota('pagina-larga', document.body, sobra + 'px');
  const rola = (e, eixo) => {
    for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) {
      const v = getComputedStyle(x)[eixo];
      if (v === 'auto' || v === 'scroll') return true;
    }
    return false;
  };
  for (const e of [raiz, ...raiz.querySelectorAll('*')]) {
    if (
      e.closest('svg') ||
      !e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true })
    )
      continue;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    const s = getComputedStyle(e);
    const temTexto = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const controle = e.matches('button, a[href], input, select, textarea, summary');
    if (!temTexto && !controle && e !== topo) continue;
    if ((r.right > larg + 1 || r.left < -1) && !rola(e, 'overflowX'))
      anota('fora-da-tela', e, Math.round(r.left) + '..' + Math.round(r.right) + ' de ' + larg);
    const dx = e.scrollWidth - e.clientWidth,
      dy = e.scrollHeight - e.clientHeight;
    const some = v => v === 'hidden' || v === 'clip';
    if (e.clientWidth && !e.matches('input, select, textarea')) {
      if (dx > 2 && some(s.overflowX)) anota('texto-cortado', e, 'faltam ' + dx + 'px na largura');
      else if (dy > 3 && some(s.overflowY))
        anota('texto-cortado', e, 'faltam ' + dy + 'px na altura');
      else if (dx > 2 && controle && s.overflowX === 'visible' && e.matches('button, summary'))
        anota('texto-vaza', e, dx + 'px para fora do botão');
    }
    // texto cortado por um pai que esconde o excesso
    if (temTexto) {
      for (let x = e.parentElement; x && x !== raiz && x !== document.body; x = x.parentElement) {
        const c = getComputedStyle(x);
        if (c.overflowX === 'auto' || c.overflowX === 'scroll') break;
        if (!some(c.overflowX)) continue;
        const q = x.getBoundingClientRect();
        if (q.width > 4 && (r.right > q.right + 2 || r.left < q.left - 2))
          anota('texto-cortado', e, 'o bloco ' + nome(x) + ' esconde a ponta');
        break;
      }
    }
    if (
      e === topo &&
      dy > 3 &&
      !/auto|scroll/.test(s.overflowY) &&
      !e.querySelector('*[data-rola]')
    ) {
      const rolaDentro = [...e.querySelectorAll('*')].some(x =>
        /auto|scroll/.test(getComputedStyle(x).overflowY),
      );
      if (!rolaDentro) anota('janela-sem-rolagem', e, dy + 'px escondidos');
    }
  }
  // botões que ficam por baixo de outra coisa, mesmo rolando até eles
  const antes = scrollY;
  for (const e of raiz.querySelectorAll('button, a[href], summary')) {
    if (!e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true })) continue;
    if (e.disabled || getComputedStyle(e).pointerEvents === 'none') continue;
    if (e.matches('.pular')) continue; // atalho do teclado, fica fora de propósito
    e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const r = e.getClientRects()[0];
    if (!r || r.width < 4 || r.height < 4) continue;
    const x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    // só conta como coberto quando o meio e o começo do botão estão por baixo
    const livre = px => {
      const q = document.elementFromPoint(px, y);
      return q && (q === e || e.contains(q) || q.contains(e));
    };
    if (x < 0 || x > larg || y < 0 || y > alt) {
      anota('inalcancavel', e, 'centro em ' + Math.round(x) + ',' + Math.round(y));
      continue;
    }
    const em = document.elementFromPoint(x, y);
    // o recado de baixo some sozinho em segundos
    if (em?.closest('#toast')) continue;
    if (!livre(x) && !livre(r.left + r.width / 5) && !(e.id && em?.closest('label')))
      anota('coberto', e, 'por ' + nome(em));
  }
  scrollTo(0, antes);
  return achados;
}

// Imita o "tamanho do texto" do Android: aumenta todas as letras das folhas de estilo.
function aumentarLetra(f) {
  const muda = regras => {
    for (const r of regras) {
      if (r.cssRules) muda(r.cssRules);
      const v = r.style?.getPropertyValue('font-size');
      if (v && !/%|(?<!r)em$|inherit|initial|unset/.test(v))
        r.style.setProperty(
          'font-size',
          `calc((${v}) * ${f})`,
          r.style.getPropertyPriority('font-size'),
        );
    }
  };
  // as folhas criadas depois (tutorial, ajuda) entram na próxima chamada
  for (const s of document.styleSheets)
    if (!s.roboLetra) {
      muda(s.cssRules);
      s.roboLetra = true;
    }
}
module.exports = { olhar, aumentarLetra };
