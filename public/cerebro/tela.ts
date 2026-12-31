// "Meu dia" no Início: uma linha que abre, com o dia por hora, o porquê e o replano.
(() => {
  const NOMES = ['Café', 'Almoço', 'Lanche', 'Jantar'];
  const FICHAS: [MotivoReplano, string][] = [
    ['atraso', 'Atrasei'],
    ['pulou', 'Pulei uma refeição'],
    ['dormimal', 'Dormi mal'],
    ['cansado', 'Estou cansado'],
    ['semtempo', 'Sem tempo'],
  ];
  const NIVEL = { nada: '', curto: 'Treino curto', leve: 'Treino leve', normal: 'Treino' };

  let proposta: Proposta | null | undefined,
    fichas = false,
    desenhado = '';

  const agoraMin = () => new Date().getHours() * 60 + new Date().getMinutes();

  function linhas(d: DecisaoDia, acorda: string) {
    const R = window.CerebroRegras;
    const l: [string, string][] = d.refeicoes.map(r => [
      r.h,
      NOMES[r.i] + (r.estado == 'feita' ? ' ✓' : r.estado == 'pulada' ? ' (pulado)' : ''),
    ]);
    const t = d.treino;
    if (t.h) l.push([t.h, t.feito ? 'Treino ✓' : `${NIVEL[t.nivel]}, ${t.min} min`]);
    l.push([d.deitar, 'Deitar']);
    return l.sort((a, b) => R.desde(a[0], acorda) - R.desde(b[0], acorda));
  }

  function resumo(d: DecisaoDia) {
    const t = d.treino;
    const treino = t.feito
      ? 'treino feito, '
      : t.h
        ? `${NIVEL[t.nivel].toLowerCase()} às ${t.h}, `
        : '';
    const s = `${treino}deitar às ${d.deitar}`;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function cartao() {
    if (proposta === undefined) {
      return fichas
        ? '<div class="row">' +
            FICHAS.map(
              ([m, n]) => `<button type="button" class="ghost" data-md="m:${m}">${n}</button>`,
            ).join('') +
            '</div>'
        : '<button type="button" class="link" data-md="mudou">Meu dia mudou</button>';
    }
    if (!proposta) return '<p>Já está bom assim.</p>';
    const riscos = window.Replano.risco(proposta);
    return (
      '<div class="md-p">' +
      proposta.linhas.map(l => `<p>${l.o}: ${l.de} → <b>${l.para}</b></p>`).join('') +
      (proposta.aviso ? `<p>${proposta.aviso}</p>` : '') +
      riscos.map(r => `<p class="small">${esc(r)}</p>`).join('') +
      '<div class="row">' +
      (riscos.length || !(proposta.linhas.length || proposta.passar)
        ? ''
        : '<button type="button" class="btn" data-md="aceitar">Aceitar</button>') +
      '<button type="button" class="ghost" data-md="nao">Agora não</button></div></div>'
    );
  }

  function agir(acao: string) {
    if (acao == 'mudou') fichas = true;
    else if (acao.startsWith('m:'))
      proposta = window.Replano.propor(acao.slice(2) as MotivoReplano, agoraMin());
    else {
      const p = proposta;
      proposta = undefined;
      fichas = false;
      if (acao == 'aceitar' && p) window.Replano.aceitar(p);
      else if (p) window.Conselhos?.respondeu('replano', false);
    }
    pintar();
  }

  function caixa() {
    let el = document.getElementById('meuDia') as HTMLDetailsElement | null;
    const onde = document.getElementById('dia4');
    if (!el && onde) {
      el = document.createElement('details');
      el.id = 'meuDia';
      el.hidden = true;
      onde.after(el);
      el.onclick = e => {
        const b = (e.target as Element).closest<HTMLElement>('[data-md]');
        if (b && ready()) agir(b.dataset.md!);
      };
    }
    return el;
  }

  function pintar() {
    if (tab != 'inicio') return;
    const el = caixa();
    if (!el) return;
    const C = window.Cerebro;
    const vale = !!prof?.idade && !C.desligado();
    const e = vale ? C.ler() : null;
    const d = e && C.decidir(e);
    const R = window.CerebroRegras;
    const hh = e?.agora;
    /* dia acabado: a linha some */
    el.hidden = !d || R.desde(hh!, e!.acorda) >= R.desde(d.deitar, e!.acorda);
    if (el.hidden) return;
    const x =
      `<summary>${esc(resumo(d!))}</summary><div class="md">` +
      linhas(d!, e!.acorda)
        .map(([h, t]) => `<p><b>${h}</b> ${t}</p>`)
        .join('') +
      (d!.motivos.length
        ? `<details><summary>Por quê?</summary><ul>` +
          d!.motivos.map(m => `<li>${esc(m)}</li>`).join('') +
          '</ul></details>'
        : '') +
      /* o horário é escolha da pessoa: não muda sozinho, só avisa */
      (d!.treino.h && !d!.treino.feito && !R.cabe(d!.treino.h, d!.treino.min, e!.acorda, d!.deitar)
        ? '<p class="small">O treino termina perto da hora de deitar.</p>'
        : '') +
      cartao() +
      '</div>';
    if (x != desenhado) {
      desenhado = x;
      el.innerHTML = x;
    }
    const hoje = e!.hoje,
      deitar = d!.deitar;
    /* gravar redesenha: fora do desenho */
    setTimeout(() => {
      window.Conselhos?.mostrou('deitar', hoje, { h: deitar });
      window.Conselhos?.fechar(hoje);
    }, 0);
  }

  /* o recado pede uma proposta: abre o cartão aqui */
  function propor(m: MotivoReplano) {
    if (!ready()) return;
    proposta = window.Replano.propor(m, agoraMin());
    pintar();
    const el = caixa();
    if (el) el.open = true;
  }

  window.MeuDia = { pintar, propor };
  window.Design?.aoPintar(pintar);
})();
