// Na tela: o recado no Início, as perguntas na lupa e a chave nos Ajustes.
(() => {
  const li = (l: string[]) =>
    l.length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

  // ---- recado ----
  let atual: Recado | null = null,
    desenhado = '';
  function recado() {
    let el = document.getElementById('recado') as HTMLDetailsElement | null;
    const onde = document.getElementById('dia4');
    if (!onde) return;
    if (!el) {
      el = document.createElement('details');
      el.id = 'recado';
      el.hidden = true;
      onde.before(el);
      el.onclick = e => {
        const b = (e.target as Element).closest<HTMLElement>('[data-rc]');
        if (b) agir(atual!.b[+b.dataset.rc!]);
      };
    }
    atual = RecadoDia.escolher(today());
    el.hidden = !atual;
    if (!atual) return;
    const x =
      `<summary><span>${esc(atual.t)}</span><u>Por quê?</u></summary><div class="rc">` +
      li(atual.q) +
      '<div class="row">' +
      atual.b
        .map((b, i) => `<button class="${i ? 'ghost' : 'btn'}" data-rc="${i}">${b.r}</button>`)
        .join('') +
      '</div></div>';
    if (x != desenhado) {
      desenhado = x;
      el.open = false;
      el.innerHTML = x;
    }
    /* anota quando ofereceu o horário, para não insistir na mesma semana */
    if (atual.id == 'hora' && Memoria.ler().horaVista != today())
      setTimeout(() => Memoria.gravar({ horaVista: today() }), 0);
  }

  function agir(b: BotaoMemoria) {
    const id = atual!.id;
    if (b.a == 'treino') return Memoria.ir('exercicio');
    if (b.a == 'nao') return Memoria.adiar(id, 30);
    if (b.a == 'hora') return Memoria.mudarHora(b.v!);
    if (b.a == 'normal') {
      if (!ready()) return;
      const chave = 'sono-' + today(),
        antes = docs[chave] ? { ...docs[chave] } : null;
      save(chave, { ...antes, type: 'sono', date: today(), normal: 1, at: Date.now() });
      return toast('Treino normal hoje.', 'Desfazer', () => save(chave, antes));
    }
    Memoria.visto(id);
  }

  // ---- perguntas na lupa ----
  const q = document.querySelector<HTMLInputElement>('#buscaQ'),
    contagem = document.getElementById('buscaN'),
    achados = document.getElementById('buscaR');
  if (q && contagem && achados) {
    q.placeholder = 'Pergunte ou procure';
    q.setAttribute('aria-label', 'Pergunte ou procure');
    const caixa = document.createElement('div');
    caixa.id = 'pergR';
    caixa.setAttribute('role', 'status');
    const fichas = document.createElement('div');
    fichas.id = 'pergF';
    contagem.before(caixa, fichas);
    let botoes: (() => void)[] = [];

    const cartao = (r: RespostaLupa) => {
      const inicio = botoes.length;
      botoes.push(...r.b.map(b => b.faz));
      return (
        `<div class="perg-c"><h3>${esc(r.t)}</h3>${li(r.linhas)}` +
        (r.b.length
          ? '<div class="row">' +
            r.b
              .map(
                (b, i) =>
                  `<button type="button" class="btn" data-p="${inicio + i}">${b.r}</button>`,
              )
              .join('') +
            '</div>'
          : '') +
        '</div>'
      );
    };

    const responder = () => {
      const texto = q.value,
        e = Perguntas.entender(texto);
      botoes = [];
      caixa.innerHTML = e.trava
        ? cartao(Respostas.trava(e))
        : e.ids.map(id => cartao(Respostas.responder(id, texto))).join('');
      /* numa trava, nada mais na tela */
      contagem.hidden = achados.hidden = !!e.trava;
      const semNada = !!texto.trim() && !e.ids.length && contagem.textContent == 'Nada encontrado.';
      const sugerir = !e.trava && (!texto.trim() || semNada);
      fichas.innerHTML = sugerir
        ? (semNada ? '<p>Isso eu ainda não sei responder. Sei estas:</p>' : '') +
          ['mudou', 'comer', 'falta', 'proximo', 'peso']
            .slice(0, semNada ? 4 : 5)
            .map(
              id =>
                `<button type="button" class="ghost" data-q="${id}">${Perguntas.titulo(id)}</button>`,
            )
            .join('')
        : '';
      /* com resposta no alto, a busca vazia não precisa dizer nada */
      if (semNada || (e.ids.length && contagem.textContent == 'Nada encontrado.'))
        contagem.hidden = true;
    };

    const clicar = (ev: Event) => {
      const b = (ev.target as Element).closest<HTMLElement>('[data-q],[data-p]');
      if (!b) return;
      if (b.dataset.q) {
        q.value = Perguntas.titulo(b.dataset.q);
        q.dispatchEvent(new Event('input'));
        return;
      }
      const faz = botoes[+b.dataset.p!];
      faz();
      /* quem sai da lupa a fecha; quem grava atualiza a resposta */
      const abre = !/Anotar/.test(b.textContent!);
      if (abre) document.querySelector<HTMLDialogElement>('#busca')!.close();
      else responder();
    };
    caixa.onclick = fichas.onclick = clicar;
    q.addEventListener('input', responder);
    document.getElementById('lupa')!.addEventListener('click', responder);
  }

  // ---- ajustes ----
  const chave = document.getElementById('memoriaOn') as HTMLInputElement | null;
  if (chave) chave.onchange = () => Memoria.gravar({ off: chave.checked ? undefined : 1 });

  Design.aoPintar(() => {
    if (chave) chave.checked = !Memoria.ler().off;
    if (tab == 'inicio') recado();
  });
})();
