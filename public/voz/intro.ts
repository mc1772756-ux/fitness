/* Introdução falada e comentário ao terminar o perfil, no tom irônico do app.
   Gravações em vozes/voz-intro (texto para gravar: tools/frases_intro.py).
   Sem gravação, fica só o texto na tela. */
(() => {
  const GRUPO = 'intro';
  const RESULTADO: Record<string, string> = {
    emagrecer:
      'Você quer emagrecer, e a geladeira já está sabendo. ' +
      'Siga o treino e a dieta, que o resultado aparece.',
    musculo: 'Ganhar músculo, é? Ótimo. Eles não vêm pelo correio: treine, coma direito e durma.',
    saude:
      'Mais saúde, objetivo de gente sensata. ' +
      'Agora é a parte chata: treinar e comer bem. Você consegue.',
    naosei:
      'Você não sabe o que quer, então eu sugiro começar pelo básico. De nada. ' +
      'Agora é treinar e seguir a dieta.',
    // com doença, remédio, dor ou menor de idade: calmo, sem ironia
    cuidado:
      'Já considerei o que você contou. Vá no seu ritmo, siga a dieta e, se doer, pare. ' +
      'Um passo de cada vez.',
  };
  let cancelar: (() => void) | null = null;
  // mesmo cartão do tutorial, no meio da tela
  const ESTILO = `
#bvFim{width:min(92vw,420px);height:fit-content;min-height:0;margin:auto;padding:20px;
  border:2px solid var(--act);border-radius:12px;background:var(--pbg);color:var(--pink)}
#bvFim::backdrop{background:rgb(0 0 0 / .45)}
#bvFim h2{margin:0 0 8px}
#bvFim p{margin:0 0 14px}
#bvFim .row{justify-content:space-between}`;

  function calar() {
    cancelar?.();
    cancelar = null;
    window.Falas?.calar();
  }

  /* O navegador só toca som depois de um toque: antes disso, a fala espera o primeiro. */
  function falar(id: string) {
    calar();
    const tocar = () => {
      cancelar = null;
      window.Falas?.tocar(GRUPO, [id]).catch(e => Erros.anotar('intro.falar', e));
    };
    if (navigator.userActivation?.hasBeenActive !== false) return tocar();
    addEventListener('click', tocar, { once: true });
    cancelar = () => removeEventListener('click', tocar);
  }

  const tem = (v: unknown) => Array.isArray(v) && v.length > 0;
  function tipo(p: RespostasBv) {
    if (tem(p.doe) || tem(p.rem) || tem(p.lim) || +(p.idade as string) < 18) return 'cuidado';
    const obj = String(p.obj);
    return obj in RESULTADO ? obj : 'naosei';
  }

  function resultado(p: RespostasBv) {
    const t = tipo(p);
    const dlg = document.createElement('dialog');
    dlg.id = 'bvFim';
    const css = document.createElement('style');
    css.textContent = ESTILO;
    dlg.setAttribute('aria-labelledby', 'bvFimT');
    dlg.innerHTML =
      `<h2 id="bvFimT">Plano pronto</h2><p>${RESULTADO[t]}</p>` +
      `<div class="row"><button type="button" class="btn" id="bvFimOk">Bora</button>` +
      `<button type="button" class="link" id="bvFimOuve">Ouvir de novo</button></div>`;
    dlg.append(css);
    dlg.addEventListener('close', () => {
      calar();
      dlg.remove();
    });
    document.body.append(dlg);
    dlg.querySelector<HTMLElement>('#bvFimOk')!.onclick = () => dlg.close();
    dlg.querySelector<HTMLElement>('#bvFimOuve')!.onclick = () => falar(`res-${t}`);
    dlg.showModal();
    falar(`res-${t}`);
  }

  window.Intro = { falar, calar, tipo, resultado };
})();
