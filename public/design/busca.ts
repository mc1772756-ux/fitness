// Busca geral: acha exercício, receita, música ou ajuste.
(() => {
  const limpo = (s: string) =>
    String(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  // [nome, palavras, aba, elemento]
  const AJUSTES = [
    ['Letras grandes', 'fonte texto maior enxergar', 'ajustes', 'letraOn'],
    ['Modo simples', 'menos coisas facil idoso', 'ajustes', 'simplesOn'],
    ['Tema claro, escuro ou alto contraste', 'aparencia', 'ajustes', 'aparenciaS'],
    ['Cores do app', 'aparencia', 'ajustes', 'cor'],
    ['Boneco: pele e cabelo', 'figura', 'ajustes', 'aparenciaS'],
    ['Cenário do treino', 'praia parque academia', 'ajustes', 'cenarioS'],
    ['Vibração', 'vibrar tremer', 'ajustes', 'vibraOn'],
    ['Descanso entre as séries', 'intervalo pausa', 'ajustes', 'descanso'],
    ['Sons', 'volume silencio', 'ajustes', 'somOn'],
    ['Modo jogo', 'niveis missoes', 'ajustes', 'modoJogoS'],
    ['Backup dos dados', 'salvar restaurar outro celular', 'ajustes', 'bkS'],
    ['Apagar meus dados', 'excluir limpar', 'ajustes', 'wipe'],
    ['Fotos de progresso', 'antes depois', 'perfil', 'progS'],
    ['Medidas: peso, pressão e glicemia', 'balanca acucar', 'perfil', 'medS'],
    ['Relatório do mês', 'pdf medico consulta', 'perfil', 'relS'],
    ['Objetivo, dias e saúde', 'perfil respostas remedio doenca horario', 'perfil', 'f'],
    ['Calendário', 'agenda historico mes', 'agenda', 'cal'],
    ['Plano de 12 semanas', 'programa fases', 'agenda', 'plano'],
    ['Linha do tempo', 'evolucao historico', 'agenda', 'linhaS'],
    ['Diário de cargas', 'peso halter recorde', 'agenda', 'diario'],
    ['Teste do mês', 'avaliacao forca folego', 'agenda', 'teste'],
    ['Lembretes no calendário', 'aviso alarme agenda', 'agenda', 'icsS'],
    ['Notificações', 'aviso lembrete notificacao', 'ajustes', 'avisosS'],
    ['Mapa do corpo', 'musculos', 'exercicio', 'mapa'],
    ['Música e playlists', 'spotify youtube rock', 'exercicio', 'musS'],
    ['Cardápio', 'comida refeicao receita', 'dieta', 'menuSec'],
    ['Lista de compras', 'mercado feira', 'dieta', 'semSec'],
    ['Água', 'copo beber refrigerante suco bebida', 'dieta', 'wPlus'],
    ['Sono', 'dormir noite', 'dormir', 'dormir'],
  ];
  /* a receita da busca segue as mesmas travas do cardápio: alergia e aparelho */
  function liberada(nome: string, ing: string, preparo: string) {
    const chaves = ing
      .split(' ')
      .map(i => i.split(':')[0])
      .join(' ');
    const x = [nome, 0, 0, '', chaves, '', preparo] as unknown as Prato;
    return !window.Alergia?.prato(pf(), x) && !window.Equipamentos?.falta(x).length;
  }
  function indice() {
    const l = [];
    for (const [id, e] of Object.entries<Exercicio>(EX)) {
      if (id[0] != '_') l.push({ t: 'Exercício', n: e.n, p: e.m, id });
    }
    const vistas = new Set();
    const blocos = (window.RECEITAS?.menu || []).flat(2);
    for (const item of blocos.flatMap((b: string) => String(b).split('\n'))) {
      const [nome, ing, preparo] = String(item).split('|');
      if (preparo && !vistas.has(nome) && liberada(nome, ing, preparo))
        vistas.add(nome) && l.push({ t: 'Receita', n: nome, p: '', preparo });
    }
    for (const [id, lista] of Object.entries<Musica[]>(window.Banda?.ACERVO || {})) {
      for (const m of lista) l.push({ t: 'Música', n: m.nome, p: EX[id]?.n || id, frase: m.frase });
    }
    for (const [n, p, aba, el] of AJUSTES) {
      if ($(el) && !Design.escondido?.($(el), aba)) l.push({ t: 'Ir para', n, p, aba, el });
    }
    return l;
  }
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.id = 'lupa';
  botao.setAttribute('aria-label', 'Buscar no app');
  botao.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>';
  document.body.append(botao);
  let antes = 0;
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      if (Math.abs(y - antes) < 8 && y > 60) return;
      botao.classList.toggle('sumida', y > 60 && y > antes);
      antes = y;
    },
    { passive: true },
  );
  const d = document.createElement('dialog');
  d.id = 'busca';
  d.setAttribute('aria-label', 'Buscar no app');
  d.innerHTML =
    '<div class="busca-caixa"><div class="row" style="flex-wrap:nowrap">' +
    '<input type="search" id="buscaQ" placeholder="Exercício, receita, música ou ajuste" ' +
    'aria-label="O que você procura">' +
    '<button type="button" class="link" id="buscaX">Fechar</button></div>' +
    '<p class="small" id="buscaN" role="status"></p><ul id="buscaR"></ul></div>';
  document.body.append(d);
  const q = d.querySelector('#buscaQ'),
    lista = d.querySelector('#buscaR');
  interface Achado {
    /** Exercício, Receita, Música ou Ir para */
    t: string;
    n: string;
    p: string;
    id?: string;
    preparo?: string;
    frase?: string;
    aba?: string;
    el?: string;
  }
  let itens: Achado[] = [],
    achados: Achado[] = [];
  function procurar() {
    const termos = limpo(q!.value).split(/\s+/).filter(Boolean);
    achados = termos.length
      ? itens.filter(i => termos.every(t => limpo(`${i.n} ${i.p} ${i.t}`).includes(t))).slice(0, 30)
      : itens.filter(i => i.t == 'Ir para').slice(0, 8);
    lista!.innerHTML = achados
      .map(
        (i, n) =>
          `<li><button type="button" data-n="${n}"><small>${i.t}</small><b>${esc(i.n)}</b></button></li>`,
      )
      .join('');
    d.querySelector('#buscaN')!.textContent = termos.length
      ? achados.length
        ? `${achados.length} ${achados.length == 1 ? 'resultado' : 'resultados'}`
        : 'Nada encontrado.'
      : 'Atalhos';
  }
  function detalhe(i: Achado, li: Element) {
    if (li.querySelector('.det')) return li.querySelector('.det')!.remove();
    const div = document.createElement('div');
    div.className = 'det';
    if (i.t == 'Exercício') {
      const e = EX[i.id!];
      const antes = corpo;
      corpo = pf().sexo;
      div.innerHTML =
        `<svg class="fig" viewBox="20 -14 160 166" aria-hidden="true">${draw(i.id!, 0)}</svg><p>${e.m}.</p>` +
        `<ol>${e.s.map(s => `<li>${s}</li>`).join('')}</ol><p><b>Erro comum:</b> ${e.e}</p>` +
        `<p><b>Para facilitar:</b> ${e.l}</p>` +
        (e.d ? `<p><b>Para dificultar:</b> ${e.d}</p>` : '');
      corpo = antes;
    } else if (i.t == 'Receita') div.innerHTML = `<p>${esc(i.preparo)}</p>`;
    else div.innerHTML = `<p>${esc(i.frase || '')}</p><p>Toca no exercício: ${esc(i.p)}.</p>`;
    li.append(div);
  }
  function ir(i: Achado) {
    d.close();
    if (location.hash != '#' + i.aba) location.hash = i.aba!;
    setTimeout(() => {
      const el = $(i.el!);
      if (!el) return;
      Design.mostrar?.(el);
      // abre todos os blocos recolhidos em volta do alvo
      for (let d = el.closest('details'); d; d = d.parentElement!.closest('details')) d.open = true;
      const alvo = el.closest('.chips,section,#verS,form') || el;
      alvo.scrollIntoView({ block: 'center' });
    }, 80);
  }
  lista!.onclick = e => {
    const b = e.target!.closest('[data-n]');
    if (!b) return;
    const i = achados[b.dataset.n];
    if (i.t == 'Ir para') ir(i);
    else detalhe(i, b.parentElement);
  };
  botao.onclick = () => {
    itens = indice() as Achado[];
    q!.value = '';
    procurar();
    d.showModal();
    q!.focus();
  };
  q!.oninput = procurar;
  d.querySelector('#buscaX')!.onclick = () => d.close();
})();
