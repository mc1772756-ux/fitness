// Dieta em cartaz: quanto ainda cabe, em número enorme, e a próxima refeição.
(() => {
  const HORAS = [
    ['hcafe', '07:30'],
    ['halm', '12:30'],
    ['hlan', '16:00'],
    ['hjan', '20:00'],
  ] as const;
  const hero = document.querySelector<HTMLElement>('#dieta .hero .txt')!;
  const titulo = hero.querySelector('h1')!;
  const original = titulo.textContent!;
  const numero = document.createElement('b');
  numero.id = 'cabem';
  titulo.after(numero);
  const proxima = document.createElement('div');
  proxima.id = 'proxima';
  $('dieta').querySelector('.field')!.after(proxima);

  /* a refeição que ainda não foi anotada e está mais perto da hora */
  function qual() {
    const p = pfDia(today()),
      feitas = mealsOf(today())
        .filter(([, m]) => !m.bebida)
        .map(([, m]) => m.name),
      agora = new Date().getHours() * 60 + new Date().getMinutes();
    for (let i = 0; i < MENU.length; i++) {
      const hora = (p[HORAS[i][0]] as string) || HORAS[i][1];
      const min = +hora.slice(0, 2) * 60 + +hora.slice(3, 5);
      const prato = pickOf(i)[0];
      if (prato && !feitas.includes(MENU[i][0]) && min + 90 > agora)
        return { i, hora, nome: MENU[i][0], prato: prato[0] };
    }
    return null;
  }

  /* a porção de hoje, para quem vê números */
  const porcao = (i: number) => {
    const o = pickOf(i)[2];
    const f = o && Metas.mostra() ? fatorDe(o, planoHoje().f[i]) : 1;
    return f == 1 ? '' : `, porção ${vezes(f)}×`;
  };

  let mostrado = '';
  function pintar() {
    if (tab != 'dieta') return;
    const p = pf(),
      G = goals(),
      T = sum(mealsOf(today()).flatMap(m => m[1].items)),
      conta = p.nums != 'nao' && !!G.kcal && !!prof?.idade,
      resta = Math.round(+(G.kcal ?? 0) - T.kcal);
    const rotulo = conta ? (resta < 0 ? 'Passou da meta em' : 'Ainda cabem') : original;
    if (titulo.firstChild!.textContent != rotulo) titulo.firstChild!.textContent = rotulo;
    titulo.classList.toggle('rotulo', conta);
    numero.hidden = !conta;
    numero.textContent = conta ? Math.abs(resta).toLocaleString('pt-BR') : '';
    const x = p.care.d.renal ? null : qual();
    const html = x
      ? `<h2>${esc(x.nome)} às ${x.hora}</h2>` +
        (Metas.rotulo(x.i) ? `<p class="cota">${Metas.rotulo(x.i)}</p>` : '') +
        `<p>${esc(x.prato)}${porcao(x.i)}</p>` +
        `<div class="row"><button type="button" class="btn" data-comi="${x.i}">Comi isso</button>` +
        '<button type="button" class="ghost" data-ver>Trocar</button></div>'
      : '';
    proxima.hidden = !x;
    if (html != mostrado) proxima.innerHTML = mostrado = html;
  }

  proxima.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b || !ready()) return;
    if (b.dataset.comi)
      $('menu').querySelector<HTMLElement>(`[data-eat="${b.dataset.comi}"]`)?.click();
    else TrocarPrato.abrir(+proxima.querySelector<HTMLElement>('[data-comi]')!.dataset.comi!);
  });
  Design.aoPintar(pintar);
})();
