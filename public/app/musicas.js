/* Músicas do app: ouvir quando quiser, por playlist, fora do treino guiado.
   Toca uma música depois da outra até a pessoa parar. Ligado por window.Musicas. */
(() => {
  /* cerca de um minuto por música */
  const COMPASSOS = 48;
  /* na caminhada o passo não muda de uma música para outra */
  const PASSO = 158;
  const DO_PASSEIO = ['caminhada', 'marcha'];
  const CAMINHAR = ['caminhada', 'marcha', 'marchasentada', 'bicicleta', 'escalador'];
  const CALMAS = ['alongar', 'bomdia'];

  let ac = null;
  let saida = null;
  let comp = null;
  let relogio = 0;
  let atual = null;

  const caixa = document.getElementById('musApp');

  /* Exercícios de cada playlist. Um exercício pode estar em dois treinos (Raiz e Contra a Maré);
     em "Mais músicas" ficam os que não entraram em nenhuma */
  function grupos() {
    const ja = new Set();
    const pegar = ids => {
      const com = [...new Set(ids)].filter(id => Banda.ACERVO[id]);
      com.forEach(id => ja.add(id));
      return com;
    };
    const folego = pegar(CAMINHAR);
    const calmaria = pegar(CALMAS);
    const raiz = pegar([...session('A'), ...session('C')]);
    const mare = pegar(session('B'));
    const outros = Object.keys(Banda.ACERVO).filter(id => !ja.has(id));
    return [
      ['folego', PLAYLISTS.folego, folego],
      ['raiz', PLAYLISTS.raiz, raiz],
      ['mare', PLAYLISTS.mare, mare],
      ['calmaria', PLAYLISTS.calmaria, calmaria],
      ['outros', ['Mais músicas', 'Para os outros exercícios.'], outros],
    ].filter(g => g[2].length);
  }

  /* Músicas de uma playlist, na ordem em que tocam */
  function faixas(chave, ids) {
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
    if (!atual) return;
    clearInterval(relogio);
    atual = null;
    const g = saida;
    const c = comp;
    g.gain.setTargetAtTime(0, ac.currentTime, 0.03);
    setTimeout(() => {
      g.disconnect();
      c.disconnect();
    }, 200);
    pintar();
  }

  async function tocar(lista, inicio, passo) {
    parar();
    window.parar?.(); /* a do treino, se estiver tocando */
    document.querySelector('#snSom audio')?.pause();
    window.Extra?.sessao();
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    saida = ac.createGain();
    saida.gain.value = 0.62 * (window.Extra?.vol('musica') ?? 1);
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;
    saida.connect(comp).connect(ac.destination);
    const pedido = { lista, i: inicio, passo };
    atual = pedido;
    pintar();
    const abriu = await Banda.carregar(ac);
    if (atual !== pedido) return;
    if (!abriu) {
      parar();
      toast('Não consegui carregar os instrumentos. Tente com internet.');
      return;
    }
    let t = ac.currentTime + 0.1;
    let n = 0;
    const encher = () => {
      /* com a tela apagada o relógio atrasa: agenda mais longe */
      const folga = document.hidden ? 3 : 1.2;
      if (t < ac.currentTime) t = ac.currentTime + 0.05;
      while (t < ac.currentTime + folga) {
        const f = pedido.lista[pedido.i];
        t += Banda.compasso(ac, saida, t, {
          id: f.id,
          versao: f.versao,
          dia: today(),
          calmo: f.calmo,
          n,
          bpm: (pedido.passo ?? bpmDe(f.id)) * (window.Extra?.ritmo() ?? 1),
          ultimo: n === COMPASSOS - 1,
        });
        n++;
        if (n < COMPASSOS) continue;
        n = 0;
        pedido.i = (pedido.i + 1) % pedido.lista.length;
        pintar();
      }
    };
    relogio = setInterval(encher, 250);
    encher();
  }

  const tocando = () => atual && atual.lista[atual.i];

  function alternar(lista, inicio) {
    const f = tocando();
    const mesma = f && f.chave === lista[inicio].chave && f.nome === lista[inicio].nome;
    if (mesma) parar();
    else tocar(lista, inicio);
  }

  /* Botão do dia de caminhada */
  function caminhar() {
    if (tocando()?.chave === 'folego') {
      parar();
      return;
    }
    const [, , ids] = grupos().find(g => g[0] === 'folego');
    const passeio = ids.filter(id => DO_PASSEIO.includes(id));
    tocar(faixas('folego', passeio), 0, PASSO);
  }

  const textoCaminhar = () =>
    tocando()?.chave === 'folego' ? 'Parar a música' : 'Ouvir música para caminhar';

  function botao(texto, classe, aoTocar) {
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
    const andar = document.getElementById('caminhar');
    if (andar) andar.textContent = textoCaminhar();
    const agora = document.getElementById('musAgora');
    agora.hidden = !f;
    if (f) {
      agora.replaceChildren(
        `♪ Tocando: ${f.nome} (${EX[f.id]?.n ?? f.id}) `,
        botao('Parar', 'link', parar),
      );
    }
    for (const b of caixa.querySelectorAll('[data-faixa]')) {
      const sim = f && b.dataset.faixa === `${f.chave}|${f.nome}`;
      b.setAttribute('aria-pressed', !!sim);
      b.textContent = `${sim ? '■' : '▶'} ${b.dataset.rotulo}`;
    }
  }

  function montar() {
    caixa.replaceChildren();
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
      caixa.append(d);
    }
    pintar();
  }

  document.getElementById('musAbrir').onclick = e => {
    const abrir = caixa.hidden;
    if (abrir) montar();
    caixa.hidden = !abrir;
    e.target.setAttribute('aria-expanded', abrir);
    e.target.textContent = abrir ? 'Fechar a lista' : 'Ver as músicas';
  };

  /* trocou de estilo: a lista muda e o que tocava para */
  addEventListener('passo:genero', () => {
    parar();
    if (!caixa.hidden) montar();
  });

  window.Musicas = { parar, caminhar, textoCaminhar };
})();
