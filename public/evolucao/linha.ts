// Linha do tempo da evolução: resumo na Agenda e tela cheia para rolar.
(() => {
  const $ = (id: string) => document.getElementById(id);
  const MESES = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const FILTROS = [
    ['tudo', 'Tudo'],
    ['peso', 'Peso'],
    ['foto', 'Fotos'],
    ['recorde', 'Recordes'],
  ];
  let filtro = 'tudo',
    dados: PedidoLinha = { docs: {}, hoje: '', semPeso: false, nomes: id => id },
    fotos: FotoProgresso[] = [];

  const escapar = (s?: string) => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const data = (iso: string) => new Date(`${iso}T12:00`);
  const dia = (iso: string) => `${+iso.slice(8)} de ${MESES[+iso.slice(5, 7) - 1].toLowerCase()}`;
  const mes = (iso: string) => `${MESES[+iso.slice(5, 7) - 1]} de ${iso.slice(0, 4)}`;
  const dias = (de: string, ate: string) => Math.round((+data(ate) - +data(de)) / 864e5) + 1;
  const eventos = () => LinhaDados.eventos({ ...dados, fotos });

  function resumo(ev: EventoLinha[]) {
    const pesos = ev.filter(e => e.tipo === 'peso');
    const n = (t: string) => ev.filter(e => e.tipo === t).length;
    const treinos = Object.values(dados.docs).filter(v => v.type === 'treino').length;
    const blocos = [
      [dias(ev[0].date, dados.hoje), 'dias'],
      [treinos, treinos === 1 ? 'treino' : 'treinos'],
      [n('recorde'), n('recorde') === 1 ? 'recorde' : 'recordes'],
    ];
    if (pesos.length > 1) {
      const d = pesos.at(-1)!.kg! - pesos[0].kg!;
      const sinal = d > 0.04 ? '+' : d < -0.04 ? '−' : '';
      blocos.push([sinal + LinhaDados.num(Math.abs(d)), 'kg']);
    }
    return blocos.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('');
  }

  function imagens(lista: FotoProgresso[]) {
    return lista
      .map(
        (f: FotoProgresso) => `
          <figure>
            <img src="${escapar(f.img)}" alt="Foto de ${escapar(f.pose)}" loading="lazy">
            <figcaption>${escapar(f.pose)}</figcaption>
          </figure>`,
      )
      .join('');
  }

  function cartao(e: EventoLinha) {
    const corpo =
      e.tipo === 'foto'
        ? `<div class="lt-fotos">${imagens(e.lista!)}</div>`
        : `${e.nome ? `<em>${escapar(e.nome)}</em>` : ''}
           <strong>${escapar(e.titulo)}</strong>
           <span>${escapar(e.nota)}</span>`;
    const selo = (
      { peso: 'Peso', foto: 'Fotos', recorde: 'Recorde', marco: 'Marco' } as Record<string, string>
    )[e.tipo];
    return `
      <li class="lt-${e.tipo}">
        <time datetime="${e.date}">${dia(e.date)}<i>${selo}</i></time>
        ${corpo}
      </li>`;
  }

  function corpo(ev: EventoLinha[]) {
    const l = ev.filter(e => filtro === 'tudo' || e.tipo === filtro);
    if (!l.length) return '<p class="lt-vazio">Nada anotado aqui ainda.</p>';
    let atual = '';
    const itens = l.map(e => {
      const m = mes(e.date);
      const titulo = m === atual ? '' : `<li class="lt-mes"><h3>${m}</h3></li>`;
      atual = m;
      return titulo + cartao(e);
    });
    return `<ol class="lt-trilho">${itens.join('')}<li class="lt-hoje">Hoje</li></ol>`;
  }

  function desenharTela() {
    const d = $('linhaDlg');
    if (!d?.open) return;
    const ev = eventos();
    $('ltResumo')!.innerHTML = ev.length ? resumo(ev) : '';
    $('ltFiltros')!.innerHTML = FILTROS.filter(([v]) => v !== 'peso' || !dados.semPeso)
      .map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" aria-pressed="${v === filtro}">${t}</button>`,
      )
      .join('');
    $('ltCorpo')!.innerHTML = corpo(ev);
  }

  function criarTela() {
    const d = document.createElement('dialog');
    d.id = 'linhaDlg';
    d.setAttribute('aria-label', 'Linha do tempo da evolução');
    d.innerHTML = `
      <header>
        <div class="lt-topo">
          <h2>Sua evolução</h2>
          <button type="button" id="ltFechar">Fechar</button>
        </div>
        <div id="ltResumo" class="lt-resumo"></div>
      </header>
      <div class="lt-barra">
        <div id="ltFiltros" role="group" aria-label="Mostrar"></div>
        <button type="button" id="ltFim">Hoje ↓</button>
      </div>
      <div id="ltCorpo"></div>`;
    document.body.append(d);
    $('ltFechar')!.onclick = () => d.close();
    $('ltFim')!.onclick = () => d.scrollTo({ top: d.scrollHeight, behavior: 'smooth' });
    $('ltFiltros')!.onclick = e => {
      const v = e.target!.closest('[data-v]')?.dataset.v;
      if (!v) return;
      filtro = v;
      desenharTela();
      d.scrollTo(0, 0);
    };
    addEventListener('hashchange', () => d.close());
  }

  function desenharChamada() {
    const s = $('linhaS');
    if (!s) return;
    const ev = eventos();
    s.innerHTML = `
      <h2>Linha do tempo</h2>
      <p class="dim" style="margin:6px 0 12px">
        ${ev.length ? `Do seu primeiro dia, ${dia(ev[0].date!)}, até hoje.` : ''}
      </p>
      ${
        ev.length
          ? '<button type="button" class="btn" id="ltAbrir">Ver minha ' + 'evolução</button>'
          : window.Vazio?.html('linha', 'Seu primeiro ponto nasce hoje.', {
              nome: 'Anotar meu peso',
              ir: 'perfil',
            })
      }`;
    const b = $('ltAbrir');
    if (b)
      b.onclick = () => {
        $('linhaDlg')!.showModal();
        desenharTela();
        $('linhaDlg')!.scrollTo(0, 0);
      };
  }

  // Chamado a cada render(). As fotos vêm só do aparelho, quando o módulo delas existe.
  async function pintar(novos: PedidoLinha) {
    dados = novos;
    if (!$('linhaDlg')) criarTela();
    desenharChamada();
    desenharTela();
    try {
      const l = (await window.Fotos?.todas()) || [];
      if (l.map((f: FotoProgresso) => f.id).join() === fotos.map(f => f.id).join()) return;
      fotos = l;
      desenharChamada();
      desenharTela();
    } catch {
      /* sem acesso às fotos: a linha segue sem elas */
    }
  }

  globalThis.Linha = { pintar };
})();
