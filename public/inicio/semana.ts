/* Primeira semana guiada: no Início, uma função por dia para quem é novo. Nada fica bloqueado. */
(() => {
  const CHAVE = 'passo-prato-semana';

  interface Passo {
    id: string;
    /** linha do Início que fica apagada até o passo chegar */
    linha?: string;
    t: string;
    s: string;
    b: string;
  }

  /* só entra o que serve para o perfil */
  function passos(): Passo[] {
    const p = pf(),
      semConta = p.nums == 'nao' || p.care.d.ta,
      simples = document.documentElement.hasAttribute('data-simples');
    const lista: (Passo | false)[] = [
      !p.care.block && {
        id: 'exercicio',
        linha: 'exercicio',
        t: 'Treino guiado',
        s: 'Um exercício por vez, com boneco, voz e cronômetro.',
        b: 'Ver o treino',
      },
      {
        id: 'prato',
        linha: 'dieta',
        t: semConta ? 'Anotar a refeição' : 'Foto do prato',
        s: semConta
          ? 'Marque o que comeu com um toque, sem conta nenhuma.'
          : 'Fotografe antes de comer: eu estimo calorias e proteínas.',
        b: 'Ver a Dieta',
      },
      !p.care.noWater && {
        id: 'agua',
        linha: 'agua',
        t: 'Água',
        s: 'Cada copo é um toque. Pode começar agora.',
        b: '+ 1 copo',
      },
      {
        id: 'sono',
        linha: 'sono',
        t: 'Sono',
        s: 'Diga como dormiu. Depois de noite ruim, eu pego leve.',
        b: 'Ver o Sono',
      },
      !p.care.d.renal && {
        id: 'cardapio',
        t: 'Cardápio e compras',
        s: 'O cardápio da semana vira lista de compras.',
        b: 'Ver o cardápio',
      },
      {
        id: 'lupa',
        t: 'Pergunte na lupa',
        s: 'Escreva do seu jeito: “posso comer pizza?” ou “cansei, treino hoje?”.',
        b: 'Abrir a lupa',
      },
      !simples && {
        id: 'agenda',
        t: 'Sua evolução',
        s: 'Plano de 12 semanas e linha do tempo ficam na Agenda.',
        b: 'Ver a Agenda',
      },
    ];
    return lista.filter(x => !!x);
  }

  const ler = () => Guardado.lerJson<EstadoSemana | null>(CHAVE, null);
  const gravar = (e: EstadoSemana) => Guardado.gravar(CHAVE, JSON.stringify(e));

  /* o passo que está valendo hoje, ou nada */
  function atual() {
    if (!loaded) return;
    const antes = ler(),
      l = passos();
    let e = window.SemanaRegras.avancar(antes, {
      hoje: today(),
      jaUsava: !!Guardado.ler('passo-prato-tutorial'),
      temPerfil: !!prof?.idade,
      datas: Object.values(docs).flatMap(d => (d.date ? [d.date] : [])),
    });
    if (e && !e.fim && e.i! >= l.length) e = { fim: true };
    if (e && JSON.stringify(e) != JSON.stringify(antes)) gravar(e);
    if (!e || e.fim || !prof?.idade) return;
    return { e, l, passo: l[e.i!] };
  }

  const pendente = () => {
    const x = atual();
    return !!x && !x.e.feito;
  };

  /* as linhas do que ainda não foi apresentado ficam mais apagadas, sem travar */
  function apagar(x: ReturnType<typeof atual>) {
    document.querySelectorAll<HTMLElement>('#dia4 [data-linha]').forEach(li => {
      const n = x ? x.l.findIndex(p => p.linha == li.dataset.linha) : -1;
      li.classList.toggle('depois', !!x && n > x.e.i!);
    });
  }

  let mostrado = '';
  function cartao() {
    const onde = document.getElementById('diaR');
    if (!onde) return;
    const x = atual();
    apagar(x);
    let el = document.getElementById('semana') as HTMLElement | null;
    const html =
      x && !x.e.feito
        ? `<summary><b>Dia ${x.e.i! + 1} de ${x.l.length}:</b> ${x.passo.t}</summary>` +
          `<p>${x.passo.s}</p>` +
          `<div class="row"><button type="button" class="ghost" data-ver>${x.passo.b}</button>` +
          `<button type="button" class="link" data-pula>Pular</button>` +
          `<button type="button" class="link" data-fim>Encerrar guia</button></div>`
        : '';
    if (!el) {
      if (!html) return;
      el = document.createElement('details');
      el.id = 'semana';
      el.setAttribute('aria-label', 'Primeira semana');
      onde.before(el);
      el.onclick = tocar;
    }
    el.hidden = !html;
    if (html == mostrado) return;
    mostrado = html;
    /* passo novo chega fechado, numa linha só */
    (el as HTMLDetailsElement).open = false;
    el.innerHTML = html;
  }

  const ABRIR: Record<string, () => void> = {
    exercicio: () => (location.hash = 'exercicio'),
    prato: () => (location.hash = 'dieta'),
    agua: () => {
      water(1);
      toast('Água anotada.', 'Desfazer', () => water(-1));
    },
    sono: () => (location.hash = 'dormir'),
    cardapio: () => {
      location.hash = 'dieta';
      setTimeout(() => $('menuSec')?.scrollIntoView(), 50);
    },
    lupa: () => $('lupa')?.click(),
    agenda: () => (location.hash = 'agenda'),
  };

  function tocar(ev: MouseEvent) {
    const b = (ev.target as Element).closest<HTMLElement>('button'),
      x = atual();
    if (!b || !x || !ready()) return;
    const fim = b.dataset.fim !== undefined;
    gravar(fim ? { fim: true } : { ...x.e, feito: true });
    /* redesenha tudo: a pergunta do dia volta a aparecer */
    render();
    if (b.dataset.ver !== undefined) ABRIR[x.passo.id]!();
  }

  window.Semana = { pendente };
  window.Design?.aoPintar(() => {
    if (tab == 'inicio') cartao();
  });
  /* o perfil termina dentro de uma janela: confere de novo quando ela fecha */
  document.addEventListener('close', () => setTimeout(() => tab == 'inicio' && cartao()), true);
})();
