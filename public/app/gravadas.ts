/* Faixas gravadas de caminhada e corrida: um arquivo por música, na lista passos/lista.json.
   Tocam como música comum, baixadas só na hora. Para trocar uma, troque o arquivo ou a linha.
   Sem lista ou sem arquivo, toca a playlist feita pela banda, que fica de reserva. */
(() => {
  /* segundos em que o volume vai baixando no fim e em que uma faixa entra sobre a outra */
  const DESPEDIDA = 10;
  const EMENDA = 1.5;
  /* sem controle de volume, só começa outra faixa se ainda faltar pelo menos isto */
  const SOBRA_MINIMA = 35;
  /* mesmo no volume máximo, a faixa fica abaixo da voz */
  const NIVEL = 0.75;
  /* guarda onde cada playlist parou */
  const CHAVE = 'passo-prato-faixa-';
  /* música baixa enquanto a voz fala */
  const COM_VOZ = 0.25;

  const novo = () => {
    const a = new Audio();
    a.preload = 'none';
    return a;
  };
  let audio = novo();
  let outro = novo();
  let listas: Record<string, FaixaPasso[]> = {};
  let atual: GravadaTocando | null = null;
  let voz = false;
  let pausadaPelaVoz = false;

  /* o iPhone não deixa a página mudar o volume da música */
  const temVolume = (() => {
    const a = new Audio();
    a.volume = 0.5;
    return a.volume === 0.5;
  })();

  fetch('passos/lista.json')
    .then(r => (r.ok ? r.json() : {}))
    .then(dados => {
      listas = dados;
    })
    .catch((e: unknown) => Erros.anotar('gravadas', e));

  const tem = (tipo: string) => !!listas[tipo]?.length;

  /* segundos já tocados desde o começo da playlist */
  const tocados = () => atual!.antes + (audio.currentTime || 0);
  const restante = () => (atual ? atual.segundos - tocados() : 0);

  const tocando = (): MusicaAgora | null =>
    atual && { chave: atual.tipo, nome: atual.lista[atual.i].nome };

  const volume = () => NIVEL * Math.min(1, window.Extra?.vol('musica') ?? 1) * (voz ? COM_VOZ : 1);

  /* volume de agora: baixa nos últimos segundos e cruza a faixa que sai com a que entra */
  function ajustar() {
    if (!atual || !temVolume) return;
    const despedida = Math.max(0, Math.min(1, restante() / DESPEDIDA));
    const entrando = atual.cruzando ? Math.min(1, audio.currentTime / EMENDA) : 1;
    audio.volume = volume() * despedida * entrando;
    if (!outro.paused) outro.volume = volume() * despedida * (1 - entrando);
    if (entrando === 1 && !outro.paused) outro.pause();
  }

  function parar() {
    if (!atual) return;
    atual = null;
    pausadaPelaVoz = false;
    audio.pause();
    outro.pause();
    Musicas.pintar();
  }

  /* pausa no ponto em que está; devolve como continuar */
  function suspender() {
    if (!atual) return null;
    const pausada = atual;
    pausadaPelaVoz = false;
    audio.pause();
    outro.pause();
    return () => {
      if (atual !== pausada) return;
      /* no iPhone, com a voz falando, quem religa é o fim da fala */
      if (voz && !temVolume) pausadaPelaVoz = true;
      else audio.play().catch((e: unknown) => Erros.anotar('gravadas.suspender', e));
    };
  }

  function tocarFaixa() {
    const { arq, v } = atual!.lista[atual!.i];
    /* a próxima caminhada começa na faixa seguinte, não sempre na primeira */
    Guardado.gravar(CHAVE + atual!.tipo, String(atual!.i + 1));
    audio.src = `passos/${arq}${v ? `?v=${v}` : ''}`;
    audio.volume = atual!.cruzando ? 0 : volume();
    /* arquivo que não abre é tratado em onerror */
    audio.play().catch((e: unknown) => Erros.anotar('gravadas.tocarFaixa', e));
    Musicas.pintar();
  }

  /* cruzar: a faixa atual segue tocando no outro player enquanto a próxima entra */
  function proxima(cruzar: boolean) {
    atual!.antes += cruzar ? audio.currentTime : audio.duration || 0;
    atual!.cruzando = cruzar;
    if (cruzar) [audio, outro] = [outro, audio];
    ligar();
    atual!.i = (atual!.i + 1) % atual!.lista.length;
    tocarFaixa();
  }

  /* pula a faixa que falhou; se nenhuma abre, passa para a reserva */
  function falhou() {
    if (!atual) return;
    atual.falhas++;
    if (atual.falhas < atual.lista.length && navigator.onLine) {
      atual.cruzando = false;
      atual.i = (atual.i + 1) % atual.lista.length;
      tocarFaixa();
      return;
    }
    const { reserva } = atual;
    parar();
    reserva();
  }

  function andou() {
    if (!atual) return;
    ajustar();
    /* com volume fixo, a faixa vai até o fim dela em vez de cortar no meio */
    if (!temVolume) return;
    if (restante() <= 0) {
      parar();
      return;
    }
    const acabando = audio.duration - audio.currentTime <= EMENDA;
    if (acabando && restante() > DESPEDIDA) proxima(true);
  }

  function acabou() {
    if (!atual) return;
    const resta = restante() - (temVolume ? 0 : audio.duration - audio.currentTime || 0);
    if (resta <= (temVolume ? 0 : SOBRA_MINIMA)) {
      parar();
      return;
    }
    proxima(false);
  }

  /* os eventos valem só para o player que está à frente */
  function ligar() {
    outro.onerror = outro.onplaying = outro.onended = outro.ontimeupdate = null;
    audio.onerror = falhou;
    audio.onplaying = () => {
      if (atual) atual.falhas = 0;
    };
    audio.onended = acabou;
    audio.ontimeupdate = andou;
  }
  ligar();

  /* onde o volume é fixo, a música pausa enquanto a voz fala */
  addEventListener('passo:voz', e => {
    voz = !!e.detail;
    if (!atual) return;
    if (temVolume) {
      ajustar();
      return;
    }
    if (voz && !audio.paused) {
      pausadaPelaVoz = true;
      audio.pause();
    } else if (!voz && pausadaPelaVoz) {
      pausadaPelaVoz = false;
      audio.play().catch((e: unknown) => Erros.anotar('gravadas', e));
    }
  });

  function tocar(tipo: string, segundos: number, reserva: () => void) {
    Musicas.parar();
    window.parar?.(); /* a do treino, se estiver tocando */
    document.querySelector('#snSom audio')?.pause();
    window.Extra?.sessao();
    const lista = listas[tipo];
    const i = (Number(Guardado.ler(CHAVE + tipo)) || 0) % lista.length;
    atual = { tipo, segundos, reserva, lista, i, antes: 0, falhas: 0 };
    tocarFaixa();
  }

  window.Gravadas = { tem, tocar, parar, suspender, tocando, restante };
})();
