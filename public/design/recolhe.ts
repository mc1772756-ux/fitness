// Menos altura na aba Exercício: os jeitos extras de treinar e os avisos ficam recolhidos,
// com uma linha de resumo à mostra. Avisos de saúde continuam visíveis.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const abertos: Record<string, boolean> = {};

  function agrupar() {
    const caixa = $('exBtns');
    const extras = ['porVoz', 'pouco', 'poucoOp', 'dupla', 'duplaOp'].map($).filter(Boolean);
    if (!$('go') || extras.length < 2 || $('outrasOp')) return;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.id = 'outras';
    botao.className = 'ghost';
    botao.textContent = 'Outras formas de treinar';
    const painel = document.createElement('div');
    painel.id = 'outrasOp';
    painel.append(...extras);
    /* a Pausa de 2 minutos é um botão aqui; o bloco dela abre em tela própria */
    const pausa = document.createElement('button');
    pausa.type = 'button';
    pausa.id = 'pausaAbre';
    pausa.className = 'ghost';
    pausa.textContent = 'Pausa de 2 minutos';
    pausa.hidden = !!pf().care.block;
    pausa.onclick = () => Design.mostrar?.($('pausaS'));
    painel.append(pausa);
    const abrir = (v: boolean) => {
      abertos.outras = v;
      painel.hidden = !v;
      botao.setAttribute('aria-expanded', v);
    };
    botao.onclick = () => abrir(painel.hidden);
    abrir(!!abertos.outras);
    $('go').after(botao);
    ($('mark') || botao).after(painel);
  }

  // o primeiro título (ou parágrafo) vira a linha que abre; o que é de saúde fica fora
  function dobrar(id: string, resumo: (nota: Element) => string, fora: string) {
    const nota = $(id);
    if (!nota || nota.hidden || nota.querySelector(':scope > details')) return;
    const d = document.createElement('details');
    const s = document.createElement('summary');
    s.textContent = resumo(nota);
    d.append(s, ...[...nota.children].filter(e => !e.matches(fora)));
    d.open = !!abertos[id];
    d.addEventListener('toggle', () => (abertos[id] = d.open));
    nota.prepend(d);
    nota.classList.add('dobra');
  }

  Design.aoPintar(() => {
    agrupar();
    dobrar(
      'alivio',
      n => `${n.querySelector('h3')?.textContent}: 1 série a menos`,
      'h3, p.small, button',
    );
    for (const h of $('alivio')?.querySelectorAll('h3') || []) h.remove();
    dobrar('remarca', n => n.querySelector('p')?.textContent.split('.')[0] as string, 'button');
  });
})();
