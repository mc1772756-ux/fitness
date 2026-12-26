/* Antes do treino guiado: fala os exercícios do dia, deseja bom treino, toca uma música leve
   por alguns segundos e só então começa. Um toque em "Pular" começa na hora.
   Por enquanto usa a voz do celular; as falas gravadas entram depois. */
(() => {
  const synth = window.speechSynthesis;
  const CHAVE = 'passo-prato-roteiro';
  const MUSICA = 6000; // quanto a música leve toca antes do treino
  const SERIES = ['', 'uma série', 'duas séries', 'três séries', 'quatro séries', 'cinco séries'];

  const $ = (id: string) => document.getElementById(id);
  let vez = 0; // muda quando o anúncio acaba: o que estava esperando é ignorado
  let espera = 0;

  function ativo() {
    try {
      return localStorage.getItem(CHAVE) !== '0';
    } catch {
      return true;
    }
  }

  const evento = (on: boolean) => dispatchEvent(new CustomEvent('passo:voz', { detail: on }));

  function item(x: any) {
    const series = SERIES[x.sets] || `${x.sets} séries`;
    const alvo = x.sec ? `${x.sec} segundos` : `${x.reps}`;
    return `${x.nome}, ${series} de ${alvo}${x.lado ? ' de cada lado' : ''}`;
  }

  const frase = (itens: any) => `Hoje tem: ${itens.map(item).join('. ')}. Bom treino!`;

  function falar(texto: string, depois: any) {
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
  function partes(itens: any) {
    const ids = ['_hoje'];
    for (const x of itens) {
      ids.push(x.id, `_series${x.sets}`, `_n${x.sec || x.reps}`);
      if (x.sec) ids.push('_segundos');
      if (x.lado) ids.push('_lado');
    }
    ids.push('_bomtreino');
    return ids;
  }

  function anunciar(itens: any, depois: any) {
    const minha = vez;
    if (!window.Falas) return falar(frase(itens), depois);
    Falas.tocar('treino', partes(itens)).then((tocou: any) => {
      if (minha !== vez) return;
      if (tocou === false) falar(frase(itens), depois);
      else if (tocou) depois();
    });
  }

  function cancelar() {
    vez += 1;
    clearTimeout(espera);
    synth?.cancel();
    window.Falas?.calar();
    evento(false);
  }

  function tela(el: any, itens: any) {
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

  /* itens: [{id, nome, sets, reps, sec, lado}]. musica toca a música leve e diz se tocou;
     parar cala a música; seguir começa o treino. */
  function comecar({ el, itens, somLigado, musica, parar, seguir }: any) {
    if (!synth || !somLigado || !ativo() || !itens.length) return seguir();
    cancelar();
    const dlg = $('dlg');
    const sair = () => {
      if (dlg!.open) return;
      dlg!.removeEventListener('close', sair);
      cancelar();
      parar();
    };
    const ir = () => {
      dlg!.removeEventListener('close', sair);
      cancelar();
      parar();
      seguir();
    };
    dlg!.addEventListener('close', sair);
    tela(el, itens);
    $('quit')!.onclick = () => dlg!.close();
    $('rpular')!.onclick = ir;
    $('rpular')!.focus();
    $('rcalar')!.onclick = () => {
      try {
        localStorage.setItem(CHAVE, '0');
      } catch {}
      ir();
    };
    anunciar(itens, () => {
      const minha = vez;
      if (!musica()) return ir();
      espera = setTimeout(() => {
        if (minha === vez) ir();
      }, MUSICA);
    });
  }

  window.Roteiro = { comecar, cancelar, ativo, frase };
})();
