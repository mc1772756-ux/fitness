/* Extras da música do treino: preferências, volumes, ritmo, curtir/pular,
   contagem, tema de abertura, faixa para dormir e tela acesa.
   Ligado ao app por window.Extra. */
(() => {
  const CHAVE = 'passo-prato-musica-cfg';
  const PADRAO = {
    ritmo: 1,
    genero: 'variado',
    musica: 1,
    avisos: 1,
    voz: 1,
    curtidas: [] as string[],
    puladas: [] as string[],
  };
  const cfg: typeof PADRAO & Record<string, unknown> = {
    ...PADRAO,
    ...Guardado.lerJson(CHAVE, {}),
  };

  function guardar() {
    Guardado.gravarJson(CHAVE, cfg);
  }

  const ritmo = () => Number(cfg.ritmo) || 1;
  const vol = (qual: string) => Number(cfg[qual] ?? 1);

  const GENEROS = [
    ['variado', 'Variado (todos)'],
    ['rock', 'Rock'],
    ['anos80', 'Rock anos 80'],
    ['eletronica', 'Eletrônica'],
    ['pop', 'Pop'],
  ];
  const genero = () => cfg.genero || 'variado';

  /* O mesmo seletor de estilo aparece em "Músicas do app" e em Perfil › Sons */
  function seletorGenero(caixa: HTMLElement, aoMudar?: () => void) {
    const l = document.createElement('label');
    const s = document.createElement('select');
    s.className = 'generoMusica';
    for (const [valor, texto] of GENEROS) s.add(new Option(texto, valor));
    s.value = genero();
    s.onchange = () => {
      cfg.genero = s.value;
      guardar();
      for (const outro of document.querySelectorAll('.generoMusica')) outro.value = s.value;
      dispatchEvent(new CustomEvent('passo:genero'));
      aoMudar?.();
    };
    l.append('Estilo da música', s);
    caixa.append(l);
  }

  /* Conta os dias em que tocou: pela data, segunda e quarta repetiam a mesma música.
     Cada data guarda o seu número: ver outro dia e voltar não troca a música */
  const DATAS = 30;
  function rodada(dia: number) {
    const dias = (cfg.dias ??= {}) as Record<number, number>;
    if (!dias[dia]) {
      cfg.rodada = (Number(cfg.rodada) || 0) + 1;
      dias[dia] = Number(cfg.rodada);
      /* chaves numéricas saem em ordem: apaga as datas mais antigas */
      for (const velha of Object.keys(dias).slice(0, -DATAS)) delete dias[Number(velha)];
      guardar();
    }
    return dias[dia] ?? Number(cfg.rodada);
  }

  /* Entre as músicas do exercício: tira as puladas e prefere as curtidas */
  function escolher(lista: Musica[], dia: number, id = '') {
    /* cada exercício começa num ponto diferente, para o treino misturar os estilos */
    let n = rodada(dia);
    for (const letra of id) n += letra.charCodeAt(0);
    const sobram = lista.filter(m => !cfg.puladas.includes(m.nome!));
    const base = sobram.length ? sobram : lista;
    const curtidas = base.filter(m => cfg.curtidas.includes(m.nome!));
    // em dois de cada três treinos toca uma curtida
    const usar = curtidas.length && n % 3 !== 2 ? curtidas : base;
    return usar[n % usar.length];
  }

  /* "1, 2, 3" nas baquetas. Devolve o momento em que a música começa */
  function contagem(c: BaseAudioContext, saida: AudioNode, t: number) {
    if (!window.Banda?.pronta?.()) return t;
    for (let i = 0; i < 3; i++) {
      Banda.nota(c, saida, t + i * 0.6, 'd42', { v: 0.9 });
    }
    return t + 1.8;
  }

  /* Assinatura curta de guitarra, ao abrir o app e ao terminar o treino */
  function tema(c: AudioContext, fim: boolean) {
    if (!window.Banda?.pronta?.()) return;
    const g = c.createGain();
    g.gain.value = 0.4 * vol('musica');
    g.connect(c.destination);
    const t = c.currentTime + 0.05;
    const notas: [number, string][] = fim
      ? [
          [0, 'g43'],
          [0.2, 'g46'],
          [0.4, 'g49'],
          [0.4, 'd49'],
        ]
      : [
          [0, 'g40'],
          [0.25, 'g43'],
          [0.5, 's64'],
        ];
    for (const [quando, nome] of notas) {
      Banda.nota(c, g, t + quando, nome, { v: 0.7, dur: fim ? 0.9 : 0.4 });
    }
    setTimeout(() => g.disconnect(), 4000);
  }

  /* Tela acesa durante o treino: os cronômetros e a música não param */
  let trava: WakeLockSentinel | null = null;
  let quero = false;
  async function acordar(ligar: boolean) {
    quero = ligar;
    if (!ligar) {
      trava?.release().catch(e => Erros.anotar('musica-extra.acordar', e));
      trava = null;
      return;
    }
    try {
      const nova = await navigator.wakeLock?.request('screen');
      if (quero && nova) {
        trava?.release().catch(e => Erros.anotar('musica-extra.acordar', e));
        trava = nova;
      } else nova?.release();
    } catch (e) {
      Erros.anotar('musica-extra.acordar', e);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && quero) acordar(true);
  });

  /* iPhone (iOS 16.4+): trata o som como música, que segue com a tela bloqueada */
  function sessao() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {
      Erros.anotar('musica-extra.sessao', e);
    }
  }

  /* Botões Curtir e Pular abaixo do nome da música */
  function botoes(caixa: HTMLElement, nome: string | undefined, trocar: () => void) {
    if (!nome) return;
    const linha = document.createElement('span');
    linha.className = 'row';
    const curtir = document.createElement('button');
    const pular = document.createElement('button');
    curtir.type = pular.type = 'button';
    curtir.className = pular.className = 'link';
    const pintar = () => {
      const sim = cfg.curtidas.includes(nome);
      curtir.textContent = sim ? '♥ Curtida' : '♡ Curtir';
      curtir.setAttribute('aria-pressed', sim as unknown as string);
    };
    curtir.onclick = () => {
      const sim = cfg.curtidas.includes(nome);
      cfg.curtidas = sim ? cfg.curtidas.filter(x => x !== nome) : [...cfg.curtidas, nome];
      cfg.puladas = cfg.puladas.filter(x => x !== nome);
      guardar();
      pintar();
    };
    pular.textContent = 'Pular música';
    pular.onclick = () => {
      cfg.puladas = [...new Set([...cfg.puladas, nome])];
      cfg.curtidas = cfg.curtidas.filter(x => x !== nome);
      guardar();
      trocar();
    };
    pintar();
    linha.append(curtir, pular);
    caixa.append(linha);
  }

  /* ---------- Faixa para dormir: gerada uma vez e tocada como música comum,
     por isso continua com o celular bloqueado ---------- */
  const MINUTOS = 10;

  function wav(d: Float32Array<ArrayBuffer>, sr: number) {
    const bytes = new ArrayBuffer(44 + d.length * 2);
    const v = new DataView(bytes);
    const texto = (pos: number, s: string) => {
      for (let i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i));
    };
    texto(0, 'RIFF');
    v.setUint32(4, 36 + d.length * 2, true);
    texto(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    texto(36, 'data');
    v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) {
      const x = Math.max(-1, Math.min(1, d[i]));
      v.setInt16(44 + i * 2, x * 32767, true);
    }
    return new Blob([bytes], { type: 'audio/wav' });
  }

  /* Gera só um trecho de 8 compassos e repete: gerar 10 minutos inteiros
     demoraria mais de um minuto no celular */
  async function gerarSono() {
    const sr = 22050;
    const bpm = 100;
    const barra = 240 / (bpm / 2);
    const volta = Math.round(barra * 8 * sr);
    const c = new OfflineAudioContext(1, volta + sr * 3, sr);
    if (!(await Banda.carregar(c))) throw new Error('sem instrumentos');
    const g = c.createGain();
    g.gain.value = 0.5;
    g.connect(c.destination);
    for (let n = 0; n < 8; n++) {
      Banda.compasso(c, g, n * barra, {
        id: 'alongar',
        dia: '2026-01-01',
        calmo: true,
        semBateria: true,
        n,
        bpm,
      });
    }
    const trecho = (await c.startRendering()).getChannelData(0);
    const total = sr * MINUTOS * 60;
    const tudo = new Float32Array(total);
    // a cauda de um trecho soa por cima do começo do seguinte
    for (let ini = 0; ini < total; ini += volta) {
      for (let i = 0; i < trecho.length && ini + i < total; i++) {
        tudo[ini + i] += trecho[i];
      }
    }
    // o volume vai baixando nos últimos 4 minutos, até parar
    const queda = sr * 240;
    for (let i = total - queda; i < total; i++) {
      tudo[i] *= (total - i) / queda;
    }
    return wav(tudo, sr);
  }

  function dormir(caixa: HTMLElement) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'ghost';
    botao.textContent = `Ouvir música para dormir (${MINUTOS} min)`;
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.hidden = true;
    botao.onclick = async () => {
      sessao();
      window.Musicas?.parar();
      window.parar?.();
      calarTeste();
      botao.disabled = true;
      botao.textContent = 'Preparando a música…';
      try {
        audio.src = URL.createObjectURL(await gerarSono());
        audio.hidden = false;
        botao.hidden = true;
        if (navigator.mediaSession) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: 'Para dormir',
            artist: 'Passo e Prato',
          });
        }
        await audio.play().catch(e => Erros.anotar('musica-extra.dormir', e));
      } catch {
        botao.disabled = false;
        botao.textContent = 'Não consegui preparar. Tentar de novo';
      }
    };
    caixa.append(botao, audio as unknown as Node);
  }

  /* Teste de 1 minuto: a música toca do mesmo jeito que no treino,
     para a pessoa bloquear a tela e ver se o celular a mantém */
  let pararTeste: (() => void) | null = null;
  const calarTeste = () => pararTeste?.();

  function testeTelaBloqueada(caixa: HTMLElement) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'ghost';
    botao.textContent = 'Testar som com a tela bloqueada';
    const passos = document.createElement('p');
    passos.className = 'small';
    passos.hidden = true;
    passos.textContent =
      '1) Aumente o volume. 2) Bloqueie o celular agora. ' +
      '3) Espere 1 minuto. 4) Ouviu sem parar até o toque final? Passou.';
    botao.onclick = async () => {
      sessao();
      const c = new (window.AudioContext || window.webkitAudioContext)();
      botao.disabled = true;
      passos.hidden = false;
      if (!(await Banda.carregar(c))) {
        c.close?.();
        passos.textContent =
          'Não consegui carregar os instrumentos. Ligue a internet e tente de novo.';
        botao.disabled = false;
        return;
      }
      const fim = c.currentTime + 60;
      let t = c.currentTime + 0.1;
      let n = 0;
      let relogio = 0;
      const encher = () => {
        while (t < Math.min(c.currentTime + 3, fim)) {
          t += Banda.compasso(c, c.destination, t, {
            id: 'agachamento',
            dia: '2026-01-01',
            n: n++,
            bpm: 160,
          });
        }
        if (c.currentTime < fim) return;
        clearInterval(relogio);
        pararTeste = null;
        tema(c, true);
        botao.disabled = false;
        setTimeout(() => c.close?.(), 3000);
      };
      relogio = setInterval(encher, 250);
      /* qualquer outro som do app encerra o teste */
      pararTeste = () => {
        pararTeste = null;
        clearInterval(relogio);
        botao.disabled = false;
        c.close?.();
      };
      encher();
    };
    caixa.append(botao, passos);
  }

  /* Volumes separados e ritmo, na seção Sons do perfil */
  function controles(caixa: HTMLElement) {
    const campo = (rotulo: string, el: HTMLElement) => {
      const l = document.createElement('label');
      l.append(rotulo, el);
      caixa.append(l);
    };
    for (const [chave, rotulo] of [
      ['musica', 'Volume da música'],
      ['voz', 'Volume da voz'],
      ['avisos', 'Volume dos avisos'],
    ]) {
      const r = document.createElement('input');
      r.type = 'range';
      r.min = 0 as unknown as string;
      r.max = 1 as unknown as string;
      r.step = 0.1 as unknown as string;
      r.value = vol(chave) as unknown as string;
      r.oninput = () => {
        cfg[chave] = Number(r.value);
        guardar();
      };
      campo(rotulo, r);
    }
    const s = document.createElement('select');
    for (const [v, t] of [
      [0.8, 'Lenta'],
      [1, 'Normal'],
      [1.2, 'Rápida'],
    ] as unknown as [string, string][]) {
      s.add(new Option(t, v));
    }
    s.value = ritmo() as unknown as string;
    s.onchange = () => {
      cfg.ritmo = Number(s.value);
      guardar();
    };
    campo('Ritmo das repetições', s);
  }

  const estilo = document.getElementById('musGenero');
  if (estilo) seletorGenero(estilo);

  window.Extra = {
    calarTeste,
    ritmo,
    genero,
    vol,
    escolher,
    contagem,
    tema,
    acordar,
    sessao,
    botoes,
    dormir,
  };

  const ajustes = document.getElementById('musCfg');
  if (ajustes) {
    seletorGenero(ajustes);
    controles(ajustes);
    testeTelaBloqueada(ajustes);
  }
  // o navegador só deixa tocar depois de um toque: o tema sai no primeiro
  addEventListener(
    'pointerdown',
    () => {
      let ligado = true;
      ligado = Guardado.ler('passo-prato-som') !== '0';
      if (!ligado || !window.Banda || document.getElementById('dlg')?.open) {
        return;
      }
      try {
        sessao();
        const c = new (window.AudioContext || window.webkitAudioContext)();
        Banda.carregar(c).then(() => {
          tema(c, false);
          setTimeout(() => c.close?.(), 3000);
        });
      } catch {
        /* sem áudio no aparelho: segue sem o tema */
      }
    },
    { once: true },
  );
})();
