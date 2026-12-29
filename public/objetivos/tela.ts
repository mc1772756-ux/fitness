// Tela dos planos por objetivo, na aba Exercício.
(() => {
  const R = () => globalThis.ObjRegras;
  let ctx = null as unknown as PedidoObjetivos,
    escolhido: string | null = null,
    fazendo: string | null = null,
    ultimo = '',
    aviso = '';

  const caixa = () => document.getElementById('objS');
  const doc = () =>
    (ctx.docs.objetivo || { type: 'objetivo', ativo: null, planos: {} }) as DocObjetivo;

  // mais: campos do objetivo todo, como o alerta que vale para qualquer plano.
  function gravar(
    ativo: string | null,
    id?: string,
    estado?: EstadoPrograma,
    mais?: { alerta: boolean } | { alerta?: undefined },
  ) {
    if (!ctx.ready()) return false;
    const d = doc(),
      planos = { ...d.planos };
    if (id) planos[id] = estado!;
    ctx.save('objetivo', { ...d, ...mais, ativo, planos });
    return true;
  }

  const lista = (itens: string[]) => `<ul>${itens.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const botao = (a: string, texto: string, classe = 'ghost') =>
    `<button type="button" class="${classe}" data-a="${a}">${texto}</button>`;
  const caixinha = (nome: string, texto: string) =>
    '<label style="display:flex;gap:12px;margin:10px 0">' +
    `<input type="checkbox" name="${nome}" style="width:24px;height:24px;flex:none">` +
    `<span>${texto}</span></label>`;

  // Pós-parto só aparece para quem informou que é mulher. O progresso fica guardado.
  const serve = (p: PlanoObjetivo) => !p.parto || R().informouMulher(ctx.p);

  // Seção recolhida, como "Por que esse treino?": o título fica sempre à vista.
  const dobra = (titulo: string, corpo: string) =>
    `<details class="tudo"><summary><h2>${titulo}</h2></summary>${corpo}</details>`;

  // Os planos aparecem em grupos recolhidos, para a lista não ficar comprida.
  const GRUPOS: [string, string[]][] = [
    ['Correr e fôlego', ['corrida', 'dez', 'escada']],
    ['Força', ['barra', 'flexao', 'futebol', 'barriga']],
    ['Cuidar do corpo', ['postura', 'posparto', 'lesao']],
  ];

  function menu() {
    const d = doc();
    const item = (p: PlanoObjetivo) =>
      `<p style="margin-top:12px">` +
      botao('ver:' + p.id, p.nome) +
      (`<br><span class="dim small">${p.resumo}` +
        `${d.planos[p.id] ? ' Já começado.' : ''}</span></p>`);
    const grupos = GRUPOS.map(([nome, ids]) => {
      const planos = ids.map(id => R().achar(id)).filter(p => p && serve(p)) as PlanoObjetivo[];
      const aberto = planos.some(p => d.planos[p.id]) ? ' open' : '';
      return `<details${aberto}><summary>${nome}</summary>${planos.map(item).join('')}</details>`;
    });
    return dobra(
      'Planos para um objetivo',
      `<p class="dim">Opcional, um de cada vez. No mesmo dia, faça ele ou o treino normal.</p>` +
        grupos.join(''),
    );
  }

  function formulario(p: PlanoObjetivo) {
    const motivo = R().impede(p, ctx.p);
    const topo = `<h2>${p.nome}</h2><p>${p.resumo}</p>`;
    if (motivo) {
      return `${topo}<p class="tip">${motivo}</p>${botao('fechar', 'Voltar')}`;
    }
    let campos = '';
    if (p.parto) {
      campos += `<label>Data do parto<input type="date" name="parto" max="${ctx.hoje}"></label>`;
    }
    if (p.regioes) {
      campos +=
        '<label>Onde foi a lesão<select name="regiao">' +
        p.regioes.map(([id, n]) => `<option value="${id}">${n}</option>`).join('') +
        '</select></label>';
    }
    if (p.antes) {
      campos +=
        `<p style="margin-top:10px">${p.antes}</p><div class="chips">` +
        [
          ['nao', 'Não'],
          ['sim', 'Sim'],
        ]
          .map(
            ([v, t]) =>
              '<label>' + `<input type="radio" name="antes" value="${v}"><span>${t}</span></label>`,
          )
          .join('') +
        '</div>';
    }
    if (doc().alerta || R().precisaLiberar(p, ctx.p)) {
      campos += caixinha('lib', 'Um profissional de saúde me examinou e me liberou.');
    }
    return (
      `${topo}<div class="note"><h3>Pare e procure ajuda se tiver</h3>${lista(p.sinais)}</div>` +
      `<form data-form novalidate>${campos}<p role="alert" class="tip">${aviso}</p>` +
      `<div class="row"><button class="btn">Começar o plano</button>` +
      `${botao('fechar', 'Voltar', 'link')}</div></form>`
    );
  }

  const campo = (t: TesteObjetivo) =>
    `<label>${t.rotulo} (${t.un}), se quiser` +
    `<input data-teste="${t.id}" inputmode="decimal" autocomplete="off"></label>`;

  function historico(e: EstadoPrograma) {
    if (!e.testes?.length) return '';
    const linhas = e.testes.map(t => {
      const [a, m, d] = t.data.split('-');
      return `${d}/${m}: ${t.rotulo}: <b>${String(t.v).replace('.', ',')} ${t.un}</b>`;
    });
    return `<details><summary>Seus testes</summary>${lista(linhas)}</details>`;
  }

  function pergunta(p: PlanoObjetivo, s: SessaoObjetivo) {
    const testes = (s.testes || []).map(campo).join('');
    return (
      (testes ? `<div data-testes>${testes}<p role="alert" class="tip"></p></div>` : '') +
      '<h3>Como foi?</h3><div class="row">' +
      botao('fim:ok', p.piora ? 'Bem, dor até 3' : 'Deu certo', 'btn') +
      botao('fim:dor', 'Dor acima de 3') +
      botao('fim:alerta', 'Tive um sinal de alerta') +
      '</div>'
    );
  }

  function sessao(p: PlanoObjetivo, e: EstadoPrograma, a: ReturnType<ModObjRegras['atual']>) {
    const s = a.sessao;
    let h =
      `<p><b>${s!.titulo}</b> <span class="dim">treino ${a.indice! + 1} de ${a.total}</span></p>` +
      `<progress max="${a.total}" value="${a.indice}" style="width:100%" ` +
      `aria-label="Progresso no plano"></progress>${lista(s!.itens)}`;
    if (a.trava) {
      h += `<p class="tip">A próxima fase abre em ${a.trava} semana(s). Repita esta.</p>`;
    }
    if (a.confirmar && !fazendo) {
      h +=
        '<div class="note"><p>Para a próxima fase: os pontos ou o corte cicatrizaram e o ' +
        'sangramento não aumenta com exercício?</p>' +
        `<div class="row">${botao('cicatriz', 'Sim, cicatrizou')}</div>` +
        '<p class="small dim">Se ainda não, repita o treino abaixo.</p></div>';
    }
    const cuidados: string[] = [...p.dicas, ...ctx.p.care.T];
    h +=
      `<div class="note"><h3>Pare se tiver</h3>${lista(p.sinais)}` +
      '<p>Dor no peito, falta de ar ou desmaio: ligue 192.</p></div>' +
      `<details><summary>Cuidados e dicas</summary>${lista(cuidados)}</details>`;
    if (fazendo === 'fim') return h + pergunta(p, s!);
    if (fazendo === 'sim') {
      return (
        h +
        (s!.blocos ? '<div data-relogio></div>' : '') +
        `<div class="row">${botao('terminei', 'Terminei', 'btn')}` +
        `${botao('alerta', 'Parei por um sinal de alerta')}</div>`
      );
    }
    if (a.falta) {
      return h + `<p class="tip">Hoje é descanso. Próximo treino em ${a.falta} dia(s).</p>`;
    }
    return h + `<div class="row">${botao('comecar', 'Começar treino do plano', 'btn')}</div>`;
  }

  function ativo(p: PlanoObjetivo, e: EstadoPrograma) {
    const motivo = R().impede(p, ctx.p),
      a = R().atual(p, e, ctx.hoje);
    const rodape =
      '<div class="row" style="margin-top:14px">' +
      (e.passo ? botao('voltar', 'Repetir a anterior', 'link') : '') +
      botao('sair', 'Trocar de plano', 'link') +
      botao('zerar', 'Recomeçar do zero', 'link') +
      '</div>';
    let meio;
    if (motivo) meio = `<p class="tip">${motivo}</p>`;
    else if (a.fim) {
      meio = '<p><b>Plano concluído. Parabéns!</b></p>';
    } else if (R().faltaLiberar(p, e, ctx.p)) {
      meio = pedirLiberacao();
    } else {
      const pior = p.parto ? 'a dor, o inchaço ou o sangramento' : 'a dor ou o inchaço';
      meio =
        p.piora && e.ult && e.ult < ctx.hoje && !fazendo && e.viu !== ctx.hoje
          ? `<div class="note"><p>Desde o último treino, ${pior} ` +
            `pioraram?</p><div class="row">${botao('piorou', 'Pioraram')}` +
            `${botao('igual', 'Não')}</div></div>`
          : sessao(p, e, a);
    }
    return dobra(p.nome, meio + historico(e) + rodape);
  }

  // Doença que apareceu depois do começo: o plano espera a liberação.
  const pedirLiberacao = () =>
    '<div class="note"><p>Pelo que você informou agora, este plano precisa de liberação ' +
    'antes de continuar.</p></div><form data-lib novalidate>' +
    caixinha('lib', 'Um profissional de saúde me examinou e me liberou.') +
    `<p role="alert" class="tip">${aviso}</p>` +
    '<button class="ghost">Continuar o plano</button></form>';

  function parado() {
    return (
      '<h2>Planos parados</h2><div class="note"><p>Você teve um sinal de alerta. Procure um ' +
      'profissional. Se for dor no peito, falta de ar ou sangramento forte, ligue 192.</p></div>' +
      '<form data-volta>' +
      caixinha('lib', 'Fui avaliado e liberado para voltar.') +
      `<p role="alert" class="tip">${aviso}</p>` +
      '<button class="ghost">Voltar aos planos</button></form>'
    );
  }

  function desenhar() {
    const el = caixa();
    if (!el || !ctx) return;
    const d = doc(),
      ativoSalvo = R().achar(d.ativo),
      p = ativoSalvo && serve(ativoSalvo) ? ativoSalvo : null;
    if (escolhido && !serve(R().achar(escolhido)!)) escolhido = null;
    const html = d.alerta
      ? parado()
      : p && d.planos[p.id]
        ? ativo(p, d.planos[p.id])
        : escolhido
          ? formulario(R().achar(escolhido)!)
          : menu();
    if (html === ultimo) return;
    // Aberta continua aberta; quem vem do formulário também vê o plano aberto.
    const antes = el.querySelector('.tudo');
    const aberta = antes ? antes.open : !!el.firstElementChild;
    el.innerHTML = ultimo = html;
    if (aberta) el.querySelector('.tudo')?.setAttribute('open', '');
    const r = el.querySelector('[data-relogio]');
    if (r) {
      const s = R().atual(p!, d.planos[p!.id], ctx.hoje).sessao;
      globalThis.ObjRelogio.montar(r, s!.blocos!, () => {
        fazendo = 'fim';
        desenhar();
      });
    }
  }

  function limpar() {
    globalThis.ObjRelogio.parar();
    fazendo = null;
    aviso = '';
    ultimo = '';
  }

  // Junta os testes digitados ao estado. null = número inválido, mantém a tela.
  function comTestes(p: PlanoObjetivo, e: EstadoPrograma) {
    const el = caixa()!.querySelector('[data-testes]');
    if (!el) return e;
    const valores = Object.fromEntries(
      [...el.querySelectorAll('[data-teste]')].map(i => [i.dataset.teste, i.value]),
    );
    const s = R().atual(p, e, ctx.hoje).sessao;
    const r = R().anotar(e, s!, valores, ctx.hoje);
    if (r.erro) el.querySelector('[role=alert]')!.textContent = r.erro;
    return r.estado || null;
  }

  function terminar(p: PlanoObjetivo, antes: EstadoPrograma, resultado: string) {
    // Sem os dados carregados, mantém a pergunta na tela.
    if (!ctx.ready()) return;
    // Com alerta, o aviso de parar vem antes de qualquer número digitado.
    const e = resultado === 'alerta' ? comTestes(p, antes) || antes : comTestes(p, antes);
    if (!e) return;
    const novo = R().registrar(p, e, resultado, ctx.hoje);
    limpar();
    gravar(p.id, p.id, novo, resultado === 'alerta' ? { alerta: true } : {});
  }

  function clicar(ev: Event) {
    const b = ev.target!.closest('[data-a]');
    if (!b) return;
    const [a, v] = b.dataset.a.split(':');
    const d = doc(),
      p = R().achar(d.ativo),
      e = p && d.planos[p.id];
    if (a === 'ver') {
      escolhido = v;
      limpar();
      // Plano já começado volta direto de onde parou.
      if (d.planos[v]) gravar(v);
    } else if (a === 'fechar') {
      escolhido = null;
      limpar();
    } else if (a === 'cicatriz') {
      gravar(p!.id, p!.id, { ...e!, cicatrizado: true });
    } else if (a === 'comecar') {
      const ir = () => {
        fazendo = 'sim';
        desenhar();
      };
      if (ctx.p.care.check) return ctx.antes(ir);
      return ir();
    } else if (a === 'terminei') {
      globalThis.ObjRelogio.parar();
      fazendo = 'fim';
    } else if (a === 'alerta') terminar(p!, e!, 'alerta');
    else if (a === 'fim') terminar(p!, e!, v);
    else if (a === 'voltar') {
      limpar();
      gravar(p!.id, p!.id, R().voltar(e!));
    } else if (a === 'sair') {
      escolhido = null;
      limpar();
      gravar(null);
    } else if (a === 'piorou') gravar(p!.id, p!.id, { ...R().voltar(e!, 2), viu: ctx.hoje });
    else if (a === 'igual') gravar(p!.id, p!.id, { ...e!, viu: ctx.hoje });
    else if (a === 'zerar') {
      if (!b.dataset.go) {
        b.dataset.go = 1;
        b.textContent = 'Toque de novo para recomeçar';
        return;
      }
      limpar();
      escolhido = p!.id;
      const planos = { ...d.planos };
      // Os testes anotados ficam guardados para o recomeço.
      const testes = { ...d.testes };
      if (planos[p!.id]?.testes) testes[p!.id] = planos[p!.id].testes!;
      delete planos[p!.id];
      if (ctx.ready()) ctx.save('objetivo', { ...d, ativo: null, planos, testes });
    }
    desenhar();
  }

  function enviar(ev: Event) {
    ev.preventDefault();
    const f = ev.target as HTMLFormElement,
      d = doc(),
      v = Object.fromEntries(new FormData(f));
    if (f!.matches('[data-volta]')) {
      aviso = v.lib ? '' : 'Marque a liberação para voltar.';
      if (v.lib) {
        const planos = Object.fromEntries(
          Object.entries(d.planos).map(([id, e]) => [id, e.pausa ? R().retomar(e, true) : e]),
        );
        if (ctx.ready()) ctx.save('objetivo', { ...d, alerta: false, planos });
      }
    } else if (f!.matches('[data-lib]')) {
      aviso = v.lib ? '' : 'Marque a liberação para continuar.';
      const p = R().achar(d.ativo);
      if (v.lib && p) gravar(p.id, p.id, R().liberar(d.planos[p.id], ctx.p));
    } else {
      const p = R().achar(escolhido);
      const r = R().iniciar(p!, ctx.p, v, ctx.hoje, d.alerta);
      aviso = '';
      if (r.estado) {
        // Sem os dados carregados, o formulário fica como está.
        const antigos = d.testes?.[p!.id];
        const estado = antigos ? { ...r.estado, testes: antigos } : r.estado;
        if (!gravar(p!.id, p!.id, estado)) return;
        escolhido = null;
      }
      // Mostra o erro sem apagar o que a pessoa já marcou.
      if (r.erro) {
        f!.querySelector('[role=alert]')!.textContent = r.erro;
        return;
      }
    }
    ultimo = '';
    desenhar();
  }

  // c: { docs, hoje, save, ready, p (perfil com care), antes (conferência de pressão) }
  function pintar(c: PedidoObjetivos) {
    ctx = c;
    const el = caixa();
    if (!el) return;
    el.onclick = clicar;
    el.onsubmit = enviar;
    desenhar();
  }

  globalThis.Objetivos = { pintar };
})();
