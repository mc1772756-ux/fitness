// Toca o livro durante a caminhada: cala quando a voz avisa, passa de capítulo sozinho e
// anota o ponto a cada 5 segundos, para continuar mesmo se o app fechar.
const Tocador = (() => {
  interface Sessao {
    id: string;
    c: number;
    audio: HTMLAudioElement;
    url: string;
    anotado: number;
    pausado: boolean;
    calado: boolean;
    pronto: boolean;
    volta?: ReturnType<typeof setTimeout>;
  }
  let atual: Sessao | null = null;

  const mostrar = (texto: string, botao?: [string, () => void]) => {
    const tela = $('camLivro');
    if (!tela) return;
    tela.textContent = texto;
    if (!botao) return;
    const b = document.createElement('button');
    b.className = 'ghost';
    b.textContent = botao[0];
    b.onclick = botao[1];
    tela.append(b);
  };
  const titulo = (s: Sessao) => {
    const l = Estante.livro(s.id)!;
    return `${l[1]} · capítulo ${s.c + 1} de ${l[5].length}`;
  };

  function anotar() {
    // antes de o áudio chegar ao ponto salvo, o tempo dele ainda é zero
    if (atual?.pronto) Estante.marcar(atual.id, atual.c, atual.audio.currentTime);
  }

  function tocar() {
    const s = atual;
    if (!s || s.pausado || s.calado || !s.url) return;
    s.audio.play().then(
      () => atual === s && mostrar(titulo(s)),
      () => atual === s && mostrar(titulo(s), ['Tocar o livro', tocar]),
    );
  }

  /* Capítulo que falta: avisa e deixa baixar ali mesmo */
  function falta(s: Sessao) {
    const aviso = 'O próximo capítulo ainda não foi baixado.';
    /* sem isto, o fim da fala retomaria o capítulo que acabou e apagaria o aviso */
    if (s.url) URL.revokeObjectURL(s.url);
    s.url = '';
    s.pronto = false;
    mostrar(aviso, [
      'Baixar agora',
      async () => {
        mostrar('Baixando o capítulo…');
        const ok = await Estante.baixar(s.id, s.c);
        if (atual !== s) return;
        if (ok) await abrir(s, 0);
        else falta(s);
      },
    ]);
    /* a voz da caminhada respeita "Avisos por voz" e pausa o livro enquanto fala */
    dizer(aviso);
  }

  async function abrir(s: Sessao, segundo: number) {
    const salvo = await Estante.guardado(s.id, s.c);
    const blob = salvo && (await salvo.blob());
    if (atual !== s) return;
    if (!blob) return falta(s);
    if (s.url) URL.revokeObjectURL(s.url);
    s.url = URL.createObjectURL(blob);
    s.pronto = false;
    s.audio.onloadedmetadata = () => {
      s.audio.currentTime = Math.max(0, segundo - 3); // volta um pouco para pegar o fio
      s.pronto = true;
      tocar();
    };
    s.audio.src = s.url;
  }

  function terminou() {
    const s = atual;
    if (!s) return;
    const l = Estante.livro(s.id)!;
    s.pronto = false;
    if (s.c + 1 >= l[5].length) {
      Estante.marcar(s.id, 0, 0);
      return mostrar(`Fim de ${l[1]}.`);
    }
    s.c++;
    Estante.marcar(s.id, s.c, 0);
    abrir(s, 0);
  }

  function parar() {
    if (!atual) return;
    anotar();
    const { audio, url, volta } = atual;
    atual = null;
    clearTimeout(volta);
    audio.onended = audio.ontimeupdate = audio.onloadedmetadata = null;
    audio.pause();
    if (url) URL.revokeObjectURL(url);
  }

  addEventListener('passo:voz', e => {
    const s = atual;
    if (!s) return;
    clearTimeout(s.volta);
    s.calado = !!(e as CustomEvent).detail;
    if (!s.calado) return tocar();
    s.audio.pause();
    // alguns celulares não avisam que a voz acabou: volta sozinho
    s.volta = setTimeout(() => {
      s.calado = false;
      tocar();
    }, 15000);
  });
  addEventListener('pagehide', anotar);
  document.addEventListener('visibilitychange', () => document.hidden && anotar());

  return {
    comecar(id: string) {
      parar();
      const { c, s } = Estante.marca(id);
      const audio = new Audio();
      atual = { id, c, audio, url: '', anotado: 0, pausado: false, calado: false, pronto: false };
      const sessao = atual;
      audio.volume = window.Extra?.vol('voz') ?? 1;
      audio.onended = terminou;
      audio.ontimeupdate = () => {
        if (Date.now() - sessao.anotado < 5000) return;
        sessao.anotado = Date.now();
        anotar();
      };
      Estante.marcar(id, c, s);
      mostrar('Abrindo o livro…');
      abrir(sessao, s);
    },
    pausar() {
      if (!atual) return;
      atual.pausado = true;
      atual.audio.pause();
      anotar();
    },
    continuar() {
      if (!atual) return;
      atual.pausado = false;
      tocar();
    },
    parar,
  };
})();
