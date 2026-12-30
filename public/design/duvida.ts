// Explicações do app inteiro: ficam guardadas num "?" ao lado do título e abrem com um toque ou ao segurar.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const ESPERA = 450;
  const perto = (s: string, q: string) =>
    document.querySelector(s)?.closest('section')?.querySelector(q);
  // [explicações, título que recebe o "?"]
  const GRUPOS = [
    ['#listSub', '#listTitle'],
    ['#musAppS > p:not([role])', '#musAppS h2'],
    ['#musS > p.dim', '#musS h2'],
    ['#dieta .hero .txt > p, #comoPrato', '#dieta h1'],
    ['#goalNote, #nutSrc, #gastoConta, #gastoDica', () => perto('#nut', 'h2')],
    ['#foraSec > p', '#foraSec > summary b'],
    ['#suplInfo', '#suplT'],
    ['#suplInfoP', '#suplBox legend'],
    ['#menuSub', '#menuSec h2'],
    ['#despensa > p', '#despensa > summary b'],
    ['#semSub', '#semSec h2'],
    ['#comprasNota', '#semSec h3'],
    ['#remSec > p.explica', '#remSec > h2'],
    ['#agSub', '#agenda > summary h2'],
    ['#icsS > p', '#icsS h2'],
    ['#perfSub', '#perfil h1'],
    ['#medS > p.dim', '#medS h2'],
    ['#modoJogoS > p', '#modoJogoS h2'],
    ['#privT', () => perto('#privT', 'h2')],
    ['#snHoje > p.dim, #snHoje ~ p.small', '#snHoje > h2'],
    ['#snPlano > p.dim', '#snPlano > h2'],
    ['#snCoc > p.small:not([role])', () => perto('#snCoc', 'h2')],
    ['#dormir h2 + p:has(+ #snSom)', () => perto('#snSom', 'h2')],
    ['#objS .tudo > p.dim', '#objS .tudo > summary h2'],
    ['#porque .tudo > p.dim.small', '#porque .tudo > summary h2'],
    ['#rotD > p.dim.small, #rotD > div > p.dim.small', '#rotD > summary h2'],
    ['#ajudaCintura', 'label:has(> #cintura)'],
    ['#ajudaMusculos', 'label:has(> #panturrilha)'],
    ['#saudeIntro', () => $('saudeIntro')?.closest('section')?.querySelector('h2')],
  ];

  const titulo = (alvo: string | (() => Element | null | undefined)) =>
    typeof alvo == 'function' ? alvo() : document.querySelector(alvo);
  const escondido = (el: Element) => !!el.closest('[hidden]');

  const caixa = document.createElement('dialog');
  caixa.id = 'duvida';
  caixa.setAttribute('aria-label', 'Explicação');
  caixa.innerHTML = '<div></div><button type="button" class="ghost">Fechar</button>';
  document.body.append(caixa);
  caixa.onclick = (e: MouseEvent) => e.target!.closest('button, a') && caixa.close();

  function abrir(explica: string) {
    const textos = [...document.querySelectorAll(explica)]
      .filter(el => !escondido(el))
      .map(el => {
        const c = el.cloneNode(true) as Element;
        for (const x of [c, ...c.querySelectorAll('[id]')]) x.removeAttribute('id');
        c.classList.remove('explicado');
        return c;
      });
    caixa.querySelector('div')!.replaceChildren(...textos);
    if (!caixa.open) caixa.showModal();
  }

  function botao(explica: string, nome: string) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'duvida';
    b.textContent = '?';
    b.setAttribute('aria-label', 'Explicação: ' + nome);
    b.dataset.explica = explica;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const soltar = () => clearTimeout(espera);
    b.onpointerdown = () => {
      soltar();
      espera = setTimeout(() => abrir(explica), ESPERA);
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = soltar;
    b.oncontextmenu = (e: Event) => e.preventDefault();
    b.onclick = (e: MouseEvent) => {
      // o "?" mora em títulos que abrem e fecham: o toque não chega neles
      e.preventDefault();
      e.stopPropagation();
      abrir(explica);
    };
    return b;
  }

  function arrumar() {
    for (const [explica, alvo] of GRUPOS) {
      const textos = [...document.querySelectorAll(explica as string)];
      if (!textos.length) continue;
      for (const t of textos) if (!t.classList.contains('explicado')) t.classList.add('explicado');
      const h = titulo(alvo);
      if (!h) continue;
      let b = [...h.querySelectorAll<HTMLElement>('.duvida')].find(
        x => x.dataset.explica === explica,
      );
      if (!b) {
        b = botao(explica as string, h.textContent!.trim());
        h.append(b);
      }
      const some = textos.every(escondido);
      if (b.hidden !== some) b.hidden = some;
    }
  }

  new MutationObserver(arrumar).observe(document.body, {
    childList: true,
    subtree: true,
    attributeFilter: ['hidden'],
  });
  Design.aoPintar(arrumar);
})();
