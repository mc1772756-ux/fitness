/* Extras da música do treino: preferências, volumes, ritmo, curtir/pular,
   contagem, tema de abertura, faixa para dormir e tela acesa.
   Ligado ao app por window.Extra. */
(() => {
  const CHAVE = 'passo-prato-musica-cfg';
  const PADRAO = {
    ritmo: 1,
    musica: 1,
    avisos: 1,
    voz: 1,
    curtidas: [],
    puladas: [],
  };
  let cfg = { ...PADRAO };
  try {
    cfg = { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') };
  } catch {}

  function guardar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(cfg));
    } catch {}
  }

  const ritmo = () => Number(cfg.ritmo) || 1;
  const vol = (qual) => Number(cfg[qual] ?? 1);

  /* Entre as músicas do exercício: tira as puladas e prefere as curtidas */
  function escolher(lista, n) {
    const sobram = lista.filter((m) => !cfg.puladas.includes(m.nome));
    const base = sobram.length ? sobram : lista;
    const curtidas = base.filter((m) => cfg.curtidas.includes(m.nome));
    // em dois de cada três treinos toca uma curtida
    const usar = curtidas.length && n % 3 !== 2 ? curtidas : base;
    return usar[n % usar.length];
  }

  /* "1, 2, 3" nas baquetas. Devolve o momento em que a música começa */
  function contagem(c, saida, t) {
    if (!window.Banda?.pronta()) return t;
    for (let i = 0; i < 3; i++) {
      Banda.nota(c, saida, t + i * 0.6, 'd42', { v: 0.9 });
    }
    return t + 1.8;
  }

  /* Assinatura curta de guitarra, ao abrir o app e ao terminar o treino */
  function tema(c, fim) {
    if (!window.Banda?.pronta()) return;
    const g = c.createGain();
    g.gain.value = 0.4 * vol('musica');
    g.connect(c.destination);
    const t = c.currentTime + 0.05;
    const notas = fim
      ? [[0, 'g43'], [0.2, 'g46'], [0.4, 'g49'], [0.4, 'd49']]
      : [[0, 'g40'], [0.25, 'g43'], [0.5, 's64']];
    for (const [quando, nome] of notas) {
      Banda.nota(c, g, t + quando, nome, { v: 0.7, dur: fim ? 0.9 : 0.4 });
    }
    setTimeout(() => g.disconnect(), 4000);
  }

  /* Tela acesa durante o treino: os cronômetros e a música não param */
  let trava = null;
  let quero = false;
  async function acordar(ligar) {
    quero = ligar;
    if (!ligar) {
      trava?.release().catch(() => {});
      trava = null;
      return;
    }
    try {
      const nova = await navigator.wakeLock?.request('screen');
      if (quero && nova) trava = nova;
      else nova?.release();
    } catch {}
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && quero) acordar(true);
  });

  /* iPhone (iOS 16.4+): trata o som como música, que segue com a tela bloqueada */
  function sessao() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {}
  }

  /* Botões Curtir e Pular abaixo do nome da música */
  function botoes(caixa, nome, trocar) {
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
      curtir.setAttribute('aria-pressed', sim);
    };
    curtir.onclick = () => {
      const sim = cfg.curtidas.includes(nome);
      cfg.curtidas = sim
        ? cfg.curtidas.filter((x) => x !== nome)
        : [...cfg.curtidas, nome];
      cfg.puladas = cfg.puladas.filter((x) => x !== nome);
      guardar();
      pintar();
    };
    pular.textContent = 'Pular música';
    pular.onclick = () => {
      cfg.puladas = [...new Set([...cfg.puladas, nome])];
      cfg.curtidas = cfg.curtidas.filter((x) => x !== nome);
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

  function wav(audio) {
    const d = audio.getChannelData(0);
    const bytes = new ArrayBuffer(44 + d.length * 2);
    const v = new DataView(bytes);
    const texto = (pos, s) => {
      for (let i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i));
    };
    texto(0, 'RIFF');
    v.setUint32(4, 36 + d.length * 2, true);
    texto(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, audio.sampleRate, true);
    v.setUint32(28, audio.sampleRate * 2, true);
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

  async function gerarSono() {
    const sr = 22050;
    const seg = MINUTOS * 60;
    const c = new OfflineAudioContext(1, sr * seg, sr);
    if (!(await Banda.carregar(c))) throw new Error('sem instrumentos');
    const g = c.createGain();
    g.gain.value = 0.5;
    // o volume vai baixando nos últimos 4 minutos, até parar
    g.gain.setValueAtTime(0.5, seg - 240);
    g.gain.linearRampToValueAtTime(0, seg - 1);
    g.connect(c.destination);
    let n = 0;
    for (let t = 0; t < seg - 5; n++) {
      t += Banda.compasso(c, g, t, {
        id: 'alongar',
        dia: '2026-01-01',
        calmo: true,
        semBateria: true,
        n,
        bpm: 100,
      });
    }
    return wav(await c.startRendering());
  }

  function dormir(caixa) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'ghost';
    botao.textContent = `Ouvir música para dormir (${MINUTOS} min)`;
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.hidden = true;
    botao.onclick = async () => {
      sessao();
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
        await audio.play().catch(() => {});
      } catch {
        botao.disabled = false;
        botao.textContent = 'Não consegui preparar. Tentar de novo';
      }
    };
    caixa.append(botao, audio);
  }

  /* Volumes separados e ritmo, na seção Sons do perfil */
  function controles(caixa) {
    const campo = (rotulo, el) => {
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
      r.min = 0;
      r.max = 1;
      r.step = 0.1;
      r.value = vol(chave);
      r.oninput = () => {
        cfg[chave] = Number(r.value);
        guardar();
      };
      campo(rotulo, r);
    }
    const s = document.createElement('select');
    for (const [v, t] of [[0.8, 'Lenta'], [1, 'Normal'], [1.2, 'Rápida']]) {
      s.add(new Option(t, v));
    }
    s.value = ritmo();
    s.onchange = () => {
      cfg.ritmo = Number(s.value);
      guardar();
    };
    campo('Ritmo das repetições', s);
  }

  window.Extra = {
    ritmo,
    vol,
    escolher,
    contagem,
    tema,
    acordar,
    sessao,
    botoes,
  };

  const ajustes = document.getElementById('musCfg');
  if (ajustes) {
    controles(ajustes);
    dormir(ajustes);
  }
  // o navegador só deixa tocar depois de um toque: o tema sai no primeiro
  addEventListener(
    'pointerdown',
    () => {
      let ligado = true;
      try {
        ligado = localStorage.getItem('passo-prato-som') !== '0';
      } catch {}
      if (!ligado || !window.Banda || document.getElementById('dlg')?.open) {
        return;
      }
      sessao();
      const c = new (window.AudioContext || window.webkitAudioContext)();
      Banda.carregar(c).then(() => {
        tema(c, false);
        setTimeout(() => c.close(), 3000);
      });
    },
    { once: true },
  );
})();
