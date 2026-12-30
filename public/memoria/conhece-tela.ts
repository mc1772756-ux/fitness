// A barra do Início, entre o recado e as quatro linhas. Tocar abre o que falta.
(() => {
  function pedido(): PedidoConhece {
    const p = pf(),
      s = (prof || {}) as Partial<Perfil>,
      m = (docs.memoria || {}) as MemoriaApp;
    /* o que veio de fábrica não conta como resposta */
    const fabrica = DEF as unknown as Record<string, unknown>,
      dele = s as Record<string, unknown>;
    const mudou = (k: string) => !!dele[k] && String(dele[k]) != String(fabrica[k]);
    const base = [
      mudou('obj'),
      mudou('dias'),
      mudou('hora'),
      mudou('local'),
      mudou('hcafe') || mudou('halm') || mudou('hjan'),
    ];
    const gosto = new Set([...p.gosta, ...p.fora, ...Object.keys(p.troca)]);
    const pratos =
      Object.keys(p.food).length + Favoritos.ler().length + (window.Prato?.recusados().size || 0);
    const respostas = new Set([
      ...Object.keys(m.visto || {}),
      ...Object.keys(m.nao || {}),
      ...(m.nunca || []),
    ]);
    const semTreino = !!p.care.block || p.pend;
    return {
      hoje: today(),
      docs,
      salvo: !!prof?.idade,
      base: base.filter(Boolean).length,
      nDias: p.dias.length,
      dias: p.dias.map(Number),
      hora: p.hora,
      sugestoes: MENU.flatMap(([, l]) => l.map(x => x[0])),
      exercicios: gosto.size,
      pratos,
      respostas: respostas.size,
      fora: [
        ...(semTreino ? (['treino', 'hora', 'exercicios'] as IdParte[]) : []),
        ...(p.care.d.renal ? (['pratos'] as IdParte[]) : []),
      ],
    };
  }

  function corpo(r: Conhecimento) {
    if (r.total >= 100) return '<p>Já uso o que você anota. Se eu errar, é só corrigir.</p>';
    const linhas = r.falta
      .slice(0, 3)
      .map(
        x =>
          `<button type="button" class="cn-l" data-aba="${x.aba}"><span><b>${x.nome}</b><br>` +
          `<span class="small dim">${x.como}</span></span>` +
          `<b>+${Math.max(1, Math.round(x.pts * (1 - x.f)))}%</b></button>`,
      );
    const velhos = r.velho.map(x => `<p>Faz tempo que não sei sobre ${x.sei}.</p>`);
    const nota =
      '<p class="small dim">Os últimos 30% só enchem quando eu acerto: seu horário, seus dias, ' +
      'a comida e o treino na medida.</p>';
    return velhos.join('') + '<h3>Para eu acertar mais</h3>' + linhas.join('') + nota;
  }

  let mostrado = '';
  function pintar() {
    const onde = document.getElementById('dia4');
    if (!onde || tab != 'inicio') return;
    let el = document.getElementById('conhece') as HTMLDetailsElement | null;
    if (!el) {
      el = document.createElement('details');
      el.id = 'conhece';
      onde.before(el);
      el.onclick = e => {
        const b = (e.target as Element).closest<HTMLElement>('[data-aba],[data-ver]');
        if (!b) return;
        if (b.dataset.aba) Memoria.ir(b.dataset.aba);
        else Memoria.ir('inicio', 'padroes');
      };
    }
    el.hidden = !!Memoria.ler().off;
    if (el.hidden) return;
    const r = Conhece.conta(pedido()),
      f = Conhece.frase(r.total);
    const novo =
      `<summary><span>${f}</span><b>${r.total}%</b>` +
      `<span class="cn-barra" role="progressbar" aria-label="${f}" aria-valuemin="0" ` +
      `aria-valuemax="100" aria-valuenow="${r.total}"><i style="width:${r.total}%"></i></span>` +
      `</summary><div class="rc">${corpo(r)}` +
      '<button type="button" class="ghost" data-ver="1">Ver o que aprendi</button>' +
      '<p class="small dim">Nada é obrigatório. Doenças e remédios não contam. ' +
      'Fica só neste aparelho.</p></div>';
    if (novo == mostrado) return;
    mostrado = novo;
    const aberta = el.open;
    el.innerHTML = novo;
    el.open = aberta;
  }
  window.Design?.aoPintar(pintar);
})();
