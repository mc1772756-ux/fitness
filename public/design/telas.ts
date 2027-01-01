// Ícones na barra de baixo e cartões: cada parte grande de uma aba abre em tela própria.
(() => {
  // dia feito é um ✓, não um X (que parece erro)
  IC.ok = '<path d="m4 12.500 5 5L20 6.500"/>';
  for (const a of document.querySelectorAll('nav a'))
    a.insertAdjacentHTML('afterbegin', Icones.svg(a.hash.slice(1)));

  if (Design.ler('novastelas') == '0') return;
  // [aba, id, título, o que tem dentro, blocos, onde a lista de cartões entra]
  const agenda = () => $('agenda').querySelector(':scope > .wrap');
  const bloco = (sel: string) => () => $(sel)?.closest('section');
  const CARTOES: [string, string, string, string, (() => HTMLElement | null)[]][] = [
    [
      'agenda',
      'calendario',
      'Calendário',
      'Treinos do mês, dia por dia',
      [() => $('cal').closest('.cols')],
    ],
    [
      'agenda',
      'evolucao',
      'Evolução',
      'Linha do tempo, semanas, cargas, testes e padrões',
      [
        () => $('linhaS'),
        () => $('retroS'),
        () => $('sem').closest('.cols'),
        bloco('diario'),
        bloco('volume'),
        bloco('teste'),
        () => $('mapa').closest('section') || $('mapa'),
        () => $('padroes'),
      ],
    ],
    [
      'exercicio',
      'planos',
      'Planos e treinos',
      '12 semanas, objetivos e treinos prontos',
      [bloco('plano'), () => $('objS'), () => $('prontos')],
    ],
    [
      'exercicio',
      'quanto',
      'Como seu treino é montado',
      'Dias, horários, metas e o porquê',
      [() => $('facts').closest('aside'), () => $('porque')],
    ],
    ['exercicio', 'pausa', 'Pausa de 2 minutos', 'Para quem fica sentado', [() => $('pausaS')]],
    ['exercicio', 'gostos', 'Meus gostos', 'Exercícios preferidos', [() => $('gostos')]],
    [
      'exercicio',
      'musica',
      'Música',
      'Do app, Spotify ou YouTube',
      [() => $('musAppS'), () => $('musS')],
    ],
    ['ajustes', 'lembretes', 'Lembretes', 'Avisos no calendário do celular', [() => $('icsS')]],
    ['dieta', 'fora', 'Comer fora ou pedir', 'Sushi, pizza, árabe e mais', [bloco('foraSec')]],
    ['dieta', 'remedios', 'Meus remédios', 'Horários e avisos', [() => $('remSec')]],
    [
      'dieta',
      'cardapio',
      'Cardápio de hoje',
      'Refeições sugeridas e receitas',
      [() => $('menuSec')],
    ],
    ['dieta', 'semana', 'Semana e compras', 'Lista de mercado', [() => $('semSec')]],
    ['perfil', 'medidas', 'Minhas medidas', 'Peso, pressão e glicemia', [() => $('medS')]],
    [
      'perfil',
      'relatorio',
      'Relatório do mês',
      'PDF e resumo para o médico',
      [() => $('relS'), () => $('resumoS')],
    ],
    ['ajustes', 'avisos', 'Notificações', 'Lembretes com o app fechado', [() => $('avisosS')]],
    ['ajustes', 'treino', 'Treino', 'Vibração e descanso', [() => $('treinoS')]],
    [
      'ajustes',
      'aparencia',
      'Aparência e sons',
      'Tema, boneco, cenário e cores',
      [() => $('aparenciaS'), () => $('cenarioS'), bloco('cor'), bloco('somOn')],
    ],
    ['ajustes', 'jogo', 'Modo jogo', 'Níveis e missões', [() => $('modoJogoS')]],
    ['perfil', 'fotos', 'Fotos de progresso', 'Antes e depois, só no aparelho', [() => $('progS')]],
    [
      'ajustes',
      'dados',
      'Backup e meus dados',
      'Guardar, restaurar ou apagar',
      [() => $('bkS'), bloco('privT')],
    ],
  ];
  const ANTES: Record<string, () => Element | null> = {
    agenda: () => agenda()!.firstElementChild,
    exercicio: () => $('jogo'),
    dieta: () => $('menuSec'),
    perfil: () => $('medS'),
    ajustes: () => $('treinoS'),
  };
  // título que abre cada grupo de cartões, antes do primeiro dele
  const GRUPOS: Record<string, string> = { calendario: 'Meu plano', evolucao: 'Minha evolução' };
  const grades: Record<string, HTMLElement> = {};
  function grade(aba: string) {
    if (grades[aba]) return grades[aba];
    const ref = ANTES[aba]();
    const d = document.createElement('div');
    d.className = 'cartoes';
    d.dataset.aba = aba;
    ref!.before(d);
    return (grades[aba] = d);
  }
  const simples = () => document.documentElement.hasAttribute('data-simples');
  const some = (el: HTMLElement | null) =>
    !el || el.hidden || (simples() && el.matches('#musS,#semSec,#modoJogoS'));

  let aberto: string | null = null;
  /* plano de 12 semanas vai para o Exercício; mapa e padrões, para a Evolução; os lembretes,
     para os Ajustes. São os mesmos blocos, só em outro lugar. */
  function mudarDeCasa() {
    const levar = (el: Element | null | undefined, antes: Element | null | undefined) => {
      if (el && antes && el.parentElement != antes.parentElement) antes.before(el);
    };
    levar(bloco('plano')(), $('objS'));
    const fim = $('diario')?.closest('section');
    levar($('mapa')?.closest('section') || $('mapa'), fim);
    levar($('padroes'), fim);
    levar($('icsS'), $('treinoS'));
    /* o lembrete da Pausa mora junto dos outros */
    const ics = $('icsS');
    if (ics && !ics.contains($('pausaAviso')))
      ics.append($('pausaAviso').closest('label')!, $('pausaIcs'));
  }

  function montar() {
    mudarDeCasa();
    for (const [aba, id, titulo, sub, partes] of CARTOES) {
      const els = partes.map(f => f()).filter(Boolean);
      for (const el of els) el!.dataset.cartao = id;
      const g = grade(aba);
      let b = g.querySelector(`[data-abre="${id}"]`);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.dataset.abre = id;
        b.innerHTML = `<span><b>${titulo}</b><small>${sub}</small></span><i aria-hidden="true">›</i>`;
        b.onclick = () => abrir(id);
        if (GRUPOS[id])
          g.append(Object.assign(document.createElement('h2'), { textContent: GRUPOS[id] }));
        g.append(b);
      }
      b.hidden = els.every(some);
    }
    window.Uso?.arrumar();
    if (aberto) isolar();
  }
  // Na tela do cartão fica só o caminho até os blocos dele
  function limpar() {
    for (const e of document.querySelectorAll('.fora')) e.classList.remove('fora');
    for (const e of document.querySelectorAll('.aberto-cartao'))
      e.classList.remove('aberto-cartao');
    for (const m of document.querySelectorAll('main')) m.classList.remove('em-cartao');
  }
  function isolar() {
    limpar();
    const els = [...document.querySelectorAll<HTMLElement>(`[data-cartao="${aberto}"]`)];
    if (!els.length) return;
    const main = els[0].closest('main'),
      caminho = new Set<Element>();
    main!.classList.add('em-cartao');
    for (const el of els) {
      el.classList.add('aberto-cartao');
      for (let x: Element | null = el; x && x != main; x = x.parentElement) caminho.add(x);
    }
    for (const x of caminho) {
      for (const irmao of x.parentElement!.children)
        if (!caminho.has(irmao) && irmao != voltar) irmao.classList.add('fora');
    }
    main!.prepend(voltar);
    /* o que estava recolhido já chega aberto na tela do cartão */
    for (const el of els) {
      const d = el.matches('details') ? el : el.querySelector(':scope > details');
      if (d) (d as HTMLDetailsElement).open = true;
      if (el.matches('.recolhe')) el.classList.add('aberta');
    }
    const agenda = els[0].closest('details#agenda') as HTMLDetailsElement | null;
    if (agenda) agenda.open = true;
  }
  const voltar = document.createElement('button');
  voltar.type = 'button';
  voltar.id = 'voltarCartao';
  voltar.textContent = '‹ Voltar';
  voltar.onclick = () => (history.state?.cartao ? history.back() : fechar());
  let origem = 0;
  function abrir(id: string) {
    montar();
    window.Uso?.abriu(id);
    origem = scrollY;
    aberto = id;
    try {
      history.pushState({ cartao: id }, '');
    } catch {
      /* sem histórico: o botão Voltar do app continua valendo */
    }
    isolar();
    scrollTo(0, 0);
    voltar.focus({ preventScroll: true });
  }
  function fechar(focar = true) {
    if (!aberto) return;
    const id = aberto;
    aberto = null;
    limpar();
    voltar.remove();
    if (focar) {
      scrollTo(0, origem);
      const b = document.querySelector<HTMLElement>(`[data-abre="${id}"]`);
      b?.closest('.mais-cartoes')?.setAttribute('open', '');
      b?.focus({ preventScroll: true });
    }
  }
  addEventListener('popstate', () => {
    if (history.state?.cartao) {
      aberto = history.state.cartao;
      isolar();
    } else fechar();
  });
  addEventListener('hashchange', () => fechar(false));
  // Tocar na aba atual volta para a lista
  for (const s of ['nav', '#eu']) {
    document.querySelector(s)!.addEventListener('click', e => {
      if (e.target!.closest('a[aria-current]')) fechar(false);
    });
  }
  Design.aoPintar(montar);
  montar();
  // O que está escondido agora (modo simples, sem fotos) não aparece na busca
  Design.escondido = (el: HTMLElement, aba: string) =>
    (simples() && aba == 'agenda') || some(el.closest('[data-cartao]') || el);
  // Outras partes (a busca) abrem o cartão que contém um elemento
  Design.mostrar = (el: HTMLElement) => {
    const dono = el.closest('[data-cartao]');
    if (dono) abrir(dono.dataset.cartao);
    else fechar(false);
  };
})();
