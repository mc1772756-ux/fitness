// "O que o app aprendeu", no alto de "Meus padrões". A pessoa corrige com um toque.
(() => {
  const DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  interface Item {
    id: string;
    nome: string;
    valor: string;
    prova: string;
    usar: string;
    faz: () => void;
  }

  const vezes = (n: number) => (n == 1 ? '1 vez' : `${n} vezes`);

  function itens(): Item[] {
    const p = pf(),
      l: Item[] = [],
      livre = !p.care.block && !p.pend;
    const h = livre ? RecadoDia.habitoHora(today()) : null;
    if (h)
      l.push({
        id: 'hora',
        nome: 'Horário de treino',
        valor: 'Perto das ' + h.h,
        prova: `${h.perto} dos últimos ${h.de} treinos`,
        usar: 'Usar no plano',
        faz: () => Memoria.mudarHora(h.h),
      });
    for (const [nome] of p.care.d.renal ? [] : MENU) {
      const c = Habitos.prato(docs, today(), nome);
      if (!c || window.Alergia?.texto(p, ...c.itens).length) continue;
      const usado = Memoria.ler().primeiro?.includes(c.chave);
      l.push({
        id: 'prato:' + nome,
        nome: nome + ' de sempre',
        valor: c.itens.join(', '),
        prova: `${c.n} dos últimos ${c.de} anotados` + (usado ? '. Já é o 1º em Repetir.' : ''),
        usar: usado ? '' : 'Pôr em 1º no Repetir',
        faz: () => Memoria.gravar({ primeiro: [...(Memoria.ler().primeiro || []), c.chave] }),
      });
    }
    const f = livre ? Habitos.falha(docs, today(), p.dias.map(Number)) : null;
    if (f)
      l.push({
        id: 'falha',
        nome: 'Treino de ' + DIA[f.wd],
        valor: 'É o que mais fica sem fazer',
        prova: `Feito em ${f.fez} das últimas ${f.de} semanas`,
        usar: 'Trocar o dia',
        faz: () => Memoria.ir('perfil'),
      });
    const d = livre ? Habitos.pesa(docs) : null;
    const facil = d && EX[d.id] ? viz(d.id, -1, []) : '';
    if (d && facil && !p.troca[d.id])
      l.push({
        id: 'pesa:' + d.id,
        nome: 'O que mais pesa',
        valor: EX[d.id].n,
        prova: `Difícil em ${d.n} dos últimos ${d.de} treinos com ele`,
        usar: 'Trocar por ' + EX[facil].n.toLowerCase(),
        faz: () => trocar(d.id, facil),
      });
    for (const c of window.Conselhos?.lista() || [])
      l.push({
        id: 'conselho:' + c.id,
        nome: c.nome,
        valor: c.descansa ? 'Em descanso' : 'Você aceitou ' + vezes(c.aceitos),
        prova: c.vistos ? `Deu certo em ${c.certos} de ${c.vistos}` : 'Ainda sem como conferir',
        usar: c.descansa ? 'Voltar a sugerir' : 'Sugerir menos',
        faz: () => window.Conselhos!.menos(c.id, !c.descansa),
      });
    return l.filter(x => !Memoria.recusado(x.id));
  }

  let mostrado = '',
    atuais: Item[] = [];
  function html() {
    atuais = itens();
    const linhas = atuais.map(
      (x, i) =>
        `<div class="ap"><p><b>${x.nome}</b><br>${esc(x.valor)}<br>` +
        `<span class="small dim">${x.prova}</span></p>` +
        `<details><summary>Corrigir</summary><div class="row">` +
        (x.usar ? `<button class="btn" data-ap="usar" data-n="${i}">${x.usar}</button>` : '') +
        `<button class="ghost" data-ap="nao" data-n="${i}">Não é assim</button>` +
        `<button class="link" data-ap="nunca" data-n="${i}">Esquecer sempre</button>` +
        `</div></details></div>`,
    );
    return (
      '<h3>O que o app aprendeu</h3>' +
      (linhas.length
        ? linhas.join('') + '<p class="small dim">Fica só neste aparelho.</p>'
        : '<p>Ainda conhecendo você. Anote treinos e refeições quando quiser.</p>')
    );
  }

  function pintar() {
    const corpo = document.getElementById('pdCorpo');
    if (!corpo || tab != 'inicio') return;
    let el = document.getElementById('aprendeu');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aprendeu';
      corpo.before(el);
      el.onclick = e => {
        const b = (e.target as Element).closest<HTMLElement>('[data-ap]');
        if (!b) return;
        const x = atuais[+b.dataset.n!];
        if (b.dataset.ap == 'usar') x.faz();
        else if (b.dataset.ap == 'nao') Memoria.adiar(x.id, 60);
        else Memoria.nunca(x.id);
      };
    }
    el.hidden = !!Memoria.ler().off;
    if (el.hidden) return;
    const novo = html();
    if (novo == mostrado) return;
    mostrado = novo;
    el.innerHTML = novo;
  }
  Design.aoPintar(pintar);
})();
