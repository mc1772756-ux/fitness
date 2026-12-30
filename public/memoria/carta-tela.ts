// Na Agenda: os combinados (com apagar) e as cartas das últimas 4 semanas.
(() => {
  const pedido = (): PedidoCarta => {
    const p = pf();
    const semProteina = p.nums == 'nao' || !!p.care.d.renal;
    return {
      docs,
      meta: semProteina ? 0 : goals().p || 0,
      nome: id => EX[id]?.n.toLowerCase() || '',
    };
  };

  /* a carta que vale agora (domingo à noite e segunda) */
  function atual(hoje: string) {
    const seg = Carta.janela(hoje, new Date().getHours());
    return seg ? Carta.montar(pedido(), seg) : null;
  }

  function html() {
    const hoje = today();
    const eventos = Object.entries(docs)
      .filter(([, v]) => v.type == 'evento' && String(v.ate || v.date) >= hoje)
      .sort((a, b) => a[1].date!.localeCompare(b[1].date!))
      .map(
        ([chave, v]) =>
          `<li>${esc(String(v.palavra))}: ${esc(Datas.extenso(v.date!))} ` +
          `<button type="button" class="link" data-ev="${esc(chave)}">Apagar</button></li>`,
      );
    const seg = segD(hoje);
    const cartas = Memoria.ler().off
      ? []
      : [1, 2, 3, 4].flatMap(n => {
          const ini = somaD(seg, -7 * n),
            l = Carta.montar(pedido(), ini);
          return l
            ? [
                `<details><summary>Semana de ${br(ini)}</summary><p>${esc(l.join(' '))}</p></details>`,
              ]
            : [];
        });
    return (
      (eventos.length ? `<h3>Combinados</h3><ul>${eventos.join('')}</ul>` : '') +
      (cartas.length ? `<h3>Cartas da semana</h3>${cartas.join('')}` : '')
    );
  }

  let mostrado = '';
  function pintar() {
    const antes = document.getElementById('cal');
    if (!antes || tab != 'inicio') return;
    let el = document.getElementById('combinados');
    if (!el) {
      el = document.createElement('div');
      el.id = 'combinados';
      document.getElementById('agSub')!.after(el);
      el.onclick = e => {
        const b = (e.target as Element).closest<HTMLElement>('[data-ev]');
        if (!b || !ready()) return;
        const chave = b.dataset.ev!,
          era = { ...docs[chave]! };
        save(chave, null);
        toast('Apagado.', 'Desfazer', () => save(chave, era));
      };
    }
    const novo = html();
    if (novo == mostrado) return;
    mostrado = novo;
    el.innerHTML = novo;
  }
  window.Design?.aoPintar(pintar);
  window.CartaTela = { atual };
})();
