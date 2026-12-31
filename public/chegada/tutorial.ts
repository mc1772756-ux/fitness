/* Tutorial: um passo por aba, só na primeira abertura, depois das boas-vindas.
   Os passos vêm das abas que existem na barra, então abas novas entram sozinhas. */
(() => {
  const CHAVE = 'passo-prato-tutorial';
  const TEXTOS: Record<string, string> = {
    inicio:
      'O que vem agora no seu dia e o resumo de comida, água, exercício e sono. ' +
      'A Agenda fica aqui embaixo.',
    exercicio:
      'O treino ou a caminhada do dia. Toque em começar, ou em “Tenho pouco tempo”. ' +
      'A música também fica aqui.',
    dieta: 'Fotografe o prato para ver calorias e proteínas. Aqui ficam também água e cardápio.',
    dormir: 'Responda como dormiu. Depois de uma noite ruim, o treino fica mais leve.',
    perfil:
      'Seus dados e saúde. A engrenagem no alto abre os Ajustes, ' +
      'onde este tutorial também pode ser revisto.',
  };
  const ESTILO = `
#tut{width:min(92vw,420px);height:fit-content;min-height:0;
  max-height:calc(100dvh - 100px);overflow:auto;
  margin:auto auto calc(84px + env(safe-area-inset-bottom));
  padding:20px;border:2px solid var(--act);border-radius:12px;
  background:var(--pbg);color:var(--pink)}
html[data-grande] #tut{zoom:1.2;width:min(calc(92vw / 1.2),420px);
max-height:calc((100dvh - 110px) / 1.2)}
#tut::backdrop{background:rgb(0 0 0 / .45)}
#tut h2{margin:4px 0 8px}
#tut p{margin:0 0 14px}
#tut .row{justify-content:space-between}
nav a.tut-aqui,#eu.tut-aqui{outline:3px solid var(--act);outline-offset:-3px}`;
  let dlg: HTMLDialogElement,
    passos: { link: Element; texto: string }[] = [],
    n = 0,
    antes = '',
    esperando = false;

  const lido = () => {
    return Guardado.ler(CHAVE, '1');
  };
  const marcar = () => {
    Guardado.gravar(CHAVE, '1');
  };
  const q = (s: string) => dlg!.querySelector(s)!;
  // As abas da barra e o ícone do Perfil no alto.
  const abas = () =>
    [...document.querySelectorAll('nav a[href^="#"], #eu')].filter(a => a.getClientRects().length);
  const destacar = (link: Element | null) =>
    abas().forEach(a => a.classList.toggle('tut-aqui', a === link));

  function montar() {
    if (dlg) return;
    const css = document.createElement('style');
    css.textContent = ESTILO;
    dlg = document.createElement('dialog');
    dlg.id = 'tut';
    dlg.setAttribute('aria-labelledby', 'tutT');
    dlg.innerHTML = `<p class="small dim" id="tutN"></p>
<h2 id="tutT"></h2>
<p id="tutX" aria-live="polite"></p>
<p class="small dim" id="tutF" aria-live="polite"></p>
<div class="row">
<button type="button" class="link" id="tutPula">Pular</button>
<button type="button" class="link" id="tutVolta">Voltar</button>
<button type="button" class="btn" id="tutOk">Próximo</button>
</div>`;
    document.head.append(css);
    document.body.append(dlg);
    q('#tutPula').onclick = fechar;
    q('#tutVolta').onclick = () => ir(n - 1);
    q('#tutOk').onclick = () => (n + 1 < passos.length ? ir(n + 1) : fechar());
    // Qualquer forma de fechar (botão ou Esc) conta como visto.
    dlg.addEventListener('cancel', marcar);
    dlg.addEventListener('close', () => {
      marcar();
      destacar(null);
      location.hash = antes;
    });
  }

  // Se a aba mudar por fora (botão voltar), o cartão acompanha.
  addEventListener('hashchange', () => {
    if (!dlg?.open || location.hash === passos[n].link.hash) return;
    const i = passos.findIndex(p => p.link.hash === location.hash);
    ir(i < 0 ? n : i);
  });

  /* marca antes de fechar: o aviso de fechamento chega depois, e um redesenho da tela nesse
     meio tempo abria o tutorial outra vez */
  function fechar() {
    marcar();
    dlg.close();
  }

  function ir(i: number) {
    n = i;
    const p = passos[n];
    location.hash = p.link.hash;
    destacar(p.link);
    q('#tutN').textContent = `${n + 1} de ${passos.length}`;
    q('#tutT').textContent = p.link.getAttribute('aria-label') || p.link.textContent.trim();
    q('#tutX').textContent = p.texto;
    q('#tutVolta').style.visibility = n ? 'visible' : 'hidden';
    q('#tutOk').textContent = n + 1 < passos.length ? 'Próximo' : 'Começar';
    q('#tutF').textContent = window.Intro?.frase(`tut-${p.link.hash.slice(1)}`) || '';
  }

  function abrir() {
    montar();
    if (dlg.open) return;
    antes = location.hash || '#inicio';
    passos = abas()
      .map(link => ({ link, texto: TEXTOS[link.hash.slice(1)] }))
      .filter(p => p.texto);
    if (!passos.length) return;
    dlg.showModal();
    ir(0);
    q('#tutOk').focus();
  }

  // Botão no fim dos Ajustes para rever quando quiser.
  function botaoRever() {
    const perfil = document.querySelector('#ajustes > .wrap');
    if (!perfil || document.getElementById('tutRever')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'tutRever';
    b.className = 'link';
    b.textContent = 'Ver o tutorial de novo';
    b.onclick = abrir;
    perfil.append(b);
  }

  window.Tutorial = {
    abrir,
    // O app chama a cada desenho da tela; espera os dados e as boas-vindas.
    talvez({ loaded }: { loaded: boolean }): ReturnType<typeof setTimeout> | void {
      botaoRever();
      if (!loaded || lido() || dlg?.open) return;
      // No app instalado, espera a tela de abertura sair.
      if (document.getElementById('abertura'))
        return setTimeout(() => this.talvez({ loaded }), 300);
      const outra = document.querySelector('dialog[open]');
      if (!outra) return abrir();
      if (esperando) return;
      esperando = true;
      outra.addEventListener(
        'close',
        () => {
          esperando = false;
          setTimeout(() => this.talvez({ loaded }));
        },
        { once: true },
      );
    },
  };
})();
