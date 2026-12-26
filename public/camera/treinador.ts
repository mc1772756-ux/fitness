// Treinador pela câmera: a imagem é analisada no aparelho e nunca é enviada nem gravada.
(function () {
  const BASE = new URL('.', document.currentScript!.src).href,
    VENDOR = BASE + 'vendor-0.10.21/';
  const OSSOS = [
    [11, 12],
    [11, 13],
    [13, 15],
    [12, 14],
    [14, 16],
    [11, 23],
    [12, 24],
    [23, 24],
    [23, 25],
    [25, 27],
    [24, 26],
    [26, 28],
  ];
  let detector: Promise<DetectorCorpo> | null = null,
    atual: SessaoCamera | null = null;

  const disponivel = () =>
    !window.claude &&
    location.protocol.startsWith('http') &&
    !!navigator.mediaDevices?.getUserMedia;
  const suporta = (id: string) => disponivel() && !!window.Contagem.REGRAS[id];

  async function carregar(): Promise<DetectorCorpo> {
    const { FilesetResolver, PoseLandmarker } = await import(VENDOR + 'vision_bundle.mjs');
    const arquivos = {
      wasmLoaderPath: VENDOR + 'vision_wasm_internal.js',
      wasmBinaryPath: VENDOR + 'vision_wasm_internal.wasm',
    };
    const criar = (delegate: string) =>
      PoseLandmarker.createFromOptions(arquivos, {
        baseOptions: { modelAssetPath: VENDOR + 'pose_landmarker_lite.task', delegate },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
    try {
      return await criar('GPU');
    } catch {
      return await criar('CPU');
    }
  }
  // Uma carga só; se falhar (sem internet na primeira vez), a próxima tentativa recomeça.
  const obterDetector = () =>
    (detector ??= (window.Treinador.carregar || carregar)().catch(e => {
      detector = null;
      throw e;
    }));

  function dialogo() {
    let d = document.getElementById('treino-camera');
    if (d) return d;
    const css = document.createElement('style');
    css.textContent =
      '#treino-camera{width:100%;max-width:100%;height:100%;' +
      'max-height:100%;margin:0;padding:0;border:0;background:#111;' +
      'color:#fff}' +
      ('#treino-camera[open]{display:grid;grid-template-rows:auto minmax(0,' +
        '1fr) auto;gap:10px}#treino-camera header,#treino-camera ' +
        'footer{display:grid;gap:8px;padding:10px 16px}') +
      ('#treino-camera header{grid-template-columns:1fr auto;' +
        'align-items:center}#treino-camera h2{margin:0;font-size:1.1rem}') +
      ('#treino-camera .vista{position:relative;min-height:0}#treino-camera ' +
        'video,#treino-camera canvas{position:absolute;inset:0;width:100%;' +
        'height:100%;object-fit:contain}') +
      ('#treino-camera .espelho{transform:scaleX(-1)}#treino-camera ' +
        '.num{font-size:4rem;font-weight:800;line-height:1;text-align:center}') +
      ('#treino-camera .msg{min-height:2.6em;margin:0;text-align:center;' +
        'font-size:1.25rem;font-weight:700;color:#ffd24a}') +
      '#treino-camera .bts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
      ('#treino-camera button{font:inherit;min-height:44px;padding:8px 16px;' +
        'border-radius:999px;border:2px solid #fff;background:transparent;' +
        'color:#fff}') +
      '#treino-camera button.p{background:#fff;color:#111;font-weight:700}';
    document.head.append(css);
    d = document.createElement('dialog');
    d.id = 'treino-camera';
    d.setAttribute('aria-label', 'Treinador pela câmera');
    d.innerHTML =
      '<header><h2></h2><button type="button" data-a="sair">Sair</button></header>' +
      '<div class="vista"><video playsinline muted></video><canvas></canvas></div>' +
      '<footer><div class="num" role="status">0</div><p class="msg" aria-live="polite"></p>' +
      ('<div class="bts"><button type="button" data-a="virar">Virar ' +
        'câmera</button><button type="button" data-a="zerar">Zerar</button>' +
        '<button type="button" class="p" data-a="fim">Concluir</button></div>') +
      ('<small class="nota"></small><small>A imagem fica só no seu ' +
        'aparelho. A contagem é uma ajuda e pode errar. Pare se sentir ' +
        'dor.</small></footer>');
    document.body.append(d);
    return d;
  }

  // opcoes: { id, nome, meta, segundos, mudo, bip(), aoConcluir() }
  async function abrir(opcoes: OpcoesCamera) {
    fechar();
    const d = dialogo(),
      $ = (s: string) => d.querySelector(s),
      video = $('video') as unknown as HTMLVideoElement | null,
      tela = $('canvas') as unknown as HTMLCanvasElement | null,
      g = tela!.getContext('2d')!;
    const conta = window.Contagem.criar(opcoes.id),
      R = window.Contagem.REGRAS[opcoes.id];
    const s: SessaoCamera = (atual = {
      aoFechar: opcoes.aoFechar,
      frente: true,
      falado: {},
      ultimoN: 0,
      completo: false,
    });
    const vivo = () => atual === s;

    const falar = (texto: string) => {
      if (opcoes.mudo || !window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR';
      u.volume = window.Extra?.vol('voz') ?? 1;
      // Avisa o treino por voz para a música baixar enquanto a câmera fala
      const avisa = (on: boolean) => () =>
        dispatchEvent(new CustomEvent('passo:voz', { detail: on }));
      u.onstart = avisa(true);
      u.onend = u.onerror = avisa(false);
      speechSynthesis.speak(u);
    };
    const dizer = (texto: string) => {
      $('.msg')!.textContent = texto;
    };
    const numero = (r: { n: number; seg: number }) => {
      $('.num')!.textContent =
        (R.tempo ? Math.floor(r.seg) + ' s' : r.n) +
        (opcoes.meta ? ` / ${opcoes.meta}${R.tempo ? ' s' : ''}` : '');
    };
    const concluir = () => {
      const f = opcoes.aoConcluir;
      fechar();
      f?.();
    };

    const parar = () => {
      s.stream?.getTracks().forEach(t => t.stop());
      s.stream = null;
    };
    async function ligar() {
      parar();
      // Só o pedido mais recente vale: um toque duplo em "Virar câmera" não pode deixar outra câmera ligada.
      const pedido = (s.pedido = (s.pedido || 0) + 1);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: s.frente ? 'user' : 'environment',
          width: { ideal: 960 },
          height: { ideal: 720 },
        },
      });
      if (!vivo() || pedido !== s.pedido) return stream.getTracks().forEach(t => t.stop());
      s.stream = stream;
      video!.srcObject = stream;
      video!.classList.toggle('espelho', s.frente);
      tela!.classList.toggle('espelho', s.frente);
      await video!.play();
    }

    function desenhar(pts: PontoCorpo[] | undefined, ok: boolean) {
      if (tela!.width !== video!.videoWidth) {
        tela!.width = video!.videoWidth;
        tela!.height = video!.videoHeight;
      }
      g.clearRect(0, 0, tela!.width, tela!.height);
      if (!pts) return;
      g.strokeStyle = ok ? '#4cff9a' : '#ffd24a';
      g.lineWidth = Math.max(4, tela!.width / 160);
      for (const [a, b] of OSSOS) {
        if ((pts[a].visibility ?? 1) < 0.5 || (pts[b].visibility ?? 1) < 0.5) continue;
        g.beginPath();
        g.moveTo(pts[a].x * tela!.width, pts[a].y * tela!.height);
        g.lineTo(pts[b].x * tela!.width, pts[b].y * tela!.height);
        g.stroke();
      }
    }

    function passo(modelo: DetectorCorpo) {
      if (!vivo()) return;
      s.quadro = requestAnimationFrame(() => passo(modelo));
      if (video!.readyState < 2 || video!.currentTime === s.tempo) return;
      s.tempo = video!.currentTime;
      const t = performance.now(),
        pts = modelo.detectForVideo(video!, t).landmarks?.[0];
      const r = conta!.quadro(pts, t, video!.videoWidth / video!.videoHeight || 1);
      desenhar(pts, r.ok);
      numero(r);
      if (s.completo) return;
      const valor = R.tempo ? Math.floor(r.seg) : r.n;
      if (opcoes.meta && valor >= opcoes.meta) {
        s.completo = true;
        dizer('Série completa');
        falar('Série completa');
        opcoes.bip?.();
        navigator.vibrate?.(200);
        if (opcoes.aoConcluir) s.fimEm = setTimeout(concluir, 1800);
        return;
      }
      if (r.fim) {
        // Se o treinador por voz estiver ligado, é ele quem fala o número (e para a contagem por ritmo).
        window.Voz?.contar?.(r.n);
        if (!window.Voz?.ligada) falar(String(r.n));
        opcoes.bip?.();
      }
      if (r.aviso) {
        dizer(r.aviso);
        s.avisoEm = t;
        // A mesma frase só é repetida depois de 6 segundos.
        if (t - (s.falado[r.aviso] ?? -1e9) > 6000) {
          s.falado[r.aviso] = t;
          falar(r.aviso);
        }
      } else if (t - (s.avisoEm ?? -1e9) > 2000) dizer(R.tempo ? 'Segure firme' : 'Pode fazer');
    }

    d.onclick = async e => {
      const a = e.target!.closest('[data-a]')?.dataset.a;
      if (a === 'sair') fechar();
      else if (a === 'fim') concluir();
      else if (a === 'zerar') {
        conta!.zerar();
        s.completo = false;
        clearTimeout(s.fimEm);
        numero({ n: 0, seg: 0 });
      } else if (a === 'virar') {
        s.frente = !s.frente;
        try {
          await ligar();
        } catch {
          dizer(
            'Não consegui usar essa câmera. Feche outros apps que usam a câmera e tente de novo.',
          );
        }
      }
    };
    d.onclose = () => {
      if (!d.open && vivo()) fechar();
    };

    $('h2')!.textContent = opcoes.nome;
    $('.nota')!.textContent = window.Contagem.nota(opcoes.id);
    $('[data-a=fim]')!.textContent = opcoes.aoConcluir ? 'Concluí a série' : 'Concluir';
    numero({ n: 0, seg: 0 });
    g.clearRect(0, 0, tela!.width, tela!.height);
    dizer('Ligando a câmera…');
    d.showModal();
    // Mantém a tela acesa enquanto a pessoa está longe do celular.
    navigator.wakeLock
      ?.request('screen')
      .then(w => {
        if (vivo()) s.trava = w;
        else w.release();
      })
      .catch(e => Erros.anotar('camera/treinador.abrir', e));

    try {
      await ligar();
    } catch {
      if (vivo())
        dizer('Não consegui abrir a câmera. Permita o acesso nas configurações do navegador.');
      return;
    }
    if (!vivo()) return;
    dizer('Preparando… na primeira vez baixa cerca de 15 MB.');
    let modelo;
    try {
      modelo = await obterDetector();
    } catch {
      if (vivo()) {
        parar();
        dizer('Não consegui carregar o treinador. Confira a internet e abra de novo.');
      }
      return;
    }
    if (!vivo()) return;
    dizer(
      R.frente
        ? 'Apoie o celular e apareça da cintura para cima, de frente.'
        : 'Apoie o celular e fique de lado, com o corpo todo aparecendo.',
    );
    s.avisoEm = performance.now() + 2000;
    s.parar = parar;
    passo(modelo);
  }

  function fechar() {
    const s = atual;
    if (!s) return;
    atual = null;
    cancelAnimationFrame(s.quadro!);
    clearTimeout(s.fimEm);
    s.stream?.getTracks().forEach(t => t.stop());
    s.trava?.release().catch(e => Erros.anotar('camera/treinador.fechar', e));
    s.aoFechar?.();
    window.speechSynthesis?.cancel();
    // fala cancelada nem sempre avisa o fim: solta a música aqui
    dispatchEvent(new CustomEvent('passo:voz', { detail: false }));
    const d = document.getElementById('treino-camera');
    d!.querySelector('video')!.srcObject = null;
    if (d!.open) d!.close();
  }
  // Se a pessoa sai do app, a câmera desliga.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) fechar();
  });

  const nota = (id: string) => window.Contagem.nota(id);

  window.Treinador = { abrir, fechar, suporta, disponivel, nota, carregar: null };
})();
