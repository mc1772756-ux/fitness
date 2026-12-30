// Meus padrões: a linha recolhida no Início e a opção de religar nos Ajustes.
(() => {
  const AVISO =
    'Apareceram juntos. Isso não prova que um causa o outro: pode ser coincidência ou outro motivo.';
  const num = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const memoria = () => (docs.padroes || {}) as MemoriaPadroes;

  function gravar(campos: Partial<MemoriaPadroes>) {
    if (!ready()) return;
    save('padroes', { ...memoria(), ...campos, type: 'padroes' });
  }

  function pedido(): PedidoPadroes {
    const p = pf(),
      semDados = pend(p) || !!p.care.block;
    return {
      hoje: today(),
      meta: goals().p || 0,
      deitar: SonoAnalise.valida(p.hdorme as string) ? (p.hdorme as string) : '23:00',
      travas: {
        semIdeias: semDados,
        semProteina: p.nums == 'nao' || !!p.care.d.renal,
        hipo: !!p.care.hipo,
        semNum: p.nums == 'nao',
      },
      memoria: memoria(),
    };
  }

  function tendencias() {
    const semNum = pf().nums == 'nao',
      t = PadroesContas.tendencias(docs, today(), semNum);
    const linha = (nome: string, x: Tendencia, texto: (v: number) => string, antes = texto) => {
      const fala = (l: Tendencia['agora'], f: typeof texto) =>
        l.n >= 5 ? f(l.v!) : 'poucos registros';
      const alto = Math.max(...x.barras.map(v => v ?? 0), 0.01);
      return (
        `<div class="pd-t"><span><b>${nome}</b><span>${fala(x.agora, texto)}</span>` +
        `<span class="dim">Antes: ${fala(x.antes, antes)}</span></span>` +
        `<span class="pd-s" role="img" aria-label="Últimas 8 semanas">` +
        x.barras
          .map((v, i) => {
            const h = v === null ? 0 : Math.max(6, (v / alto) * 100);
            return `<i class="${i > 3 ? 'n' : ''}" style="height:${h}%"></i>`;
          })
          .join('') +
        `</span></div>`
      );
    };
    const de = (x: Tendencia['agora']) => `${x.v} de ${x.n}`;
    return (
      linha('Alimentação', t.comida, v =>
        semNum ? `${v} dias com refeição anotada` : `${R(v)} g de proteína por dia`,
      ) +
      linha('Exercício', t.exercicio, v => `${num(v)} por semana`) +
      linha('Sono', t.sono, v => `${num(v)} h por noite`) +
      linha(
        'Recuperação',
        t.recuperacao,
        () => `${de(t.recuperacao.agora)} treinos pesados`,
        () => de(t.recuperacao.antes),
      )
    );
  }

  const barra = (nome: string, a: number, n: number) =>
    `<div>${nome}: <b>${a} de ${n}</b><div class="bar" aria-hidden="true">` +
    `<i style="width:${n ? (a / n) * 100 : 0}%"></i></div></div>`;

  function cartaoPadrao(x: Par) {
    const t = PadroesIdeias.TEXTOS[x.id];
    return (
      `<div class="pd-c"><p><b>${t.nome}</b><br><span class="small">Contando ${t.conta}.</span></p>` +
      barra(t.lados[0], x.a, x.n) +
      barra(t.lados[1], x.b, x.m) +
      `<p class="small dim">${AVISO}</p></div>`
    );
  }

  function cartaoIdeia(id: string) {
    const i = PadroesIdeias.IDEIAS[id];
    return (
      `<h3>Quer testar?</h3><div class="pd-c"><p><b>${i.nome}</b> por 7 dias e ver ${i.ver}.</p>` +
      `<div class="row"><button class="btn" data-pd="testar">Quero testar</button>` +
      `<button class="ghost" data-pd="depois">Agora não</button></div>` +
      `<button class="link" data-pd="nunca">Não sugerir mais isso</button>` +
      `<p class="small dim">É só uma ideia. Seu plano não muda sozinho.</p></div>`
    );
  }

  function cartaoTeste(t: TesteNaTela) {
    const i = PadroesIdeias.IDEIAS[t.id],
      texto = PadroesIdeias.TEXTOS[t.padrao];
    const n = t.feitos.length;
    const marcados = `Você marcou ${n} ${n == 1 ? i.marca.slice(0, -1) : i.marca}.`;
    const ontem = t.podeMarcar ? '<button class="btn" data-pd="fiz">Fiz ontem</button>' : '';
    const semana = (nome: string, x: Par) => barra(nome, x.a + x.b, x.n + x.m);
    return (
      `<h3>Seu teste</h3><div class="pd-c"><p><b>${i.nome}</b><br>` +
      (t.fim
        ? `Os 7 dias passaram. ${marcados}</p>` +
          `<p class="small">Contando ${texto.conta}:</p>` +
          semana('Semana anterior', t.antes) +
          semana('Semana do teste', t.agora) +
          `<div class="row">${ontem}<button class="ghost" data-pd="continuar">Continuar</button>` +
          `<button class="ghost" data-pd="encerrar">Encerrar</button></div>` +
          `<p class="small dim">Uma semana não prova nada. Você decide se vale a pena.</p>`
        : `Dia ${t.dia} de 7. ${marcados}</p>` +
          `<div class="row">${ontem}<button class="ghost" data-pd="parar">Parar</button></div>` +
          `<p class="small dim">No fim, o app mostra a semana do teste ao lado da anterior.</p>`) +
      `</div>`
    );
  }

  let escolhido: ReturnType<typeof PadroesIdeias.escolher>;

  function montar() {
    const c = pedido(),
      j = PadroesContas.juntados(docs, c.hoje),
      teste = PadroesIdeias.teste(docs, c);
    escolhido = PadroesIdeias.escolher(docs, c);
    const { padrao, dor } = escolhido;
    /* uma semana de meta por vez: durante o Recomeço de ano não há ideia nova */
    const ideia = window.Recomeco?.ativo(docs, c.hoje) ? null : escolhido.ideia;
    const desligar =
      '<p class="pd-fim"><button class="link" data-pd="desligar">Desligar as comparações</button></p>';
    const pouco = j.noites < 14 && j.treinos < 10 && j.comida < 14;
    if (pouco && !teste) {
      const falta = (nome: string, v: number, de: number, o: string) =>
        `<div class="pd-t"><span><b>${nome}</b><span>${v} de ${de} ${o}</span></span></div>`;
      return {
        sub: 'Ainda juntando registros',
        corpo:
          '<p>Para comparar, faltam registros. Anote quando quiser.</p>' +
          falta('Sono', j.noites, 14, 'noites') +
          falta('Treinos avaliados', j.treinos, 10, 'treinos') +
          falta('Alimentação', j.comida, 14, 'dias com 2 refeições') +
          desligar,
      };
    }
    const juntos = c.travas.semIdeias
      ? ''
      : '<h3>Apareceram juntos</h3>' +
        (padrao
          ? cartaoPadrao(padrao)
          : '<p>Nenhum padrão claro até agora. Isso também é uma resposta.</p>') +
        (dor
          ? '<p class="small">Você marcou dor em algum treino. Se ela continuar, procure um ' +
            'profissional.</p>'
          : '');
    const sub = teste
      ? teste.fim
        ? 'Teste terminado: veja as duas semanas'
        : `Teste em andamento: dia ${teste.dia} de 7`
      : c.travas.semIdeias
        ? 'Últimas 4 semanas'
        : padrao
          ? ideia
            ? '1 padrão e 1 ideia para testar'
            : '1 padrão'
          : 'Nenhum padrão claro';
    const ajuda = c.travas.semIdeias
      ? ''
      : '<details class="pd-ajuda"><summary>Como o app compara</summary><p class="small">Olha as ' +
        'últimas 12 semanas e só mostra um padrão com pelo menos 5 registros de cada lado e uma ' +
        'diferença grande, difícil de ser só acaso. Depois de uma noite ruim o app já deixa o ' +
        'treino mais leve, o que pode esconder a ligação entre sono e treino.</p></details>';
    return {
      sub,
      corpo:
        '<h3>Últimas 4 semanas</h3>' +
        tendencias() +
        juntos +
        (teste ? cartaoTeste(teste) : ideia ? cartaoIdeia(ideia) : '') +
        ajuda +
        desligar,
    };
  }

  let mostrado = '';
  function pintar() {
    const off = !!memoria().off;
    $('padroesOn').checked = !off;
    if (tab != 'inicio') return;
    $('padroes').hidden = off;
    if (off) return;
    const x = montar(),
      chave = x.sub + x.corpo;
    /* redesenhar sem mudança tiraria o foco do botão */
    if (chave == mostrado) return;
    mostrado = chave;
    $('pdSub').textContent = x.sub;
    $('pdCorpo').innerHTML = x.corpo;
  }

  const comecar = (id: string, padrao: number) =>
    gravar({ teste: { id, padrao, ini: today(), feitos: [] } });
  const adiar = (id: string) =>
    gravar({
      teste: undefined,
      depois: { ...memoria().depois, [id]: SonoAnalise.somaDia(today(), 14) },
    });
  const ACOES: Record<string, () => void> = {
    testar: () => comecar(escolhido.ideia!, escolhido.padrao!.id),
    depois: () => adiar(escolhido.ideia!),
    nunca: () => gravar({ nunca: [...(memoria().nunca || []), escolhido.ideia!] }),
    fiz: () => {
      const t = PadroesIdeias.teste(docs, pedido());
      if (t?.podeMarcar) gravar({ teste: { ...memoria().teste!, feitos: [...t.feitos, t.ontem] } });
    },
    parar: () => adiar(memoria().teste!.id),
    encerrar: () => adiar(memoria().teste!.id),
    continuar: () => comecar(memoria().teste!.id, memoria().teste!.padrao),
    desligar: () => {
      gravar({ off: 1 });
      toast('Comparações desligadas. Dá para religar em Ajustes.', 'Desfazer', () =>
        gravar({ off: undefined }),
      );
    },
  };
  $('padroes').addEventListener('click', (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-pd]');
    if (b) ACOES[b.dataset.pd!]?.();
  });
  $('padroesOn').onchange = (e: Event) =>
    gravar({ off: (e.target as HTMLInputElement).checked ? undefined : 1 });
  Design.aoPintar(pintar);
})();
