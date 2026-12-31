// Depois da entrada: uma pergunta por dia no Início (123), o que o perfil pediu para o Início
// e o botão do Perfil para escolher ou trocar de perfil.
(() => {
  const CHAVE = 'passo-prato-pergunta';
  interface Estado {
    /** dia da última pergunta mostrada */
    dia?: string;
    id?: string;
    feitas: string[];
    nao: number;
    pausa?: string;
  }
  const ler = (): Estado => ({
    feitas: [],
    nao: 0,
    ...Guardado.lerJson<Partial<Estado>>(CHAVE, {}),
  });
  const gravar = (e: Estado) => Guardado.gravar(CHAVE, JSON.stringify(e));

  type Opcoes = [string, string | string[], string][];
  /* só entra pergunta que muda alguma coisa no plano */
  const PERGUNTAS: [string, string, Opcoes][] = [
    [
      'nivel',
      'Quanto você se exercita hoje?',
      [
        ['Pouco ou nada', 'ini', 'Começo leve.'],
        ['Às vezes', 'int', 'Subo um degrau nos exercícios.'],
        ['Quase todo dia', 'adv', 'Exercícios no nível de quem já treina.'],
      ],
    ],
    [
      'hist',
      'Como foram os últimos meses?',
      [
        ['Nunca treinei', 'nunca', 'Vou devagar.'],
        ['Parei há mais de 6 meses', '6m', 'Volta leve, sem pressa.'],
        ['Parei há pouco', 'pouco', 'Retomo de onde dá.'],
        ['Sempre treinei', 'ativo', 'Sigo no seu nível.'],
      ],
    ],
    [
      'trab',
      'Fora do treino, como é o seu dia?',
      [
        ['Mais sentado', 'sentado', 'Conto isso no seu gasto.'],
        ['Em pé ou andando', 'pe', 'Seu dia já conta.'],
        ['Trabalho pesado', 'pesado', 'Seu dia já conta.'],
      ],
    ],
    [
      'sono',
      'Quantas horas você costuma dormir?',
      [
        ['Menos de 6', '5', 'Pego mais leve quando precisar.'],
        ['6 ou 7', '6.5', 'Anotado.'],
        ['8 ou mais', '8', 'Ótimo.'],
      ],
    ],
    [
      'local',
      'Onde você treina?',
      [
        ['Em casa', 'casa', 'Só o que cabe em casa.'],
        ['Na academia', 'academia', 'Os aparelhos entram.'],
        ['Os dois', 'ambos', 'Uso os dois lugares.'],
      ],
    ],
    [
      'gasto',
      'Quanto quer gastar com comida?',
      [
        ['O mínimo', 'eco', 'Cardápio mais barato.'],
        ['Preço médio', 'medio', 'Sigo assim.'],
        ['Sem limite', 'livre', 'Mais variedade.'],
      ],
    ],
    [
      'dieta',
      'Você é vegetariano ou vegano?',
      [
        ['Não', [], 'Como de tudo, anotado.'],
        ['Vegetariano', ['v'], 'Sem carne no cardápio.'],
        ['Vegano', ['e'], 'Nada de origem animal.'],
      ],
    ],
  ];

  function pergunta(p: Perfil, e: Estado) {
    const hoje = today();
    if (e.pausa && e.pausa > hoje) return;
    if (e.dia == hoje) return e.feitas.includes(e.id!) ? undefined : achar(e.id!);
    /* o que a entrada já gravou não se pergunta */
    const tem = (prof || {}) as unknown as Record<string, unknown>;
    const fabrica = DEF as unknown as Record<string, unknown>;
    const ja = (k: string) =>
      e.feitas.includes(k) || String(tem[k] ?? '') != String(fabrica[k] ?? '');
    const forte = ['musculo', 'forca'].includes(p.perfilEntrada);
    const x = PERGUNTAS.find(([k]) => !ja(k) && (k != 'nivel' || forte));
    if (x) gravar({ ...e, dia: hoje, id: x[0] });
    return x;
  }
  const achar = (id: string) => PERGUNTAS.find(x => x[0] == id);

  const DIFICIL: Record<string, (d: Date) => boolean> = {
    tarde: d => d.getHours() >= 16 && d.getHours() < 19,
    noite: d => d.getHours() >= 19 && d.getHours() < 23,
    fds: d => d.getDay() == 0 || d.getDay() == 6,
  };
  /* uma comida que enche, sem o que a pessoa não come ou que dá alergia */
  function enche(p: Perfil) {
    if (p.perfilEntrada != 'peso' || !DIFICIL[p.dificil]?.(new Date())) return '';
    if (p.care.d.renal || p.care.d.ta) return '';
    const l = ['iogurte', 'banana', 'maca', 'ovo', 'laranja'].filter(
      k => !(p.food[k]! < 0) && !window.Alergia.chave(p, k).length,
    );
    return l.length ? FOOD[l[new Date().getDate() % l.length]!]![0] : '';
  }

  const daqui = (n: number) => iso(new Date(Date.now() + n * 864e5));
  const passou = (de: string, dias: number) =>
    !!de && Date.parse(today()) - Date.parse(de) >= dias * 864e5;

  let mostrado = '';
  function cartao() {
    const onde = document.getElementById('dia4');
    if (!onde) return;
    let el = document.getElementById('enDia') as HTMLElement | null;
    if (!el) {
      el = document.createElement('section');
      el.id = 'enDia';
      onde.before(el);
      el.onclick = responder;
    }
    const p = pf();
    let html = '';
    /* na primeira semana, um cartão por vez: a pergunta espera o passo do dia */
    const guia = window.Semana?.pendente();
    if (p.perfilEntrada && !p.pend && !guia && !window.Memoria?.ler().off) {
      const depois = window.EntradaPerfis.achar(p.proximo);
      const e = ler(),
        x = pergunta(p, e),
        comida = enche(p);
      if (p.perfilEntrada == 'iniciante' && depois && passou(p.perfilEm, 28))
        html =
          `<p>Já faz 4 semanas. Quer o perfil <b>${depois.curto}</b>?</p><div class="chips">` +
          `<button type="button" class="ghost" data-depois="sim">Ver o que muda</button>` +
          `<button type="button" class="ghost" data-depois="nao">Agora não</button></div>`;
      else if (x)
        html =
          `<p><b>${x[1]}</b></p><div class="chips">` +
          x[2]
            .map(([t], i) => `<button type="button" class="ghost" data-r="${i}">${t}</button>`)
            .join('') +
          `</div><button type="button" class="link" data-hojenao>Hoje não</button>`;
      if (comida) html += `<p class="small">Bateu fome? ${esc(comida)} enche bem.</p>`;
    }
    el.hidden = !html;
    if (html == mostrado) return;
    mostrado = html;
    el.innerHTML = html;
  }

  function responder(ev: MouseEvent) {
    const b = (ev.target as Element).closest<HTMLElement>('button');
    if (!b || !ready()) return;
    const p = pf(),
      e = ler();
    if (b.dataset.depois) {
      if (b.dataset.depois == 'sim') window.BoasVindas.trocar(p.proximo);
      save('perfil', { ...(prof || {}), proximo: '' });
      return;
    }
    if (b.dataset.hojenao !== undefined) {
      const nao = e.nao + 1;
      const pausa = nao >= 3 ? daqui(7) : '';
      gravar({ ...e, feitas: [...e.feitas], dia: today(), id: '', nao: nao % 3, pausa });
      return cartao();
    }
    const x = achar(e.id!);
    const o = x?.[2][+b.dataset.r!];
    if (!x || !o) return;
    gravar({ ...e, nao: 0, feitas: [...e.feitas, x[0]] });
    save('perfil', { ...(prof || {}), [x[0]]: o[1] });
    toast(o[2]);
  }

  /* "O que quer melhorar primeiro": a linha do Início sobe */
  function ordem() {
    const p = pf();
    const linha =
      p.perfilEntrada == 'saude' &&
      (
        { sono: 'sono', comida: 'dieta', folego: 'exercicio', forca: 'exercicio' } as Record<
          string,
          string
        >
      )[p.cuidar];
    const ul = document.getElementById('dia4');
    const li = linha && ul?.querySelector(`[data-linha="${linha}"]`);
    if (li && ul!.firstElementChild != li) ul!.prepend(li);
  }

  function botao() {
    const f = document.getElementById('f');
    if (!f || document.getElementById('enPerfil')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'enPerfil';
    b.className = 'ghost';
    b.textContent = 'Escolher perfil 3D';
    b.onclick = () => window.BoasVindas.trocar();
    f.before(b);
  }

  function pintar() {
    botao();
    if (tab != 'inicio') return;
    ordem();
    cartao();
  }
  window.Design?.aoPintar(pintar);
})();
