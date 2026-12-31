// Ideia 120: gosto ou não gosto, em cartas. Arrastar ou tocar; dá para desfazer.
(() => {
  type Carta = { ex: string } | { comida: [string, string, string] };
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');

  /* 8 comidas sem o que dá alergia e até 4 exercícios, um a cada duas comidas */
  function cartas(d: RascunhoEntrada, exercicios: string[]) {
    const p = {
      temAlergia: d.temAlergia,
      alergias: d.alergias,
      alergiaOutra: d.alergiaOutra,
    } as unknown as Perfil;
    const comidas = window.EntradaPerfis.COMIDAS.filter(
      ([, nome, ing]) => !window.Alergia.texto(p, nome, ing).length,
    ).slice(0, 8);
    const exs = exercicios.filter(x => EX[x]);
    const l: Carta[] = [];
    comidas.forEach((comida, i) => {
      l.push({ comida });
      const ex = i % 2 ? exs[(i - 1) / 2] : undefined;
      if (ex) l.push({ ex });
    });
    return l;
  }

  function abrir(
    onde: HTMLElement,
    d: RascunhoEntrada,
    exercicios: string[],
    falar: (texto: string) => void,
    fim: () => void,
  ) {
    /* o desenho dos exercícios usa o boneco do sexo escolhido, antes de o Perfil ser salvo */
    corpo = d.sexo == 'm' ? 'm' : 'f';
    const l = cartas(d, exercicios);
    const voto = (c: Carta) => ('ex' in c ? d.treino[c.ex] : d.comida[c.comida[0]]);
    const titulo = (c: Carta) => ('ex' in c ? EX[c.ex]!.n : c.comida[1]);
    let i = l.findIndex(c => voto(c) === undefined);
    if (i < 0) i = l.length;
    onde.innerHTML =
      `<h2>Gosto ou não gosto</h2><p class="small dim en-conta"></p><div class="en-pilha"></div>` +
      `<div class="en-votos"><button type="button" class="ghost" data-v="-1">Não gosto</button>` +
      `<button type="button" class="btn" data-v="1">Gosto</button></div>` +
      `<div class="row"><button type="button" class="link" data-desfaz>Desfazer</button>` +
      `<button type="button" class="link" data-v="0">Tanto faz</button></div>`;
    const q = <T extends Element = HTMLElement>(s: string) =>
      onde.querySelector<T & HTMLElement>(s)!;
    const pilha = q('.en-pilha');
    let indo = false;

    function carta() {
      const c = l[i];
      q('.en-conta').textContent = c ? `Carta ${i + 1} de ${l.length}. Arraste ou toque.` : '';
      q('.en-votos').hidden = q('[data-v="0"]').hidden = !c;
      q<HTMLButtonElement>('[data-desfaz]').disabled = !i;
      if (!c) {
        const de = (v: number) => l.filter(x => voto(x) === v).map(titulo);
        pilha.innerHTML =
          `<h3>Pronto, peguei seu gosto</h3>` +
          `<p><b>Aparece mais:</b> ${de(1).join(', ') || 'nada marcado'}</p>` +
          `<p><b>Não sugiro:</b> ${de(-1).join(', ') || 'nada marcado'}</p>`;
        return fim();
      }
      const arte =
        'ex' in c
          ? `<svg class="fig" viewBox="30 0 140 150" data-fig="${c.ex}" data-live ` +
            `aria-hidden="true"></svg>`
          : window.Pratos.svg(c.comida[1], c.comida[2]);
      pilha.innerHTML = `<div class="en-carta">${arte}<b>${titulo(c)}</b></div>`;
      const fig = pilha.querySelector('[data-fig]');
      if (fig) pintaFig(fig);
      arrastar(pilha.firstElementChild as HTMLElement);
    }

    function arrastar(el: HTMLElement) {
      let x0: number | null = null;
      el.onpointerdown = e => {
        x0 = e.clientX;
        el.setPointerCapture(e.pointerId);
      };
      el.onpointermove = e => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        el.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
      };
      el.onpointerup = el.onpointercancel = e => {
        const dx = x0 === null ? 0 : e.clientX - x0;
        x0 = null;
        if (e.type == 'pointerup' && Math.abs(dx) > 80) return votar(Math.sign(dx));
        el.style.transform = '';
      };
    }

    function votar(v: number) {
      const c = l[i];
      if (!c || indo) return;
      indo = true;
      if ('ex' in c) d.treino[c.ex] = v;
      else d.comida[c.comida[0]] = v;
      const el = pilha.firstElementChild as HTMLElement;
      el.classList.add('sai');
      el.style.transform = v ? `translateX(${v * 110}%) rotate(${v * 12}deg)` : 'translateY(-40px)';
      setTimeout(
        () => {
          indo = false;
          i++;
          if (pilha.isConnected) carta();
        },
        quieto.matches ? 0 : 200,
      );
      const ex = 'ex' in c;
      falar(
        !v
          ? 'Sem preferência, anotado.'
          : v < 0
            ? ex
              ? 'Troco por outro do mesmo músculo.'
              : 'Fica de fora do seu cardápio.'
            : ex
              ? 'Entra mais vezes no seu treino.'
              : 'Esse entra no seu cardápio.',
      );
    }

    onde.onclick = e => {
      const b = (e.target as Element).closest<HTMLElement>('button');
      if (!b) return;
      if (b.dataset.v !== undefined) votar(+b.dataset.v);
      else if (b.dataset.desfaz !== undefined && i && !indo) {
        const c = l[--i]!;
        if ('ex' in c) delete d.treino[c.ex];
        else delete d.comida[c.comida[0]];
        carta();
        falar('Desfeito.');
      }
    };
    carta();
  }

  window.EntradaGosto = { abrir };
})();
