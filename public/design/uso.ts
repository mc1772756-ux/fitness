// Arruma os cartões do Exercício e da Dieta conforme o uso. Tudo fica só no aparelho.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const CHAVE = 'passo-prato-uso',
    FIXO = 'passo-prato-fixo';
  const ABAS = ['exercicio', 'dieta'];
  /* a Pausa não tem botão na lista */
  const FORA = ['pausa'];

  const ler = () => Guardado.lerJson<EstadoUso | null>(CHAVE, null);
  function gravar(e: EstadoUso) {
    const s = JSON.stringify(e);
    if (s != Guardado.ler(CHAVE)) Guardado.gravar(CHAVE, s);
  }
  const fixo = () => Guardado.ler(FIXO) == '1';

  const grade = (aba: string) => document.querySelector<HTMLElement>(`.cartoes[data-aba="${aba}"]`);
  const botoes = (g: HTMLElement) =>
    [...g.querySelectorAll<HTMLButtonElement>('[data-abre]')].filter(
      b => !FORA.includes(b.dataset.abre!),
    );

  function gaveta(g: HTMLElement) {
    let d = g.querySelector<HTMLDetailsElement>(':scope > .mais-cartoes');
    if (!d) {
      d = document.createElement('details');
      d.className = 'mais-cartoes';
      d.innerHTML = '<summary></summary><div class="cartoes-mais"></div>';
      g.append(d);
    }
    return d;
  }

  /* ordem de fábrica: a de quando os cartões foram criados */
  const fabrica: Record<string, string[]> = {};

  function pintar(aba: string, e: EstadoUso) {
    const g = grade(aba)!,
      porId = new Map(botoes(g).map(b => [b.dataset.abre!, b]));
    const ordem = fixo() ? [] : (e.ordem[aba] || []).filter(i => porId.has(i));
    ordem.push(...fabrica[aba]!.filter(i => !ordem.includes(i)));
    const recolhidos = fixo() ? [] : e.mais[aba] || [];
    const emCima = ordem.filter(i => !recolhidos.includes(i)),
      embaixo = ordem.filter(i => recolhidos.includes(i));
    const d = gaveta(g),
      dentro = d.querySelector('.cartoes-mais')!;
    const atual = (onde: Element) =>
      [...onde.querySelectorAll<HTMLElement>(':scope > [data-abre]')]
        .map(b => b.dataset.abre!)
        .filter(i => !FORA.includes(i))
        .join();
    /* mexer sem mudança tiraria o foco do botão */
    if (atual(g) != emCima.join() || atual(dentro) != embaixo.join()) {
      for (const i of emCima) d.before(porId.get(i)!);
      for (const i of embaixo) dentro.append(porId.get(i)!);
    }
    const n = embaixo.filter(i => !porId.get(i)!.hidden).length;
    d.hidden = !n;
    d.querySelector('summary')!.textContent = `Mais (${n})`;
  }

  function arrumar() {
    const abas: Record<string, string[]> = {},
      visiveis: string[] = [];
    for (const aba of ABAS) {
      const g = grade(aba);
      if (!g) return;
      fabrica[aba] ||= botoes(g).map(b => b.dataset.abre!);
      abas[aba] = fabrica[aba]!;
      visiveis.push(
        ...botoes(g)
          .filter(b => !b.hidden)
          .map(b => b.dataset.abre!),
      );
    }
    /* antes de os dados chegarem, o perfil ainda não diz o que aparece */
    if (!loaded || !prof) return;
    const e = window.UsoRegras.atualizar(ler(), abas, visiveis, today());
    gravar(e);
    for (const aba of ABAS) pintar(aba, e);
  }

  function abriu(id: string) {
    if (loaded && prof) gravar(window.UsoRegras.abrir(ler(), id, today()));
  }

  /* a opção de deixar tudo parado mora junto do tema */
  function opcao() {
    const onde = document.getElementById('aparenciaS');
    if (!onde) return;
    onde.insertAdjacentHTML(
      'beforeend',
      '<h2 style="margin-top:20px">Botões</h2><div class="chips"><label>' +
        '<input type="checkbox" id="fixoOn"><span>Deixar tudo no lugar</span></label></div>' +
        '<p class="small dim">Desligado: no Exercício e na Dieta, o que você usa sobe e o ' +
        'que nunca abre vai para “Mais”. Muda no máximo uma vez por semana.</p>',
    );
    const c = onde.querySelector<HTMLInputElement>('#fixoOn')!;
    c.checked = fixo();
    c.onchange = (e: Event) => {
      /* não é a escolha de tema, que ouve a seção toda */
      e.stopPropagation();
      Guardado.gravar(FIXO, c.checked ? '1' : '0');
      arrumar();
    };
  }

  opcao();
  window.Uso = { arrumar, abriu };
})();
