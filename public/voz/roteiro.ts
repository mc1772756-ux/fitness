/* Antes do treino guiado: fala os exercícios do dia, deseja bom treino, espera 2 segundos,
   diz o primeiro e começa. Um toque em "Pular" começa na hora. */
(() => {
  const synth = window.speechSynthesis;
  const CHAVE = 'passo-prato-roteiro';
  const PAUSA = 2000; // silêncio entre a lista e o primeiro exercício
  const SERIES = ['', 'uma série', 'duas séries', 'três séries', 'quatro séries', 'cinco séries'];

  const $ = (id: string) => document.getElementById(id);
  let vez = 0; // muda quando o anúncio acaba: o que estava esperando é ignorado
  let espera = 0;

  function ativo() {
    return Guardado.ler(CHAVE) !== '0';
  }

  const evento = (on: boolean) => dispatchEvent(new CustomEvent('passo:voz', { detail: on }));

  function item(x: ItemAnunciado) {
    const series = SERIES[x.sets] || `${x.sets} séries`;
    const alvo = x.sec ? `${x.sec} segundos` : `${x.reps}`;
    return `${x.nome}, ${series} de ${alvo}${x.lado ? ' de cada lado' : ''}`;
  }

  const frase = (itens: ItemAnunciado[]) => `Hoje tem: ${itens.map(item).join('. ')}. Bom treino!`;

  function falar(texto: string, depois: () => void) {
    const minha = vez;
    let feito = false;
    const fim = () => {
      if (feito || minha !== vez) return;
      feito = true;
      clearTimeout(espera);
      evento(false);
      depois();
    };
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    u.volume = window.Extra?.vol('voz') ?? 1;
    u.onend = u.onerror = fim;
    // Alguns navegadores não avisam o fim da fala.
    espera = setTimeout(fim, 3000 + texto.length * 100);
    evento(true);
    synth.cancel();
    synth.speak(u);
  }

  // Partes gravadas do anúncio: "Hoje tem", exercício, séries, repetições ou segundos.
  function partes(itens: ItemAnunciado[]) {
    const ids = ['_hoje'];
    for (const x of itens) {
      ids.push(x.id, `_series${x.sets}`, `_n${x.sec || x.reps}`);
      if (x.sec) ids.push('_segundos');
      if (x.lado) ids.push('_lado');
    }
    ids.push('_bomtreino');
    return ids;
  }

  /* chama a pessoa pelo nome gravado, antes da lista; sem gravação, segue direto */
  function chamar(nome: string | undefined, depois: () => void) {
    const minha = vez;
    const ids = window.Nomes?.falas(nome) ?? [];
    if (!window.Falas || !ids.length) return depois();
    Falas.tocar('nomes', ids).then(() => {
      if (minha === vez) depois();
    });
  }

  function anunciar(itens: ItemAnunciado[], depois: () => void) {
    const minha = vez;
    if (!window.Falas) return falar(frase(itens), depois);
    Falas.tocar('treino', partes(itens)).then(tocou => {
      if (minha !== vez) return;
      if (tocou === false) falar(frase(itens), depois);
      /* null: outra fala cortou o anúncio; o treino segue mesmo assim */
      else depois();
    });
  }

  /* o primeiro a fazer: o da tela que abre em seguida (o aquecimento) */
  function dizerPrimeiro(id: string, depois: () => void) {
    const minha = vez;
    /* com o treinador por voz, o próprio passo já fala */
    if (window.Voz?.ligada) return depois();
    const reserva = () => falar(`Primeiro exercício: ${EX[id].n}.`, depois);
    if (!window.Falas) return reserva();
    Falas.tocar('treino', ['_primeiro', id]).then(tocou => {
      if (minha !== vez) return;
      if (tocou === false) reserva();
      else depois();
    });
  }

  function cancelar() {
    vez += 1;
    clearTimeout(espera);
    synth?.cancel();
    window.Falas?.calar();
    evento(false);
  }

  function tela(el: Element, itens: ItemAnunciado[]) {
    el.innerHTML =
      '<div class="row" style="justify-content:flex-end">' +
      '<button class="link" id="quit">Sair</button></div>' +
      '<div class="in" style="align-content:center"><h2>Hoje tem</h2><ul id="rlista"></ul>' +
      '<p style="font-weight:700">Bom treino!</p>' +
      '<div class="row"><button class="btn" id="rpular">Pular e começar</button>' +
      '<button type="button" class="link" id="rcalar">Não anunciar mais</button></div></div>';
    for (const x of itens) {
      const li = document.createElement('li');
      li.textContent = item(x);
      $('rlista')!.append(li);
    }
  }

  /* itens: [{id, nome, sets, reps, sec, lado}]. primeiro é o id do passo que abre o treino. */
  function comecar({ el, itens, somLigado, nome, primeiro, seguir }: PedidoAnuncio) {
    if (!synth || !somLigado || !ativo() || !itens.length) return seguir();
    cancelar();
    const dlg = $('dlg');
    const sair = () => {
      if (dlg!.open) return;
      dlg!.removeEventListener('close', sair);
      cancelar();
    };
    const ir = () => {
      dlg!.removeEventListener('close', sair);
      cancelar();
      seguir();
    };
    dlg!.addEventListener('close', sair);
    tela(el, itens);
    $('quit')!.onclick = () => dlg!.close();
    $('rpular')!.onclick = ir;
    $('rpular')!.focus();
    $('rcalar')!.onclick = () => {
      Guardado.gravar(CHAVE, '0');
      ir();
    };
    const depoisDaLista = () => {
      const minha = vez;
      espera = setTimeout(() => {
        if (minha === vez) dizerPrimeiro(primeiro, ir);
      }, PAUSA);
    };
    chamar(nome, () => anunciar(itens, depoisDaLista));
  }

  window.Roteiro = { comecar, cancelar, ativo, frase };
})();
