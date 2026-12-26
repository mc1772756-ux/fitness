/* Músicas do app: ouvir quando quiser, por playlist, fora do treino guiado.
   Toca uma música depois da outra até a pessoa parar. Ligado por window.Musicas. */
(() => {
  /* cerca de um minuto por música */
  const COMPASSOS = 48;
  /* nas playlists com duração, o fim é calmo para desacelerar */
  const DESACELERA = 90;
  const DESPEDIDA = 10;
  const COM_VOZ = 0.3;
  const CAMINHAR = ['caminhada', 'marcha', 'marchasentada', 'bicicleta', 'escalador'];
  const CALMAS = ['alongar', 'bomdia'];

  let ac: AudioContext | null = null;
  let saida: GainNode | null = null;
  let comp: DynamicsCompressorNode | null = null;
  /* baixa a música enquanto a voz fala */
  let abafa: GainNode | null = null;
  let voz = false;
  let relogio = 0;
  let atual: PlaylistTocando | null = null;

  const caixa = document.getElementById('musApp');

  /* Exercícios de cada playlist. Um exercício pode estar em dois treinos (Raiz e Contra a Maré);
     em "Mais músicas" ficam os que não entraram em nenhuma */
  function grupos(): [string, string[], string[]][] {
    const ja = new Set();
    const pegar = (ids: string[]) => {
      const com = [...new Set(ids)].filter(id => Banda.ACERVO[id]);
      com.forEach(id => ja.add(id));
      return com;
    };
    const folego = pegar(CAMINHAR);
    const calmaria = pegar(CALMAS);
    const raiz = pegar([...session('A'), ...session('C')]);
    const mare = pegar(session('B'));
    const outros = Object.keys(Banda.ACERVO).filter(id => !ja.has(id));
    return (
      [
        ['folego', PLAYLISTS.folego, folego],
        ['raiz', PLAYLISTS.raiz, raiz],
        ['mare', PLAYLISTS.mare, mare],
        ['calmaria', PLAYLISTS.calmaria, calmaria],
        ['outros', ['Mais músicas', 'Para os outros exercícios.'], outros],
      ] as [string, string[], string[]][]
    ).filter(g => g[2].length);
  }

  /* Músicas de uma playlist, na ordem em que tocam */
  function faixas(chave: string, ids: string[]): FaixaDaLista[] {
    return ids.flatMap(id =>
      Banda.lista(id).map((m, versao) => ({
        chave,
        id,
        versao,
        nome: m.nome,
        calmo: chave === 'calmaria',
      })),
    );
  }

  function parar() {
    window.Gravadas?.parar();
    if (!atual) return;
    clearInterval(relogio);
    atual = null;
    const g = saida!;
    const c = comp!;
    const a = abafa!;
    g.gain.setTargetAtTime(0, ac!.currentTime, 0.03);
    setTimeout(() => {
      g.disconnect();
      c.disconnect();
      a.disconnect();
    }, 200);
    pintar();
  }

  /* pausa guardando o ponto: devolve como continuar, ou null se nada tocava */
  function suspender() {
    const gravada = window.Gravadas?.suspender();
    if (gravada) return gravada;
    if (!atual) return null;
    const { lista, i, n, passo, leve, segundos, fim } = atual;
    /* ainda carregando: não há fim marcado, vale a duração inteira */
    const resta = fim ? Math.max(1, fim - ac!.currentTime) : segundos;
    parar();
    return () => {
      /* escolheram outra música na pausa: ela continua */
      if (!tocando()) tocar(lista, i, { n, passo, leve, segundos: resta });
    };
  }

  /* plano: {passo: bpm fixo, leve: bateria macia, segundos: duração total,
     n: compasso em que a primeira música continua} */
  async function tocar(lista: FaixaDaLista[], inicio: number, plano: OpcoesPlaylist = {}) {
    parar();
    window.parar?.(); /* a do treino, se estiver tocando */
    document.querySelector('#snSom audio')?.pause();
    window.Extra?.calarTeste();
    window.Extra?.sessao();
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    saida = ac.createGain();
    saida.gain.value = 0.45 * (window.Extra?.vol('musica') ?? 1);
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;
    abafa = ac.createGain();
    abafa.gain.value = voz ? COM_VOZ : 1;
    saida.connect(comp).connect(abafa).connect(ac.destination);
    const pedido: PlaylistTocando = { lista, i: inicio, ...plano };
    atual = pedido;
    pintar();
    const abriu = await Banda.carregar(ac);
    if (atual !== pedido) return;
    if (!abriu) {
      parar();
      toast('Não consegui carregar os instrumentos. Ligue a internet e toque de novo.');
      return;
    }
    let t = ac.currentTime + 0.1;
    let n = pedido.n ?? 0;
    const fim = pedido.segundos ? t + pedido.segundos : Infinity;
    pedido.fim = fim;
    /* a playlist com duração se despede baixando o volume */
    if (pedido.segundos) {
      const alto = saida.gain.value;
      saida.gain.setValueAtTime(alto, fim - DESPEDIDA);
      saida.gain.linearRampToValueAtTime(0, fim);
    }
    pintar();
    const encher = () => {
      /* com a tela apagada o relógio atrasa: agenda mais longe */
      const folga = document.hidden ? 3 : 1.2;
      if (t < ac!.currentTime) t = ac!.currentTime + 0.05;
      if (ac!.currentTime >= fim) {
        parar();
        return;
      }
      while (t < Math.min(ac!.currentTime + folga, fim)) {
        const f = pedido.lista[pedido.i];
        t += Banda.compasso(ac!, saida!, t, {
          id: f.id,
          versao: f.versao,
          dia: today(),
          calmo: f.calmo || fim - t <= DESACELERA,
          leve: pedido.leve,
          n,
          bpm: (pedido.passo ?? bpmDe(f.id)) * (window.Extra?.ritmo() ?? 1),
          ultimo: n === COMPASSOS - 1,
        });
        pedido.n = ++n;
        if (n < COMPASSOS) continue;
        pedido.n = n = 0;
        pedido.i = (pedido.i + 1) % pedido.lista.length;
        pintar();
      }
    };
    relogio = setInterval(encher, 250);
    encher();
  }

  const tocando = (): MusicaAgora | null =>
    window.Gravadas?.tocando() ?? (atual && atual.lista[atual.i]);

  function alternar(lista: FaixaDaLista[], inicio: number) {
    const f = tocando();
    const mesma = f && f.chave === lista[inicio].chave && f.nome === lista[inicio].nome;
    if (mesma) parar();
    else tocar(lista, inicio);
  }

  /* Botão do dia de caminhada: a playlist com a duração do plano */
  const caminhar = () => window.Roteiros?.alternar('caminhada');
  const textoCaminhar = () =>
    tocando()?.chave === 'caminhada' ? 'Parar a música' : 'Ouvir música para caminhar';

  function botao(texto: string, classe: string, aoTocar: () => void) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.textContent = texto;
    b.onclick = aoTocar;
    return b;
  }

  /* Atualiza os botões sem refazer a lista, para ela não fechar */
  function pintar() {
    const f = tocando();
    window.Roteiros?.pintar();
    const agora = document.getElementById('musAgora');
    agora!.hidden = !f;
    if (f) {
      const resta = atual ? atual.segundos && atual.fim! - ac!.currentTime : Gravadas.restante();
      const falta = resta! > 0 ? `· faltam ${Math.ceil((resta! - 1) / 60)} min ` : '';
      agora!.replaceChildren(
        `♪ Tocando: ${f.nome} ${f.id ? `(${EX[f.id]?.n ?? f.id}) ` : ''}${falta}`,
        botao('Parar', 'link', parar),
      );
    }
    for (const b of caixa!.querySelectorAll('[data-faixa]')) {
      const sim = f && b.dataset.faixa === `${f.chave}|${f.nome}`;
      b.setAttribute('aria-pressed', !!sim as any);
      b.textContent = `${sim ? '■' : '▶'} ${b.dataset.rotulo}`;
    }
  }

  function montar() {
    caixa!.replaceChildren();
    for (const [chave, [nome, ideia], ids] of grupos()) {
      const lista = faixas(chave, ids);
      const d = document.createElement('details');
      const s = document.createElement('summary');
      s.textContent = `${nome} · ${lista.length} músicas`;
      const p = document.createElement('p');
      p.className = 'dim small';
      p.textContent = ideia;
      d.append(s, p);
      lista.forEach((f, i) => {
        const b = botao('', 'link', () => alternar(lista, i));
        b.dataset.faixa = `${f.chave}|${f.nome}`;
        b.dataset.rotulo = `${f.nome} · ${EX[f.id]?.n ?? f.id}`;
        d.append(b);
      });
      caixa!.append(d);
    }
    pintar();
  }

  document.getElementById('musAbrir')!.onclick = e => {
    const abrir = caixa!.hidden;
    if (abrir) montar();
    caixa!.hidden = !abrir;
    (e.target as HTMLElement).setAttribute('aria-expanded', abrir as any);
    (e.target as HTMLElement).textContent = abrir ? 'Fechar a lista' : 'Ver as músicas';
  };

  /* trocou de estilo: a lista muda e o que tocava para */
  addEventListener('passo:genero', () => {
    parar();
    if (!caixa!.hidden) montar();
  });

  addEventListener('passo:voz', e => {
    voz = !!e.detail;
    abafa?.gain.setTargetAtTime(voz ? COM_VOZ : 1, ac!.currentTime, 0.08);
  });

  window.Musicas = { parar, suspender, tocar, tocando, faixas, pintar, caminhar, textoCaminhar };
})();
