// O perfil da entrada nas telas: meta e ordem no Início, detalhe no Exercício e no fim.
(() => {
  const R = () => window.PerfisRegras;
  const atual = () => R().id(pf());

  /* '' para quem não escolheu perfil: segue a frase de sempre */
  function frase(quando: 'comecar' | 'fim', onde: OndeFrase = {}) {
    const p = pf(),
      e = atual();
    if (!e || p.pend) return '';
    const tom = R().calmo(p) ? 'calma' : e;
    return window.Frases.lista[`perfil.${quando}.${tom}`]
      ? window.Frases.dizer(`perfil.${quando}.${tom}`, {}, onde)
      : '';
  }
  /* iniciante: os mesmos exercícios nas 4 primeiras semanas; devolve até quando */
  function fixoAte() {
    const p = pf();
    if (atual() != 'iniciante' || !p.perfilEm) return '';
    const fim = somaD(p.perfilEm, 28);
    return today() < fim ? fim : '';
  }

  function bloco(id: string, antes: Element, html: string) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('section');
      el.id = id;
      antes.before(el);
    }
    el.hidden = !html;
    if (el.dataset.h != html) el.innerHTML = el.dataset.h = html;
    return el;
  }

  function inicio() {
    const ul = document.getElementById('dia4');
    if (!ul) return;
    const p = pf(),
      l = R().ordem(p);
    const lis = l.map(x => ul.querySelector(`[data-linha="${x}"]`)!);
    if (lis.some((li, i) => ul.children[i] != li)) ul.append(...lis);
    const m = R().meta(p, {
      semana: [1, 2, 3, 4, 5, 6, 0].map(dateOf),
      docs,
      anotou: d => mealsOf(d).some(([, x]) => !x.bebida),
      movimento: MOVIMENTOS[p.mov],
    });
    const conta =
      m?.total &&
      `<progress max="${m.total}" value="${Math.min(m.feito!, m.total)}" ` +
        `aria-label="${m.s}"></progress>` +
        `<small class="dim">${m.feito} de ${m.total} ${m.un}</small>`;
    const el = bloco(
      'metaPerfil',
      ul,
      m ? `<small class="dim">${m.t}</small><b>${m.s}</b>${conta || ''}` : '',
    );
    el.style.setProperty('--meta', window.EntradaPerfis.achar(atual())?.cor || '');
  }

  const dia = (d: string) => d.split('-').reverse().slice(0, 2).join('/');
  const txtCarga = (c: Registro) => `${virgula(c.kg)} kg × ${c.reps}`;

  function detalhe() {
    const e = atual();
    const x = planOf(today()),
      p = pf();
    if (p.care.block || p.pend) return '';
    const ids = x.k == 'forca' ? session(x.v!, new Date().getDay()) : [];
    if (e == 'iniciante' && ids.length && fixoAte())
      return `Mesmos exercícios até ${dia(fixoAte())}, para aprender bem.`;
    if (e == 'musculo') {
      const l = ids
        .map(i => [i, cargas(i).at(-1)] as const)
        .filter(([, c]) => c)
        .slice(0, 3)
        .map(([i, c]) => `${EX[i].n} ${txtCarga(c!)}`);
      const t = p.care.d.gest ? 'Última carga' : 'Carga da última vez';
      return l.length ? `${t}: ${l.join('; ')}.` : '';
    }
    if (e == 'forca' && !p.care.d.gest) {
      const re = MOVIMENTOS[p.mov];
      const c = re && recorde(ids.filter(i => re.test(i)).flatMap(cargas));
      return c ? `Recorde em ${EX[c.id].n}: ${txtCarga(c)}.` : '';
    }
    if (e == 'corredor' && !(docs.objetivo as DocObjetivo | undefined)?.ativo)
      return '<button type="button" class="link" data-plano>Ver o plano de corrida</button>';
    return '';
  }

  function exercicio() {
    const onde = document.getElementById('exList');
    if (!onde) return;
    const html = detalhe();
    const el = bloco('perfilEx', onde, html && `<p class="small">${html}</p>`);
    el.onclick = ev => {
      if (!(ev.target as Element).closest('[data-plano]')) return;
      const alvo = document.getElementById('objS');
      alvo?.closest('details')?.setAttribute('open', '');
      alvo?.scrollIntoView({ block: 'start' });
    };
  }

  function pintar() {
    if (tab == 'inicio') inicio();
    else if (tab == 'exercicio') exercicio();
  }
  window.Design?.aoPintar(pintar);

  /* perder peso: um convite, sem botão, para não trocar o registro do treino */
  addEventListener('passo:fim', () => {
    const onde = document.getElementById('fimExtra');
    if (atual() != 'peso' || !onde) return;
    onde.insertAdjacentHTML(
      'beforeend',
      '<p>Se der, uma caminhada leve de 10 minutos cai bem.</p>',
    );
  });

  window.Perfis = { frase, fixoAte, id: atual };
})();
