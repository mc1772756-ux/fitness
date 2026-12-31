// Sono e remédios: cada bloco fica numa linha (título e resumo) que abre com um toque.
// Alertas (conflito de remédios, noite ruim) continuam à vista.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const texto = (s: Element, q: string) => s.querySelector(q)?.textContent.trim() || '';
  const resumos: Record<string, (s: Element) => string> = {
    remSec: (s: Element) => {
      const n = s.querySelectorAll('#remLista .item').length;
      return n ? `${n} cadastrado${n > 1 ? 's' : ''}` : '';
    },
    snHora: (s: Element) => texto(s, '#snConta p b').replace(/\.$/, ''),
    snPlano: (s: Element) => texto(s, '.note h3'),
  };

  function marcar(secao: HTMLElement) {
    const h = secao.querySelector(':scope > h2');
    if (!h) return;
    if (!h.tabIndex || h.tabIndex < 0) {
      h.tabIndex = 0;
      h.setAttribute('role', 'button');
    }
    h.setAttribute('aria-expanded', secao.classList.contains('aberta'));
    const r = resumos[secao.id]?.(secao) || '';
    if (h.dataset.resumo !== r) h.dataset.resumo = r;
  }

  // na pergunta do dia ficam os três botões; horas e fatores abrem à parte
  function detalhes(hoje: Element) {
    const linha = hoje.querySelector(':scope > .row');
    respondida(hoje, linha);
    if (!linha || hoje.querySelector('#snMais')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'snMais';
    b.className = 'link';
    b.textContent = 'Horas e detalhes (opcional)';
    b.setAttribute('aria-expanded', hoje.classList.contains('aberta'));
    b.onclick = () => b.setAttribute('aria-expanded', hoje.classList.toggle('aberta'));
    linha.after(b);
    hoje.classList.add('dobravel');
  }

  /* a pergunta vem no Início; aqui fica a resposta, com um "mudar" */
  function respondida(hoje: Element, linha: Element | null) {
    const tem = !!linha?.querySelector('[data-como][aria-pressed="true"]');
    hoje.classList.toggle('respondido', tem);
    if (!tem || !linha || linha.querySelector('#snMudar')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'snMudar';
    b.className = 'link';
    b.textContent = 'mudar';
    b.onclick = () => b.setAttribute('aria-expanded', hoje.classList.toggle('mudar'));
    linha.append(b);
  }

  function alternar(e: Event) {
    const h = e.target!.closest('h2[role="button"]');
    const secao = h?.parentElement;
    if (!secao?.classList.contains('recolhe')) return;
    e.preventDefault();
    secao.classList.toggle('aberta');
    marcar(secao);
  }
  document.addEventListener('click', alternar);
  document.addEventListener('keydown', e => {
    if (e.key == 'Enter' || e.key == ' ') alternar(e);
  });

  const vistos = new WeakSet();
  function vigiar(el: HTMLElement, f: (el: HTMLElement) => void) {
    if (!el || vistos.has(el)) return;
    vistos.add(el);
    new MutationObserver(() => f(el)).observe(el, { childList: true, subtree: true });
    f(el);
  }

  Design.aoPintar(() => {
    for (const s of document.querySelectorAll<HTMLElement>('#dormir section, #remSec')) {
      if (s.closest('.grupo') || s.id == 'snSete' || s.querySelector('#snHoje, details#snDicas'))
        continue;
      s.classList.add('recolhe');
      vigiar(s, marcar);
    }
    vigiar($('snHoje'), detalhes);
  });
})();
