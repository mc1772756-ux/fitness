/* Aba Início: o destaque do dia e quatro linhas (comida, água, exercício e sono). */
(() => {
  const HORAS = [
    ['hcafe', '07:30'],
    ['halm', '12:30'],
    ['hlan', '16:00'],
    ['hjan', '20:00'],
  ] as const;
  const ICONE = {
    dieta: '<path d="M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 3c-2 1-3 4-3 8h3v10"/>',
    agua: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/>',
    exercicio: '<path d="M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11"/>',
    sono: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
  };
  type Linha = keyof typeof ICONE;
  const LINHAS: [Linha, string, string, string, string][] = [
    ['dieta', 'dieta', 'Alimentação', '#12a878', '<a class="ghost" href="#dieta">Anotar</a>'],
    ['agua', 'dieta', 'Água', '#1f8fe0', '<button class="ghost" id="inAgua">+ copo</button>'],
    ['exercicio', 'exercicio', 'Exercício', '#ff4a1c', '<i aria-hidden="true">›</i>'],
    ['sono', 'dormir', 'Sono', '#6a5cf0', '<i aria-hidden="true">›</i>'],
  ];
  const RAIO = 27,
    VOLTA = 2 * Math.PI * RAIO;

  $('dia4').innerHTML = LINHAS.map(
    ([id, aba, nome, cor, acao]) =>
      `<li data-linha="${id}"><a href="#${aba}"><svg class="anel" viewBox="0 0 64 64" ` +
      `aria-hidden="true"><circle class="trilho" cx="32" cy="32" r="${RAIO}"/>` +
      `<circle class="arco" cx="32" cy="32" r="${RAIO}" stroke="${cor}"/>` +
      `<g transform="translate(18.5 18.5) scale(1.125)">${ICONE[id]}</g></svg>` +
      `<span><b>${nome}</b><span class="val"></span><span class="dim"></span></span></a>` +
      `${acao}</li>`,
  ).join('');

  function linha(id: Linha, valor: string, sub: string, fracao: number) {
    const li = $('dia4').querySelector(`[data-linha="${id}"]`)!;
    li.querySelector('.val')!.textContent = valor;
    const s = li.querySelector<HTMLElement>('.dim')!;
    s.textContent = sub;
    s.hidden = !sub;
    const arco = li.querySelector<SVGElement>('.arco')!,
      f = clamp(fracao || 0, 0, 1);
    arco.style.display = f ? '' : 'none';
    arco.setAttribute('stroke-dasharray', `${f * VOLTA} ${VOLTA}`);
  }

  const anotadas = () => mealsOf(today()).filter(([, m]) => !m.bebida);

  function linhas() {
    const hj = today(),
      p = pf(),
      G = goals(),
      d = planOf(hj),
      s = docs['sono-' + hj];
    const T = sum(mealsOf(hj).flatMap(m => m[1].items)),
      semNum = p.nums == 'nao',
      refs = anotadas().length;
    linha(
      'dieta',
      semNum || !G.kcal
        ? `${refs} ${refs == 1 ? 'refeição anotada' : 'refeições anotadas'}`
        : `${R(T.kcal)} de ${R(G.kcal)} kcal`,
      semNum || !G.p ? '' : `${R(T.p)} de ${R(G.p)} g de proteína`,
      semNum || !G.kcal ? refs / 4 : T.kcal / G.kcal,
    );
    const n = Agua.doDia(docs, hj),
      meta = p.care.noWater ? 0 : G.water || 0;
    linha(
      'agua',
      `${Agua.mostrar(n)}${meta ? ` de ${meta}` : ''} ${!meta && n == 1 ? 'copo' : 'copos'}`,
      '',
      meta ? n / meta : 0,
    );
    const feito = !!docs['treino-' + hj],
      semana = [0, 1, 2, 3, 4, 5, 6].filter(w => docs['treino-' + dateOf(w)]).length;
    linha(
      'exercicio',
      feito
        ? 'Treino feito'
        : d.k == 'descanso'
          ? 'Dia de descanso'
          : d.k == 'forca'
            ? `Força, treino ${d.v}`
            : 'Caminhada',
      `${semana} de ${weekPlan().n} na semana`,
      feito || d.k == 'descanso' ? 1 : 0,
    );
    const como = s?.como as 'bem' | 'medio' | 'mal' | undefined,
      horas = s?.h || (como ? { bem: 8, medio: 6, mal: 4 }[como] : 0);
    linha(
      'sono',
      s?.h
        ? `${virgula(s.h)} horas`
        : como
          ? { bem: 'Dormiu bem', medio: 'Mais ou menos', mal: 'Dormiu mal' }[como]
          : 'Sem resposta',
      '',
      +horas / 8,
    );
  }

  function estado(): EstadoInicio {
    const hj = today(),
      p = pfDia(hj),
      d = planOf(hj),
      wd = new Date().getDay(),
      agora = new Date(),
      feitas = anotadas().map(([, m]) => m.name);
    const falta = d.k != 'descanso' && !docs['treino-' + hj];
    const dur = d.k == 'forca' ? mins(d.v!, wd, hj) : d.min!;
    return {
      semPerfil: !prof?.idade,
      perguntaSono: !docs['sono-' + hj]?.como && !!window.Sono?.perguntando(hj),
      agora: agora.getHours() * 60 + agora.getMinutes(),
      /* sem brecha (ex.: dia de aula com o personal), não sugere treino */
      treino: falta ? (horaTreino(wd, dur, hj)?.h ?? null) : null,
      refeicoes: MENU.map(([nome], i) => ({
        hora: (p[HORAS[i][0]] as string) || HORAS[i][1],
        faz: !!pickOf(i)[0],
        anotada: feitas.includes(nome),
      })),
    };
  }

  interface Destaque {
    t: string;
    s: string;
    b: string;
    fig?: string;
    prato?: boolean;
  }

  /* a frase do perfil junto dos minutos; com dor recente, volta ou bloqueio, nada */
  function fraseDoPerfil(hj: string) {
    const desde = somaD(hj, -7);
    const doeu = treinosFeitos().some(t => t.date! >= desde && t.fb == 'dor');
    if (doeu || pf().care.block || window.Pausa?.volta(hj)) return '';
    const f = window.Perfis?.frase('comecar', { hoje: hj });
    return f ? ` ${f}` : '';
  }

  function destaque(x: ProximoInicio): Destaque {
    const hj = today(),
      p = pf(),
      d = planOf(hj);
    if (x.tipo == 'perfil')
      return {
        t: 'Monte seu plano',
        s: 'Responda ao perfil para ter treino e metas do seu jeito.',
        b: '<a class="btn" href="#perfil">Responder agora</a>',
        fig: 'alongar',
      };
    if (x.tipo == 'sono')
      return {
        t: 'Como você dormiu?',
        s: 'O treino de hoje se ajusta à sua noite.',
        b: [
          ['bem', 'Bem'],
          ['medio', 'Mais ou menos'],
          ['mal', 'Mal'],
        ]
          .map(([k, n]) => `<button class="ghost" data-dormi="${k}">${n}</button>`)
          .join(''),
      };
    if (x.tipo == 'treino') {
      const forca = d.k == 'forca',
        wd = new Date().getDay(),
        ids = forca ? session(d.v!, wd) : ['caminhada'];
      return {
        t: forca ? `Treino ${d.v} às ${x.hora}` : `Caminhada às ${x.hora}`,
        s:
          `Cerca de ${forca ? mins(d.v!, wd, hj) : d.min} minutos` +
          (forca ? `, ${ids.length} exercícios.` : '.') +
          fraseDoPerfil(hj),
        b: p.care.block
          ? '<a class="ghost" href="#exercicio">Ver o aviso médico</a>'
          : `<button class="btn" id="inGo">Começar ${forca ? 'treino' : 'caminhada'}</button>` +
            '<a class="ghost" href="#exercicio">Ver treino</a>',
        fig: ids[0],
      };
    }
    if (x.tipo == 'refeicao') {
      const i = x.refeicao!,
        prato = pickOf(i)[0]!;
      return {
        t: `${MENU[i][0]} às ${x.hora}`,
        s: p.care.d.renal ? '' : `Sugestão: ${prato[0]}.`,
        b:
          '<button class="btn" id="inFoto">Tirar foto</button>' +
          (p.care.d.renal
            ? '<a class="ghost" href="#dieta">Anotar</a>'
            : `<button class="ghost" data-comi="${i}">Comi isso</button>`) +
          (window.Repetir?.ontem(MENU[i][0]).length
            ? `<button class="link" data-ontem="${i}">Igual a ontem</button>`
            : ''),
        prato: !p.care.d.renal,
      };
    }
    const feitas = anotadas().map(([, m]) => m.name),
      sem = MENU.map(([n]) => n).filter((n, j) => pickOf(j)[0] && !feitas.includes(n));
    return {
      t: 'Por hoje é só',
      s: sem.length
        ? `Sem anotação: ${sem.join(' e ').toLowerCase()}. Se comeu, ainda dá para anotar.`
        : Frases.dizer('inicio.tudo'),
      b: '',
    };
  }

  let mostrado = '';
  function pintarDestaque() {
    const x = destaque(window.Proximo.escolher(estado())),
      chave = JSON.stringify(x);
    /* redesenhar sem mudança tiraria o foco do botão */
    if (chave == mostrado) return;
    mostrado = chave;
    $('inT').textContent = x.t;
    $('inS').textContent = x.s;
    $('inB').innerHTML = x.b;
    const f = $('inFig') as unknown as SVGElement,
      desenho = !!(x.fig || x.prato);
    f.style.display = desenho ? '' : 'none';
    f.parentElement!.classList.toggle('com', desenho);
    if (x.prato) {
      f.setAttribute('viewBox', $('plate').getAttribute('viewBox')!);
      f.innerHTML = $('plate').innerHTML;
      f.querySelectorAll('text').forEach(e => e.remove());
    } else if (x.fig) setFig(f, x.fig);
  }

  function comecar() {
    sel = new Date().getDay();
    location.hash = 'exercicio';
    setTimeout(() => ($('go') || $('caminhar'))?.click(), 50);
  }

  /* o mesmo "Comi isso" do cardápio, com volta */
  function comi(i: string) {
    if (!ready()) return;
    renderDiet();
    const antes = new Set(Object.keys(docs));
    $('menu').querySelector<HTMLElement>(`[data-eat="${i}"]`)?.click();
    const nova = Object.keys(docs).find(k => !antes.has(k));
    if (nova) toast('Refeição anotada.', 'Desfazer', () => save(nova, null));
  }

  $('inB').addEventListener('click', (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if (b.id == 'inGo') comecar();
    else if (b.id == 'inFoto') $('cam').click();
    else if (b.dataset.comi) comi(b.dataset.comi);
    else if (b.dataset.ontem) window.Repetir?.igualOntem(MENU[+b.dataset.ontem][0]);
    else if (b.dataset.dormi && ready()) {
      const antes = docs['sono-' + today()];
      save('sono-' + today(), {
        ...(antes || {}),
        type: 'sono',
        date: today(),
        como: b.dataset.dormi,
        normal: undefined,
        at: Date.now(),
      });
    }
  });
  /* a foto escolhida aqui é analisada na aba Dieta */
  $('cam').addEventListener('change', () => {
    if (tab == 'inicio') location.hash = 'dieta';
  });
  tocoUnico($('inAgua'), () => {
    water(1);
    toast('Água anotada.', 'Desfazer', () => water(-1));
  });

  function pintarInicio() {
    if (tab != 'inicio') return;
    pintarDestaque();
    linhas();
    /* no máximo um aviso por vez */
    if (!$('emDia').hidden) $('bkLembra').hidden = true;
  }
  Design.aoPintar(pintarInicio);
  setInterval(pintarInicio, 30000);
})();
