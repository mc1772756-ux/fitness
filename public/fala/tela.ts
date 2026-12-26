/* "Falar o que comi": ouve uma frase, mostra os itens para conferir e só salva quando a pessoa
   mandar. Usa o reconhecimento de voz do navegador (grátis); sem ele, dá para escrever. */
const FalaTela = (() => {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec: Reconhecedor | null = null;

  const aviso = (t: string) => {
    $('falaAviso').textContent = t;
  };

  /* põe o que entendeu na lista da tabela, onde a pessoa tira o que estiver errado */
  function entender() {
    const texto = $('falaTexto').value.trim();
    if (!texto) return aviso('Diga ou escreva o que comeu.');
    const { itens, naoAchei } = Fala.interpretar(texto);
    for (const x of itens) Tabela.lista.push(Tabela.item(x.alimento, 'gramas', x.gramas));
    Tabela.desenharPrato();
    if (itens.length) $('falaTexto').value = '';
    aviso(
      (itens.length
        ? 'Confira os itens abaixo, tire o que estiver errado e salve. '
        : 'Não reconheci nenhum alimento. ') +
        (naoAchei.length ? `Não entendi: ${naoAchei.join(', ')}. Use a busca.` : ''),
    );
  }

  function parar() {
    const r = rec as Reconhecedor | null;
    rec = null;
    r?.abort();
    $('falaMic').textContent = 'Falar';
  }

  /* uma frase só: o microfone fecha sozinho depois dela */
  function ouvir() {
    if (rec) return parar();
    const r: Reconhecedor = new Rec();
    r.lang = 'pt-BR';
    r.continuous = false;
    r.interimResults = false;
    r.onresult = e => {
      $('falaTexto').value = [...e.results].map(x => x[0].transcript).join(' ');
      parar();
      entender();
    };
    r.onerror = e => {
      parar();
      if (e.error == 'no-speech') return aviso('Não ouvi nada. Toque em Falar de novo.');
      if (e.error != 'aborted') Microfone.explicar(e.error, aviso);
    };
    r.onend = () => {
      if (rec === r) parar();
    };
    rec = r;
    $('falaMic').textContent = 'Ouvindo… toque para parar';
    aviso('');
    try {
      r.start();
    } catch {
      parar();
    }
  }

  function montar(box: Element) {
    box.insertAdjacentHTML(
      'afterbegin',
      `<div id="fala"><label>O que você comeu?<textarea id="falaTexto" rows="2" maxlength="300" ` +
        `placeholder="Ex.: dois ovos, arroz, feijão e um bife"></textarea></label>` +
        `<div class="row">${Rec ? '<button class="ghost" id="falaMic">Falar</button>' : ''}` +
        `<button class="btn" id="falaOk">Entender</button></div>` +
        `<p class="small dim" id="falaAviso" role="status">` +
        (Rec
          ? 'A voz usa o reconhecimento do seu celular, que pode enviar o áudio ao fabricante.'
          : 'Este navegador não entende voz. Escreva a frase.') +
        `</p></div>`,
    );
    $('falaOk').onclick = entender;
    if (Rec) $('falaMic').onclick = ouvir;
  }

  /* abre a caixa de registro já ouvindo */
  function abrir() {
    if ($('tabelaBox').hidden) Tabela.abrir();
    $('fala').scrollIntoView({ block: 'start' });
    if (Rec) ouvir();
    else $('falaTexto').focus();
  }

  return { montar, abrir };
})();
window.FalaTela = FalaTela;
