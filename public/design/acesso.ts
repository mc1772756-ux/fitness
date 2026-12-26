// Acessibilidade: pular para o conteúdo, avisos para leitor de tela e nomes que faltavam.
(() => {
  const nova = (pai: HTMLElement) => {
    const r = document.createElement('div');
    r.className = 'so-leitor';
    r.setAttribute('aria-live', 'polite');
    pai.append(r);
    let t = 0;
    return (texto: string) => {
      clearTimeout(t);
      r.textContent = '';
      t = setTimeout(() => {
        r.textContent = texto;
      }, 150);
    };
  };
  const falar = nova(document.body),
    noTreino = nova($('dlg'));

  const pular = document.createElement('a');
  pular.className = 'pular';
  pular.href = '#';
  pular.textContent = 'Pular para o conteúdo';
  pular.onclick = (e: MouseEvent) => {
    e.preventDefault();
    const m = $(tab);
    m.tabIndex = -1;
    m.focus();
  };
  document.body.prepend(pular);
  addEventListener('hashchange', () => {
    const link = document.querySelector('nav a[aria-current]');
    if (link) falar(`Aba ${link.textContent}`);
  });

  $('waterTxt').setAttribute('aria-live', 'polite');

  // Treino guiado: diz o passo quando muda e avisa nos 10 segundos finais
  let passo = '',
    avisou = false;
  new MutationObserver(() => {
    const play = $('play'),
      barra = play.querySelector('.bar');
    if (barra && !barra.hasAttribute('role')) {
      barra.setAttribute('role', 'progressbar');
      barra.setAttribute('aria-label', 'Progresso do treino');
      barra.setAttribute('aria-valuemin', '0');
      barra.setAttribute('aria-valuemax', '100');
      barra.setAttribute(
        'aria-valuenow',
        String(Math.round(parseFloat(barra.firstElementChild?.style.width) || 0)),
      );
    }
    // O botão principal fica sozinho, preso ao pé da tela (uso com uma mão)
    const nx = play.querySelector('#nx');
    if (nx && !nx.parentElement!.classList.contains('acao')) {
      const comFoco = document.activeElement == nx,
        d = document.createElement('div');
      d.className = 'acao';
      nx.parentElement!.before(d);
      d.append(nx);
      if (comFoco) nx.focus();
    }
    const titulo = play.querySelector('.in h2')?.textContent || '';
    const texto = play.querySelector('.in p')?.textContent || '';
    if (titulo && titulo + texto != passo) {
      passo = titulo + texto;
      avisou = false;
      noTreino(`${titulo}. ${texto}`);
    } else if (!avisou && play.querySelector('#clk')?.textContent == '0:10') {
      avisou = true; // o relógio é reescrito várias vezes, mesmo parado
      noTreino('Faltam 10 segundos');
    }
  }).observe($('play'), { childList: true, subtree: true, characterData: true });
  $('dlg').addEventListener('close', () => {
    if (!$('dlg').open) passo = '';
  });

  // Resultado da foto ou do texto: anuncia o título ou o aviso, sem ler o formulário todo
  let visto = '';
  new MutationObserver(() => {
    const t =
      $('scan').querySelector('h2,h3,[role=alert],[role=status],p')?.textContent.trim() || '';
    if (t && t != visto) falar(t);
    visto = t;
  }).observe($('scan'), { childList: true, subtree: true });

  // Janelas criadas na hora ganham o nome do próprio título
  new MutationObserver(ms => {
    for (const n of ms.flatMap(m => [...(m.addedNodes as NodeListOf<Element>)])) {
      if (n.tagName == 'DIALOG' && !n.hasAttribute('aria-label')) {
        const h = n.querySelector('h1,h2,h3');
        if (h) n.setAttribute('aria-label', h.textContent);
      }
    }
  }).observe(document.body, { childList: true });
})();
