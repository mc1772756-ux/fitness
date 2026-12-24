/* Faixas gravadas de caminhada e corrida: um arquivo por música, na lista passos/lista.json.
   Tocam como música comum, baixadas só na hora. Para trocar uma, troque o arquivo ou a linha.
   Sem lista ou sem arquivo, toca a playlist feita pela banda, que fica de reserva. */
(() => {
  const audio = new Audio();
  audio.preload = 'none';
  let listas = {};
  let atual = null;

  fetch('passos/lista.json')
    .then(r => (r.ok ? r.json() : {}))
    .then(dados => {
      listas = dados;
    })
    .catch(() => {});

  const tem = tipo => !!listas[tipo]?.length;

  /* segundos já tocados desde o começo da playlist */
  const tocados = () => atual.antes + (audio.currentTime || 0);
  const restante = () => (atual ? atual.segundos - tocados() : 0);

  const tocando = () => atual && { chave: atual.tipo, nome: atual.lista[atual.i].nome };

  function parar() {
    if (!atual) return;
    atual = null;
    audio.pause();
    Musicas.pintar();
  }

  function tocarFaixa() {
    const { arq, v } = atual.lista[atual.i];
    audio.src = `passos/${arq}${v ? `?v=${v}` : ''}`;
    audio.volume = Math.min(1, window.Extra?.vol('musica') ?? 1);
    /* arquivo que não abre é tratado em onerror */
    audio.play().catch(() => {});
    Musicas.pintar();
  }

  function proxima() {
    atual.i = (atual.i + 1) % atual.lista.length;
    tocarFaixa();
  }

  /* pula a faixa que falhou; se nenhuma abre, passa para a reserva */
  function falhou() {
    if (!atual) return;
    atual.falhas++;
    if (atual.falhas < atual.lista.length && navigator.onLine) {
      proxima();
      return;
    }
    const { reserva } = atual;
    parar();
    reserva();
  }

  audio.onerror = falhou;
  audio.onplaying = () => {
    if (atual) atual.falhas = 0;
  };
  audio.onended = () => {
    if (!atual) return;
    atual.antes += audio.duration || atual.lista[atual.i].segundos || 0;
    proxima();
  };
  audio.ontimeupdate = () => {
    if (atual && restante() <= 0) parar();
  };

  function tocar(tipo, segundos, reserva) {
    Musicas.parar();
    window.parar?.(); /* a do treino, se estiver tocando */
    document.querySelector('#snSom audio')?.pause();
    window.Extra?.sessao();
    atual = { tipo, segundos, reserva, lista: listas[tipo], i: 0, antes: 0, falhas: 0 };
    tocarFaixa();
  }

  window.Gravadas = { tem, tocar, parar, tocando, restante };
})();
