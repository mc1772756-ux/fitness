/* Aviso falado: o primeiro exercício, o próximo no descanso, a última série e o fim.
   Usa a voz gravada do app (falas.js); sem a gravação, a voz do celular.
   Usa o evento 'passo:voz' para a música baixar o volume.
   Fica quieto com o treinador por voz ligado, que já fala o próximo exercício. */
(() => {
  // o que a voz do celular diz no lugar de cada começo gravado
  const COMECOS: Record<string, string> = {
    _primeiro: 'Primeiro exercício:',
    _proximo: 'A seguir:',
    _ultima: 'Última série:',
    _concluido: 'Treino concluído. Bom trabalho!',
  };
  const CHAVE = 'passo-prato-aviso';
  let ligado = true;
  let vez = 0;
  let doCelular = false; // a voz do celular está falando um aviso
  ligado = Guardado.ler(CHAVE) !== '0';

  function evento(on: boolean) {
    const e: EventoVoz = new CustomEvent('passo:voz', { detail: on });
    e.doAviso = true;
    dispatchEvent(e);
  }

  function calarCelular() {
    if (!doCelular) return;
    doCelular = false;
    window.speechSynthesis?.cancel();
    evento(false);
  }

  function calar() {
    vez++;
    window.Falas?.calar(true);
    calarCelular();
  }

  // sem a gravação (arquivo não chegou), o aviso sai pela voz do celular
  function celular(texto: string) {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const minha = vez;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    u.volume = window.Extra?.vol('voz') ?? 1;
    u.onend = u.onerror = () => {
      if (minha !== vez || !doCelular) return;
      doCelular = false;
      evento(false);
    };
    doCelular = true;
    evento(true);
    synth.speak(u);
  }

  const calado = (ctx: AudioContext | null) => !ligado || !ctx || window.Voz?.ligada;

  async function dizer(ids: string[], texto: string, espera = 0) {
    const minha = vez;
    const tocou = await window.Falas?.tocar('treino', ids, { espera, doAviso: true });
    // null: foi calada; true: tocou; a pessoa pode ter saído enquanto o arquivo carregava
    if (tocou === null || tocou || minha !== vez) return;
    if (window.Falas?.ligado()) celular(texto);
  }

  // comeco: '_primeiro' ou '_ultima'. Sem ele, "A seguir: <nome>".
  function falar(ctx: AudioContext | null, id: string | null | undefined, comeco: string | null) {
    calar();
    if (calado(ctx) || !id) return;
    comeco ||= '_proximo';
    dizer([comeco, id], `${COMECOS[comeco]} ${EX[id]?.n ?? ''}.`);
  }

  // Fim do treino, depois do som especial. Devolve true se vai falar.
  function fim(ctx: AudioContext | null) {
    calar();
    if (calado(ctx)) return false;
    dizer(['_concluido'], COMECOS._concluido, 0.8);
    return true;
  }

  function mudar(valor: boolean) {
    ligado = valor;
    Guardado.gravar(CHAVE, valor ? '1' : '0');
    if (!valor) calar();
  }

  /* Chamado pelo treino a cada passo. id vem no descanso e na série leve. */
  function passo({ linha, ctx, id, comeco, pausado }: PedidoAviso) {
    calar();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link';
    b.id = 'av';
    const pintar = () => {
      b.textContent = ligado ? 'Desligar aviso falado' : 'Ligar aviso falado';
      b.setAttribute('aria-pressed', ligado);
    };
    b.onclick = () => {
      mudar(!ligado);
      pintar();
      if (ligado && !pausado()) falar(ctx, id, comeco);
    };
    pintar();
    linha.append(b);
    falar(ctx, id, comeco);
  }

  // Se o treinador por voz começar a falar, o aviso gravado sai da frente.
  addEventListener('passo:voz', (e: EventoVoz) => {
    if (e.detail && !e.doAviso) calar();
  });

  window.Aviso = { passo, calar, fim };
})();
