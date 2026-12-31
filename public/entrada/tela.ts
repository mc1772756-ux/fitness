// A entrada com seis perfis: abre para quem chega pela primeira vez (e pelo Perfil, para trocar).
// Enquanto a parte de saúde não é respondida, o app sugere só o mais leve.
(() => {
  const CHAVE = 'passo-prato-bv';
  const ESCOLHA = 0,
    CORPO = 1,
    SAUDE = 2,
    FOCO = 3,
    ROTINA = 4,
    GOSTO = 5,
    PRONTO = 6;
  let dlg: HTMLDialogElement | null = null,
    ctx: PedidoBv,
    c: CtxEntrada,
    passo = 0,
    visto = false,
    saudeFeita = false,
    trocando = false;
  const q = <T extends Element = HTMLElement>(s: string) => dlg!.querySelector<T & HTMLElement>(s)!;
  const sec = (n: number) => q(`section[data-p="${n}"]`);
  const R = () => window.EntradaRegras;

  const marcar = () => {
    visto = true;
    Guardado.gravar(CHAVE, '1');
  };

  /* o que está nos campos de texto e nas caixas vai para o rascunho */
  function ler() {
    const f = q<HTMLFormElement>('form'),
      dados = new FormData(f),
      d = c.d;
    if (trocando) return d;
    const um = (n: string) => String(dados.get(n) || '');
    const varios = (n: string) => dados.getAll(n) as string[];
    Object.assign(d, {
      nome: um('nome'),
      idade: um('idade'),
      peso: um('peso'),
      altura: um('altura'),
      tem: um('tem'),
      temAlergia: um('temAlergia'),
      doe: varios('doe'),
      rem: varios('rem'),
      lim: varios('lim'),
      alergias: varios('alergias'),
      alergiaOutra: um('alergiaOutra'),
      ok: !!dados.get('ok'),
    });
    return d;
  }

  function montar() {
    dlg = document.createElement('dialog');
    dlg.id = 'bv';
    dlg.setAttribute('aria-label', trocando ? 'Perfil de entrada' : 'Boas-vindas');
    dlg.innerHTML =
      `<form novalidate><div class="en-faixa" hidden><div><p class="en-fala" aria-live="polite">` +
      `</p><progress max="100" aria-label="Quanto o app já te conhece"></progress>` +
      `<p class="small en-pc"></p></div><canvas aria-hidden="true"></canvas></div>` +
      `<p class="small dim" id="bvN"></p>` +
      [...Array(PRONTO + 1).keys()].map(n => `<section data-p="${n}" hidden></section>`).join('') +
      `<p class="tip" id="bvErro" role="alert" hidden></p>` +
      `<div class="en-fim"><button class="btn" id="bvOk">Continuar</button><div class="row">` +
      `<button type="button" class="link" id="bvVolta">Voltar</button>` +
      `<button type="button" class="link" id="bvNaosei">Não sei, sugira para mim</button>` +
      `<button type="button" class="link" id="bvDepois">Responder depois</button>` +
      `</div></div></form>`;
    document.body.append(dlg);
    sec(CORPO).innerHTML = window.EntradaPassos.corpo();
    sec(SAUDE).innerHTML = window.EntradaPassos.saude();
    const f = q<HTMLFormElement>('form');
    f.onsubmit = e => {
      e.preventDefault();
      avancar();
    };
    /* Enter no teclado do celular não pula de passo pela metade */
    f.addEventListener('change', () => {
      erro('');
      if (passo != SAUDE) return;
      ler();
      window.EntradaPassos.vigiarSaude(f, c);
      const l = R().cuidados(c.d).textos;
      q('#bvCuidados').hidden = !l.length;
      q('#bvCuidados').textContent = l.join(' ');
    });
    q('#bvVolta').onclick = () => ir(anterior());
    q('#bvDepois').onclick = () => dlg!.close();
    q('#bvNaosei').onclick = () => {
      c.d.perfil = '';
      c.ver = 'iniciante';
      ir(CORPO);
      falar('Começo leve. Com seus dados eu sugiro o objetivo.');
    };
    dlg.addEventListener('close', fechou);
  }

  /* fechar sem concluir (botão ou Esc) guarda o que já foi digitado e é válido */
  function fechou() {
    window.EntradaPalco.soltar();
    if (!trocando && !visto) {
      const d = ler();
      marcar();
      ctx.salvar(R().respostas(d, saudeFeita && !R().erroSaude(d)) as RespostasBv);
    }
    dlg!.remove();
    dlg = null;
  }

  function erro(texto: string) {
    q('#bvErro').textContent = texto;
    q('#bvErro').hidden = !texto;
  }

  function falar(texto: string) {
    q('.en-fala').textContent = texto;
    const n = R().barra(ler());
    q<HTMLProgressElement>('progress').value = n;
    q('.en-pc').textContent = `Já te conheço ${n}%`;
  }

  const FALA: Record<number, () => string> = {
    [CORPO]: () => 'Agora ajusto as calorias e o esforço para você.',
    [SAUDE]: () => 'Isso vem antes de qualquer perfil.',
    [FOCO]: () => 'Só duas perguntas.',
    [ROTINA]: () => 'Conte do seu jeito. Eu separo os horários.',
    [GOSTO]: () => 'Sugiro o que você gosta e escondo o resto.',
    [PRONTO]: () =>
      R().cuidados(c.d).calmo ? 'Plano pronto, já com os seus cuidados.' : 'Plano pronto.',
  };

  const semPergunta = () => !R().perguntas(c.d).length;
  function anterior() {
    if (trocando) return passo == PRONTO ? FOCO : ESCOLHA;
    return passo == ROTINA && semPergunta() ? SAUDE : Math.max(0, passo - 1);
  }

  /* os exercícios das cartas: nenhum sem liberação, nem onde há dor */
  function exercicios() {
    if (R().cuidados(c.d).trava) return [];
    return (window.EntradaPerfis.achar(c.ver)?.exs || []).filter(
      x => !c.d.lim.some(l => INFO[x]?.evitar.includes(l)),
    );
  }

  function botao() {
    const lido = !!c.d.horas;
    const texto =
      passo == ESCOLHA
        ? 'Quero este'
        : passo == ROTINA
          ? lido
            ? 'Está certo'
            : c.d.frase.trim()
              ? 'Ler minha rotina'
              : 'Pular'
          : passo == PRONTO
            ? trocando
              ? 'Usar este perfil'
              : 'Ver meu plano'
            : passo == GOSTO
              ? 'Pular'
              : 'Continuar';
    q('#bvOk').textContent = texto;
  }

  function ir(n: number) {
    ler();
    passo = n;
    dlg!.querySelectorAll('section').forEach(s => (s.hidden = +s.dataset.p! != n));
    window.EntradaPalco.parar();
    const faixa = q('.en-faixa');
    faixa.hidden = n == ESCOLHA;
    /* a barra é do primeiro cadastro; ao trocar de perfil não há o que medir */
    q('progress').hidden = q('.en-pc').hidden = trocando;
    dlg!.classList.toggle('en-cor', n == ESCOLHA);
    q('#bvN').textContent = !trocando && n > 0 && n < PRONTO ? `Passo ${n} de 5` : '';
    q('#bvVolta').hidden = n == ESCOLHA;
    q('#bvNaosei').hidden = trocando || n != ESCOLHA;
    q('#bvDepois').textContent = trocando ? 'Fechar' : 'Responder depois';
    erro('');
    const s = sec(n);
    if (n == ESCOLHA) window.EntradaEscolha.montar(s, c);
    if (n == SAUDE) window.EntradaPassos.vigiarSaude(q<HTMLFormElement>('form'), c);
    if (n == FOCO) window.EntradaPassos.foco(s, c);
    if (n == ROTINA) window.EntradaPassos.rotina(s, c, botao);
    if (n == GOSTO)
      window.EntradaGosto.abrir(s, c.d, exercicios(), falar, () => {
        q('#bvOk').textContent = 'Ver meu plano';
      });
    if (n == PRONTO) {
      if (trocando) window.EntradaPassos.mudancas(s, R().trocar(pf(), c.d));
      else window.EntradaPassos.pronto(s, c);
    }
    botao();
    if (n != ESCOLHA) {
      falar(trocando && n == PRONTO ? 'Confira antes de trocar.' : FALA[n]!());
      const p = window.EntradaPerfis.achar(c.ver)!;
      window.EntradaEscolha.boneco(faixa.querySelector('canvas')!, p, {
        sexo: c.d.sexo == 'm' ? 'm' : 'f',
        giro: () => 50,
        vivo: true,
        caixa: p.id == 'forca' ? [50, -4, 100, 150] : [62, -5, 74, 76],
      });
    }
    dlg!.scrollTop = 0;
  }

  function avancar() {
    const d = ler();
    if (passo == ESCOLHA) {
      d.perfil = c.ver;
      return ir(trocando ? FOCO : CORPO);
    }
    if (passo == CORPO) {
      const e = R().erroCorpo(d);
      return e ? erro(e) : ir(SAUDE);
    }
    if (passo == SAUDE) {
      const e = R().erroSaude(d);
      if (e) return erro(e);
      saudeFeita = true;
      return ir(semPergunta() ? ROTINA : FOCO);
    }
    if (passo == FOCO) return ir(trocando ? PRONTO : ROTINA);
    if (passo == ROTINA) {
      if (d.horas || !d.frase.trim()) return ir(GOSTO);
      const l = window.EntradaRotina.ler(d.frase);
      if (!l.length) return erro('Não achei nenhum horário. Tente: "acordo às 6h e janto às 20h".');
      d.horas = l;
      window.EntradaPassos.rotina(sec(ROTINA), c, botao);
      botao();
      return falar('Agora já sei a hora do treino e das refeições.');
    }
    if (passo == GOSTO) return ir(PRONTO);
    concluir();
  }

  function concluir() {
    if (trocando) {
      ctx.salvar(R().trocar(pf(), c.d) as RespostasBv);
      dlg!.close();
      return toast('Perfil trocado.');
    }
    const respostas = R().respostas(c.d, true) as RespostasBv;
    marcar();
    ctx.salvar(respostas);
    dlg!.close();
    window.Intro?.resultado(respostas);
  }

  function abrirEm(troca: boolean, pedido?: string) {
    trocando = troca;
    saudeFeita = false;
    const d = R().novo();
    d.perfil = '';
    c = { d, ver: 'iniciante', falar };
    if (troca) {
      const p = pf();
      Object.assign(d, {
        sexo: p.sexo,
        idade: String(p.idade),
        peso: String(p.peso),
        altura: String(p.altura),
        doe: p.doe,
        rem: p.rem,
        lim: p.lim,
      });
      c.ver = window.EntradaPerfis.achar(pedido || p.perfilEntrada)?.id || 'iniciante';
    }
    montar();
    dlg!.showModal();
    ir(ESCOLHA);
  }

  window.BoasVindas = {
    // O app chama a cada desenho da tela; só abre para quem nunca preencheu nem registrou nada.
    talvez(pedido: PedidoBv) {
      ctx = pedido;
      if (dlg || visto || !ctx.loaded || ctx.prof || Object.keys(ctx.docs).length) return;
      if (Guardado.ler(CHAVE)) return;
      const abrir = () => abrirEm(false);
      /* quem está no navegador vê antes a tela de baixar */
      if (!window.TelaBaixar?.antes(abrir)) abrir();
    },
    trocar(perfil?: string) {
      if (!dlg) abrirEm(true, perfil);
    },
  };
})();
