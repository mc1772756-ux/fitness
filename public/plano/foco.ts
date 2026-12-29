/* Refinamento do objetivo e ligação do programa ativo com treino, dieta e agenda.
   As restrições de saúde valem acima de tudo: na dúvida, o ritmo fica normal ou leve. */
(() => {
  const AREAS = [
    ['', 'Sem preferência'],
    ['p', 'Peito'],
    ['c', 'Costas'],
    ['s', 'Ombros'],
    ['b', 'Braços'],
    ['a', 'Abdômen'],
    ['g', 'Glúteos'],
    ['t', 'Coxas'],
    ['k', 'Panturrilhas'],
  ];
  const SEGUNDO = [
    ['', 'Nenhum'],
    ['forca', 'Ficar mais forte'],
    ['folego', 'Ter mais fôlego'],
  ];
  const RITMO = [
    ['', 'O app escolhe'],
    ['leve', 'Leve'],
    ['normal', 'Normal'],
    ['puxado', 'Puxado'],
  ];
  const PRAZO = [
    ['', 'Sem prazo'],
    ['4', '1 mês'],
    ['12', '3 meses'],
    ['26', '6 meses'],
  ];
  // O que cada programa ativo pede do resto do app.
  const PROGRAMAS: Record<string, Programa> = {
    corrida: { dica: 'Nos dias de corrida, coma uma fruta ou pão 1 a 2 horas antes.' },
    barra: { areas: ['c', 'b'], dica: 'O treino de força ganha mais costas e braços.' },
    dez: { dica: 'Antes da corrida longa, coma uma fruta ou pão 1 a 2 horas antes.' },
    flexao: { areas: ['p', 'b'], dica: 'O treino de força ganha mais peito e braços.' },
    postura: { dica: 'Levante e ande um pouco a cada 30 a 60 minutos sentado.' },
    escada: { dica: 'Faça numa escada com corrimão, sem pressa de ir além.' },
    futebol: { dica: 'Faça o programa antes do treino de bola.' },
    barriga: {
      areas: ['a'],
      obj: 'emagrecer',
      dica: 'A dieta passa a mirar a perda de gordura, sem cortes radicais.',
    },
    posparto: { obj: 'saude', ritmo: 'leve', dica: 'Treino e dieta ficam no modo leve.' },
    lesao: { ritmo: 'leve', dica: 'O treino fica no modo leve.' },
  };

  const imc = (p: Perfil) => (+p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0);
  const nomeArea = (id: string) => AREAS.find(a => a[0] === id)?.[1].toLowerCase() || '';

  // Programa em andamento, ou null. Alerta de saúde suspende a ligação.
  function ativo(docs: Record<string, Registro>): { id: string; estado: EstadoPrograma } | null {
    const d = docs?.objetivo;
    const e = d?.planos?.[d.ativo];
    return e && !d.alerta && !e.pausa && PROGRAMAS[d.ativo] ? { id: d.ativo, estado: e } : null;
  }

  // Só quem não informou nenhum problema pode pedir ritmo puxado.
  function podePuxar(p: Perfil) {
    const idade = +p.idade,
      m = imc(p);
    return (
      !p.pend &&
      !['nunca', '6m'].includes(p.hist) &&
      idade >= 18 &&
      idade < 60 &&
      !(p.doe || []).length &&
      !(p.rem || []).length &&
      !(p.lim || []).length &&
      !p.lesao &&
      !p.outra &&
      m >= 18.5 &&
      m < 35
    );
  }

  // Com alguma trava de saúde, o programa não muda o objetivo da dieta.
  function podeEmagrecer(p: Perfil) {
    const c = p.care,
      trava = c.noDef || c.noGoal || c.block || c.d.ta || c.d.gest || c.d.cardio || c.d.dm1;
    return !p.pend && +p.idade >= 18 && imc(p) >= 18.5 && !trava;
  }

  // Ajusta o perfil calculado (p), sem mudar o que está salvo.
  function aplicar(p: Perfil, docs: Record<string, Registro>) {
    const a = ativo(docs),
      prog = a ? PROGRAMAS[a.id] : {};
    p.programa = a ? a.id : '';
    if (prog.obj === 'saude' || (prog.obj === 'emagrecer' && podeEmagrecer(p))) p.obj = prog.obj;
    const pedido = prog.ritmo || p.ritmo || 'normal';
    p.ritmoFinal = pedido === 'puxado' && !podePuxar(p) ? 'normal' : pedido;
    p.areas = p.pend ? [] : [...new Set([p.foco, ...(prog.areas || [])].filter(Boolean))];
    p.prioridade = [...new Set([...(p.prioridade || []), ...p.areas])];
    return p;
  }

  // Calorias: multiplicador sobre o gasto, ou null para usar o padrão do objetivo.
  function fator(p: Perfil) {
    const tabela: Record<string, Record<string, number>> = {
      emagrecer: { leve: 0.9, normal: 0.85, puxado: 0.8 },
      musculo: { leve: 1.05, normal: 1.1, puxado: 1.15 },
    };
    return tabela[p.obj]?.[p.ritmoFinal] ?? null;
  }

  // Séries a mais ou a menos por exercício.
  const series = (p: Perfil) =>
    (({ leve: -1, puxado: 1 }) as Record<string, number>)[p.ritmoFinal] || 0;
  const descanso = (p: Perfil) => (p.obj2 === 'forca' && !p.pend ? 30 : 0);

  // Caminhada extra por semana para quem quer fôlego, só sem problema informado.
  const minutos = (p: Perfil) => (p.obj2 === 'folego' && podePuxar(p) ? 30 : 0);

  // Garante um exercício para cada área pedida. serve(id) já confere saúde e aparelhos.
  function reforcar(
    lista: string[],
    areas: string[],
    serve: Serve,
    musculos: Record<string, string>,
  ) {
    const r = [...lista];
    for (const area of areas) {
      if (r.some(id => (musculos[id] || '').includes(area))) continue;
      const novo = Object.keys(musculos)
        .filter(id => musculos[id][0] === area && !r.includes(id) && serve(id))
        .shift();
      if (novo) r.push(novo);
    }
    return r;
  }

  // Nota extra de uma receita conforme o objetivo (bem menor que a nota de saúde).
  function nota(p: Perfil, kcal: number, prot: number) {
    /* com doença, remédio ou 60+, a proteína segue só o teto de cada dia */
    if (!kcal || p.pend || (p.doe || []).length || (p.rem || []).length || +p.idade >= 60) return 0;
    const densa = (prot * 4) / kcal;
    if (p.obj === 'musculo') return densa >= 0.2 ? 2 : 0;
    if (p.obj === 'emagrecer') return (densa >= 0.2 ? 1 : 0) + (kcal <= 450 ? 1 : 0);
    return 0;
  }

  // Próximas datas do programa. Corrida e barriga caem nos dias sem força; o resto, na força.
  function proximas(
    plano: PlanoObjetivo,
    estado: EstadoPrograma,
    hoje: string,
    diasForca: number[],
    n = 6,
  ) {
    const emForca = !['corrida', 'dez', 'escada', 'barriga'].includes(plano.id);
    const total = (plano.sessoesDe ? plano.sessoesDe(estado.regiao) : plano.sessoes).length;
    const falta = Math.min(n, Math.max(0, total - estado.passo));
    const soLivres = diasForca.length < 7;
    const datas = [];
    let d = new Date(hoje + 'T12:00:00Z'),
      ult = estado.ult ? Date.parse(estado.ult + 'T12:00:00Z') : -Infinity;
    for (let i = 0; i < 120 && datas.length < falta; i++) {
      const forca = diasForca.includes(d.getUTCDay());
      const preferido = emForca ? forca || !diasForca.length : !forca || !soLivres;
      const descansou = +d - ult >= plano.folga * 864e5;
      // Se o dia preferido demorar demais, usa o primeiro dia já descansado.
      if (descansou && (preferido || +d - ult >= (plano.folga + 2) * 864e5)) {
        datas.push(d.toISOString().slice(0, 10));
        ult = d.getTime();
      }
      d = new Date(d.getTime() + 864e5);
    }
    return datas;
  }

  // O que o app sugere para quem não sabe o que marcar.
  function sugestao(p: Perfil) {
    if (p.pend || !+p.idade) return { ritmo: '', texto: 'Preencha idade, peso e altura.' };
    const ritmo = ['nunca', '6m'].includes(p.hist) || +p.idade >= 60 ? 'leve' : 'normal';
    const programa =
      p.obj2 === 'folego'
        ? 'a corrida de 5 km'
        : p.obj2 === 'forca'
          ? 'a primeira barra fixa'
          : p.obj === 'emagrecer' && podeEmagrecer(p)
            ? 'o programa para reduzir a barriga'
            : '';
    return {
      ritmo,
      texto:
        `Sugestão: ritmo ${ritmo}` +
        (programa ? ` e, se quiser, ${programa} (na aba Exercício).` : '.'),
    };
  }

  // Campos do Perfil. chips e fs vêm do próprio formulário.
  function html(chips: Chips, fs: (l: string, h: string) => string) {
    const opcoes = AREAS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    return (
      '<details id="refinar"><summary>Ajustar o objetivo (opcional)</summary><div class="sec">' +
      fs('Também quer', chips('obj2', 'radio', SEGUNDO)) +
      `<label>Parte do corpo em foco<select name="foco" id="foco">${opcoes}</select></label>` +
      fs('Ritmo', chips('ritmo', 'radio', RITMO)) +
      fs('Em quanto tempo quer reavaliar?', chips('prazo', 'radio', PRAZO)) +
      '<p class="note" id="focoDica"></p></div></details>'
    );
  }

  function dica(p: Perfil) {
    const partes = [sugestao(p).texto];
    if (p.ritmo === 'puxado' && !podePuxar(p)) {
      partes.push('Pelas suas respostas, o ritmo fica normal, por segurança.');
    }
    if (p.foco) partes.push(`O treino dá uma série a mais para ${nomeArea(p.foco)}.`);
    if (p.foco === 'a') partes.push('Isso fortalece, mas não queima a gordura da barriga.');
    return partes.join(' ');
  }

  const br = (d: string) => d.split('-').reverse().slice(0, 2).join('/');

  // Cartão "Seu programa" na Agenda.
  function pintar({ docs, hoje, plano, dias, reavaliar }: PedidoFoco) {
    const el = document.getElementById('focoAg');
    if (!el) return;
    const a = ativo(docs);
    const prog = a && plano(a.id);
    let h = '';
    if (prog) {
      const total = (prog.sessoesDe ? prog.sessoesDe(a.estado.regiao) : prog.sessoes).length;
      const datas = proximas(prog, a.estado, hoje, dias);
      h +=
        `<h2>Seu programa: ${prog.nome}</h2>` +
        `<p>${Math.min(a.estado.passo, total)} de ${total} treinos feitos.</p>` +
        `<progress max="${total}" value="${a.estado.passo}" style="width:100%" ` +
        'aria-label="Progresso no programa"></progress>' +
        (datas.length
          ? `<p>Próximas: <b>${datas.map(br).join(', ')}</b>.</p>`
          : '<p><b>Programa concluído.</b></p>') +
        `<p class="small dim">${PROGRAMAS[a.id].dica} Faça na aba Exercício.</p>`;
    }
    if (reavaliar) {
      h +=
        `<p>Reavaliação do objetivo em <b>${br(reavaliar)}</b>: compare peso, cintura ` +
        'e como o treino está. O app não promete um resultado em números.</p>';
    }
    el.hidden = !h;
    if (el.innerHTML !== h) el.innerHTML = h;
  }

  globalThis.Foco = {
    ativo,
    podePuxar,
    aplicar,
    fator,
    series,
    descanso,
    minutos,
    reforcar,
    nota,
    proximas,
    sugestao,
    html,
    dica,
    pintar,
  };
})();
