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
    setTimeout(() => window.Validade?.atualizar(today()), 0);
    atual = RecadoDia.escolher(today());
    el.hidden = !atual;
    if (!atual) return;
    const x =
      `<summary><span>${esc(atual.t)}</span><u>${atual.rot || 'Por quê?'}</u></summary><div class="rc">` +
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
    {
      const { id, proposta } = atual;
      setTimeout(() => window.Conselhos?.mostrou(id, today(), proposta), 0);
    }
    if (atual.pergunta) {
      const { id } = atual;
      setTimeout(() => Avisos.apareceu(id, today()), 0);
    }
    /* anota quando ofereceu o horário, para não insistir na mesma semana */
    if (atual.id == 'hora' && Memoria.ler().horaVista != today())
      setTimeout(() => Memoria.gravar({ horaVista: today() }), 0);
  }

  function agir(b: BotaoMemoria) {
    const id = atual!.id;
    /* o que foi aceito ou recusado, para o app aprender qual conselho serve */
    const nao = /^(Deixar|Hoje não|Vou fazer o normal|Entendi)/.test(b.r);
    /* no replano, só o "Aceitar" da proposta conta como sim */
    if (id != 'replano' || nao) window.Conselhos?.respondeu(id, !nao, today(), atual!.proposta);
    if (b.a == 'faz') return b.faz!();
    if (b.a == 'treino') return Memoria.ir('exercicio');
    if (b.a == 'nao') {
      if (id == 'hora') Nao.anotar('hora');
      if (id == 'replano') {
        Nao.anotar('replano');
        return Memoria.visto(id);
      }
      return Memoria.adiar(id, 30);
    }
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
    const PERGUNTA = new RegExp(
      '^(como|o que|oq|q |qual|quais|quando|quanto|quantas|por que|porque|pq|posso|devo|' +
        'sera|da pra|onde|quem)\\b.* ',
    );
    let botoes: NonNullable<RespostaLupa['b'][number]>[] = [];

    const ficha = (texto: string) =>
      `<button type="button" class="ghost" data-t="${esc(texto)}">${esc(texto)}</button>`;
    const cartao = (r: RespostaLupa) => {
      const inicio = botoes.length;
      botoes.push(...r.b);
      return (
        `<div class="perg-c"><h3>${esc(r.t)}</h3>${li(r.linhas)}` +
        (r.b.length
          ? '<div class="row">' +
            r.b
              .map(
                (b, i) =>
                  `<button type="button" class="${i ? 'ghost' : 'btn'}" ` +
                  `data-p="${inicio + i}">${esc(b.r)}</button>`,
              )
              .join('') +
            '</div>'
          : '') +
        (r.fichas?.length ? `<div class="row">${r.fichas.map(ficha).join('')}</div>` : '') +
        '</div>'
      );
    };

    const responder = () => {
      const texto = q.value,
        e = Perguntas.entender(texto);
      botoes = [];
      const cartoes = e.trava ? [Respostas.trava(e)] : Respostas.conversa(e, texto);
      /* numa frase com remédio, os outros fatos ainda podem ser anotados */
      if (e.trava == 'remedio') {
        const l = window.FraseLivre?.ler(texto, new Date());
        if (l?.fatos.length) cartoes.push(window.FraseLivre!.cartao({ ...l, trava: undefined }));
      }
      caixa.innerHTML = cartoes.map(cartao).join('');
      if (!e.trava)
        window.Entende?.sugerir(
          texto,
          cartoes,
          () => q.value == texto,
          (r, antes) => {
            caixa.insertAdjacentHTML(antes ? 'afterbegin' : 'beforeend', cartao(r));
            fichas.innerHTML = '';
          },
        );
      /* numa trava, nada mais na tela */
      contagem.hidden = achados.hidden = !!e.trava;
      const semNada =
        !!texto.trim() && !cartoes.length && contagem.textContent == 'Nada encontrado.';
      /* pergunta sem resposta: dizer que não sabe, mesmo que a busca ache alguma palavra */
      const naoSei = semNada || (!cartoes.length && PERGUNTA.test(Perguntas.limpo(texto)));
      const sugerir = !e.trava && (!texto.trim() || naoSei);
      fichas.innerHTML = sugerir
        ? (naoSei ? '<p>Isso eu ainda não sei responder. Sei estas:</p>' : '') +
          ['comer', 'falta', 'porque', 'treinar', 'semana']
            .slice(0, naoSei ? 4 : 5)
            .map(
              id =>
                `<button type="button" class="ghost" data-q="${id}">${Perguntas.titulo(id)}</button>`,
            )
            .join('')
        : '';
      /* com resposta no alto, a busca vazia não precisa dizer nada */
      if (semNada || (cartoes.length && contagem.textContent == 'Nada encontrado.'))
        contagem.hidden = true;
    };

    const perguntar = (texto: string) => {
      q.value = texto;
      q.dispatchEvent(new Event('input'));
    };
    const clicar = (ev: Event) => {
      const b = (ev.target as Element).closest<HTMLElement>('[data-q],[data-p],[data-t]');
      if (!b) return;
      if (b.dataset.q) return perguntar(Perguntas.titulo(b.dataset.q));
      if (b.dataset.t) return perguntar(b.dataset.t);
      const x = botoes[+b.dataset.p!];
      const novo = x.faz();
      if (novo) {
        botoes = [];
        caixa.innerHTML = cartao(novo);
        return;
      }
      /* quem sai da lupa a fecha; quem grava atualiza a resposta */
      if (x.fica) responder();
      else document.querySelector<HTMLDialogElement>('#busca')!.close();
    };
    caixa.onclick = fichas.onclick = clicar;
    q.addEventListener('input', responder);
    document.getElementById('lupa')!.addEventListener('click', responder);
    document.getElementById('busca')!.addEventListener('close', () => Assunto.fechar());
  }

  // ---- ajustes ----
  const chave = document.getElementById('memoriaOn') as HTMLInputElement | null;
  if (chave) chave.onchange = () => Memoria.gravar({ off: chave.checked ? undefined : 1 });

  const aniv = document.getElementById('aniv') as HTMLInputElement | null;
  if (aniv)
    aniv.onchange = () => {
      const m = /^(\d{1,2})\D(\d{1,2})$/.exec(aniv.value.trim());
      const d = m ? new Date(Date.UTC(2024, +m[2] - 1, +m[1])) : null;
      const vale = !!d && d.getUTCDate() == +m![1] && d.getUTCMonth() == +m![2] - 1;
      if (aniv.value.trim() && !vale) return toast('Escreva como dia/mês, por exemplo 7/3.');
      Memoria.gravar({ aniv: vale ? d!.toISOString().slice(5, 10) : undefined });
    };

  Design.aoPintar(() => {
    if (aniv && document.activeElement != aniv) {
      const a = Memoria.ler().aniv;
      aniv.value = a ? `${+a.slice(3)}/${+a.slice(0, 2)}` : '';
    }
    if (chave) chave.checked = !Memoria.ler().off;
    if (tab == 'inicio') recado();
  });
})();
