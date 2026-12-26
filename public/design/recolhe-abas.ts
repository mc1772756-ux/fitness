// Sono e remédios: cada bloco fica numa linha (título e resumo) que abre com um toque.
// Alertas (conflito de remédios, noite ruim) continuam à vista.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const texto = (s: any, q: string) => s.querySelector(q)?.textContent.trim() || '';
  const resumos: Record<string, any> = {
    remSec: (s: any) => {
      const n = s.querySelectorAll('#remLista .item').length;
      return n ? `${n} cadastrado${n > 1 ? 's' : ''}` : '';
    },
    snHora: (s: any) => texto(s, '#snConta p b').replace(/\.$/, ''),
    snPlano: (s: any) => texto(s, '.note h3'),
  };

  function marcar(secao: any) {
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
  function detalhes(hoje: any) {
    const linha = hoje.querySelector(':scope > .row');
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

  function alternar(e: any) {
    const h = e.target.closest('h2[role="button"]');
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
  function vigiar(el: Element | HTMLElement, f: any) {
    if (!el || vistos.has(el)) return;
    vistos.add(el);
    new MutationObserver(() => f(el)).observe(el, { childList: true, subtree: true });
    f(el);
  }

  Design.aoPintar(() => {
    for (const s of document.querySelectorAll('#dormir section, #remSec')) {
      if (s.closest('.grupo') || s.querySelector('#snHoje, details#snDicas')) continue;
      s.classList.add('recolhe');
      vigiar(s, marcar);
    }
    vigiar($('snHoje'), detalhes);
  });
})();
