// Aba Sono: o sono ideal da pessoa, o teste de 1 semana e o quarto.
(() => {
  const MUDANCAS: Record<string, string> = {
    cafe: 'Sem café depois das 14h',
    tela: 'Sem tela na cama',
    alcool: 'Sem bebida alcoólica',
    jantar: 'Jantar mais cedo',
    horario: 'Deitar e levantar na mesma hora',
  };
  const QUARTO: [string, string, string][] = [
    ['luz', 'Entra luz?', 'Cubra a janela com um pano escuro ou use uma máscara de dormir.'],
    ['barulho', 'Tem barulho?', 'Teste um protetor de ouvido ou um ventilador ligado.'],
    ['calor', 'Faz calor?', 'Deixe o ar correr, use roupa de cama leve e tome um banho morno.'],
    [
      'colchao',
      'O colchão incomoda?',
      'Vire o colchão ou ajuste o travesseiro. Se trocar, prefira firmeza média.',
    ],
  ];
  const NIVEIS = ['Não', 'Um pouco', 'Muito'];
  const vazio = (t: string) => `<p class="dim" style="margin-top:6px">${t}</p>`;
  const nota = (t: string) => `<p class="small dim" style="margin-top:8px">${t}</p>`;
  const virgula = (v: number) => v.toFixed(1).replace('.', ',');

  type Trocar = (el: Element | null, html: string) => void;

  function meu({ docs, hoje }: PedidoSono, minimo: number) {
    const x = window.SonoPlanos.meuSono(docs, hoje);
    const g = x.melhor;
    if (!g)
      return vazio(
        `${x.noites} de 14 noites com horas e como acordou. Anote também o treino ` +
          `para ver com quantas horas você fica melhor.`,
      );
    const horas = g.h === 9 ? '9 ou mais' : g.h === 4 ? 'menos de 5' : String(g.h);
    return (
      `<p style="margin-top:6px"><b>Seu melhor: ${horas} horas.</b></p>` +
      (g.como
        ? `<p>Acordou bem em ${Math.round((g.bem / g.como) * 100)}% dessas noites.</p>`
        : '') +
      (g.t ? `<p>O treino foi bem em ${g.bons} de ${g.t}.</p>` : '') +
      (g.h < minimo ? `<p>Para a sua idade, o app não sugere menos que ${minimo} horas.</p>` : '') +
      nota('É o que apareceu junto nas suas anotações, não prova a causa.')
    );
  }

  const opcoes = (p: Perfil) =>
    Object.entries(MUDANCAS).filter(([k]) => k !== 'jantar' || (p.nums !== 'nao' && !care(p).hipo));

  function teste(c: PedidoSono) {
    const t = c.docs.testesono,
      A = window.SonoAnalise;
    const outro = window.Cerebro?.compromisso(c.hoje);
    if (!t && outro)
      return vazio('Você já tem um teste de 7 dias em andamento. Termine o atual primeiro.');
    if (!t)
      return (
        vazio('Mude uma coisa por 7 dias e compare com a semana anterior.') +
        `<div class="row" style="margin-top:10px">${opcoes(c.prof)
          .map(([k, l]) => `<button type="button" class="ghost" data-teste="${k}">${l}</button>`)
          .join('')}</div>`
      );
    const dia = Math.round((Date.parse(c.hoje) - Date.parse(t.date!)) / 864e5);
    const titulo = `<p style="margin-top:6px"><b>${MUDANCAS[t.muda as string] ?? 'Teste'}</b></p>`;
    const fez = (t.fez || {}) as Record<string, number>;
    const feitos = Object.values(fez).filter(Boolean).length;
    const sair = `<button type="button" class="link" data-teste="parar">`;
    if (dia >= 8) {
      const { antes, depois } = window.SonoPlanos.comparar(c.docs, t.date!, window.Sono!.ruim);
      const linha = (nome: string, x: typeof antes) =>
        `<div class="item"><span>${nome}</span><b style="text-align:right">` +
        `${x.media ? virgula(x.media) + ' h, ' : ''}${x.ruins} de ${x.noites} ruins</b></div>`;
      return (
        titulo +
        (antes.noites < 3 || depois.noites < 3
          ? vazio('Faltaram noites anotadas para comparar (3 em cada semana).')
          : linha('Semana antes', antes) +
            linha('Semana do teste', depois) +
            nota(`Você cumpriu ${feitos} de 7 dias. Duas semanas não provam a causa.`)) +
        sair +
        `Fazer outro teste</button>`
      );
    }
    const ontem = A.somaDia(c.hoje, -1);
    return (
      titulo +
      `<p>${dia ? `Dia ${dia} de 7.` : 'Começa hoje.'}</p>` +
      (dia
        ? `<p class="lab" style="margin-top:8px">Conseguiu ontem?</p><div class="row">` +
          [1, 0]
            .map(
              v =>
                `<button type="button" class="${fez[ontem] === v ? 'btn' : 'ghost'}" ` +
                `data-fez="${v}" aria-pressed="${fez[ontem] === v}">${v ? 'Sim' : 'Não'}</button>`,
            )
            .join('') +
          `</div>`
        : '') +
      sair +
      `Parar o teste</button>`
    );
  }

  function quarto(docs: Record<string, Registro>) {
    const q = (docs.quarto?.q || {}) as Record<string, number>;
    const respondidas = QUARTO.filter(([k]) => q[k] !== undefined).length;
    const pior = QUARTO.filter(([k]) => q[k] > 0).sort((a, b) => q[b[0]] - q[a[0]])[0];
    return (
      QUARTO.map(
        ([k, pergunta]) =>
          `<p class="lab" style="margin-top:10px">${pergunta}</p><div class="row">` +
          NIVEIS.map(
            (n, v) =>
              `<button type="button" class="${q[k] === v ? 'btn' : 'ghost'}" data-q="${k}" ` +
              `data-v="${v}" aria-pressed="${q[k] === v}">${n}</button>`,
          ).join('') +
          `</div>`,
      ).join('') +
      (respondidas < 4
        ? ''
        : `<div class="note" style="margin-top:12px"><p>` +
          (pior ? `<b>Comece por aqui:</b> ${pior[2]}` : 'Seu quarto está em dia.') +
          `</p></div>`)
    );
  }

  function pintar(aba: HTMLElement, c: PedidoSono, minimo: number, trocar: Trocar) {
    trocar(aba.querySelector('#snMeu'), `<h2>Meu sono ideal</h2>` + meu(c, minimo));
    trocar(aba.querySelector('#snTeste'), `<h2>Teste de 1 semana</h2>` + teste(c));
    trocar(aba.querySelector('#snQuarto'), `<h2>Quarto em dia</h2>` + quarto(c.docs));
    aba.querySelector<HTMLElement>('#snTeste')!.onclick = e => {
      const acao = e.target!.closest('[data-teste]')?.dataset.teste,
        v = e.target!.closest('[data-fez]')?.dataset.fez,
        t = c.docs.testesono;
      if (!c.ready()) return;
      if (acao === 'parar') return c.save('testesono', null);
      if (acao)
        return c.save('testesono', { type: 'testesono', date: c.hoje, muda: acao, at: Date.now() });
      if (v === undefined || !t) return;
      const ontem = window.SonoAnalise.somaDia(c.hoje, -1);
      const fez = { ...(t.fez as object), [ontem]: +v };
      c.save('testesono', { ...t, fez, at: Date.now() });
    };
    aba.querySelector<HTMLElement>('#snQuarto')!.onclick = e => {
      const b = e.target!.closest('[data-q]');
      if (!b || !c.ready()) return;
      const q = { ...(c.docs.quarto?.q as object), [b.dataset.q!]: +b.dataset.v! };
      c.save('quarto', { type: 'quarto', date: c.hoje, q, at: Date.now() });
    };
  }

  globalThis.SonoMeu = { pintar };
})();
