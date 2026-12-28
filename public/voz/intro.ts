/* Frases irônicas da introdução e comentário ao terminar o perfil. Só texto, sem voz. */
(() => {
  const FRASES: Record<string, string> = {
    'bv-0': 'Prometo não julgar. Muito.',
    'bv-1': 'A pergunta difícil: ir do sofá até a geladeira não conta.',
    // saúde: calmo, sem ironia
    'bv-2': 'Agora falando sério: isso é para o treino não atrapalhar sua saúde.',
    'tut-exercicio': '“Pouco tempo” tem botão, porque eu já conheço essa desculpa.',
    'tut-dieta': 'Foto antes de comer. Prato vazio não conta, por mais honesto que pareça.',
    'tut-agenda': 'Sim, doze. Não, uma segunda-feira só não resolve.',
    'tut-dormir': 'Dormiu mal? Eu pego leve. Viu? Até eu tenho coração.',
    'tut-perfil': 'Pode mudar tudo aqui, menos a parte de ter que treinar.',
  };
  const frase = (id: string) => FRASES[id] || '';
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
  // mesmo cartão do tutorial, no meio da tela
  const ESTILO = `
#bvFim{width:min(92vw,420px);height:fit-content;min-height:0;margin:auto;padding:20px;
  border:2px solid var(--act);border-radius:12px;background:var(--pbg);color:var(--pink)}
#bvFim::backdrop{background:rgb(0 0 0 / .45)}
#bvFim h2{margin:0 0 8px}
#bvFim p{margin:0 0 14px}`;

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
      `<h2 id="bvFimT"></h2><p>${RESULTADO[t]}</p>` +
      `<div class="row"><button type="button" class="btn" id="bvFimOk">Bora</button></div>`;
    dlg.append(css);
    const nome = window.Nomes?.arrumar(p.nome);
    // textContent: o nome é digitado pela pessoa
    dlg.querySelector('h2')!.textContent = nome ? `Plano pronto, ${nome}` : 'Plano pronto';
    dlg.addEventListener('close', () => {
      dlg.remove();
    });
    document.body.append(dlg);
    dlg.querySelector<HTMLElement>('#bvFimOk')!.onclick = () => dlg.close();
    dlg.showModal();
  }

  window.Intro = { frase, tipo, resultado };
})();
