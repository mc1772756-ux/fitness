/* Aviso falado no descanso: diz qual é o próximo exercício.
   A voz é gravada (tools/gerar-avisos.py) e toca pelo mesmo AudioContext da música.
   Usa o evento 'passo:voz' para a música baixar o volume.
   Fica quieto com o treinador por voz ligado, que já fala o próximo exercício. */
(() => {
  // exercício: [início, duração] em avisos.mp3, em segundos
  const TRECHOS = {
    agachamento: [0.0, 1.46],
    cadeira: [1.76, 2.322],
    parede: [4.382, 1.787],
    joelhos: [6.469, 2.454],
    flexao: [9.223, 1.564],
    remada: [11.087, 1.586],
    ponte: [12.973, 1.789],
    terra: [15.062, 2.828],
    afundo: [18.191, 1.667],
    desenvolvimento: [20.157, 2.279],
    prancha: [22.736, 2.032],
    pranchaj: [25.068, 2.43],
    ponte1: [27.798, 1.813],
    goblet: [29.911, 1.904],
    inseto: [32.115, 1.565],
    panturrilha: [33.98, 2.079],
    perdigueiro: [36.358, 1.48],
    marcha: [38.139, 1.494],
    caminhada: [39.932, 2.129],
    legpress: [42.361, 1.169],
    supino: [43.83, 1.761],
    puxada: [45.891, 1.519],
    remadabaixa: [47.71, 2.085],
    extensora: [50.095, 1.757],
    flexora: [52.152, 1.636],
    alongar: [54.088, 1.704],
    agachaparede: [56.091, 2.405],
    degrau: [58.796, 1.629],
    agachaafastado: [60.726, 2.429],
    pelvica: [63.455, 2.354],
    coice: [66.109, 2.629],
    flexajoelho: [69.038, 1.905],
    extensaojoelho: [71.243, 2.131],
    marchasentada: [73.674, 1.703],
    bicicleta: [75.677, 2.105],
    flexaoinclinada: [78.082, 1.654],
    supinochao: [80.036, 1.61],
    mergulho: [81.946, 1.831],
    rosca: [84.078, 1.766],
    triceps: [86.143, 2.154],
    elevacaofrontal: [88.597, 2.43],
    superman: [91.327, 2.429],
    remadaunilateral: [94.056, 2.193],
    pullover: [96.549, 2.104],
    bomdia: [98.953, 1.918],
    anjoparede: [101.17, 1.655],
    pranchaalta: [103.126, 2.331],
    escalador: [105.757, 1.34],
    abdominal: [107.397, 1.625],
    abdominalinverso: [109.322, 2.229],
  };
  const CHAVE = 'passo-prato-aviso';
  let ligado = true;
  let buf = null;
  let pedido = null;
  let fonte = null;
  let vez = 0;
  try {
    ligado = localStorage.getItem(CHAVE) !== '0';
  } catch {}

  function evento(on) {
    const e = new CustomEvent('passo:voz', { detail: on });
    e.doAviso = true;
    dispatchEvent(e);
  }

  function carregar(ctx) {
    pedido ??= fetch('avisos.mp3')
      .then(r => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(a => ctx.decodeAudioData(a))
      .then(b => {
        buf = b;
      })
      .catch(() => {
        pedido = null;
      });
    return pedido;
  }

  function calar() {
    vez++;
    if (!fonte) return;
    const f = fonte;
    fonte = null;
    f.onended = null;
    f.stop();
    evento(false);
  }

  async function falar(ctx, id) {
    calar();
    const trecho = TRECHOS[id];
    if (!ligado || !ctx || !trecho || window.Voz?.ligada) return;
    const minha = vez;
    if (ctx.state !== 'running') ctx.resume();
    if (!buf) await carregar(ctx);
    // Enquanto o arquivo carregava, a pessoa pode ter pulado, pausado ou saído.
    if (!buf || minha !== vez) return;
    const f = ctx.createBufferSource();
    const g = ctx.createGain();
    f.buffer = buf;
    g.gain.value = 1.3;
    f.connect(g).connect(ctx.destination);
    f.onended = () => {
      if (fonte !== f) return;
      fonte = null;
      evento(false);
    };
    fonte = f;
    evento(true);
    // um quarto de segundo para a música baixar antes
    f.start(ctx.currentTime + 0.25, trecho[0], trecho[1]);
  }

  function mudar(valor) {
    ligado = valor;
    try {
      localStorage.setItem(CHAVE, valor ? '1' : '0');
    } catch {}
    if (!valor) calar();
  }

  /* Chamado pelo treino a cada passo. id só vem preenchido no descanso. */
  function passo({ linha, ctx, id, pausado }) {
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
      if (ligado && !pausado()) falar(ctx, id);
    };
    pintar();
    linha.append(b);
    if (ctx && ligado) carregar(ctx);
    falar(ctx, id);
  }

  // Se o treinador por voz começar a falar, o aviso gravado sai da frente.
  addEventListener('passo:voz', e => {
    if (e.detail && !e.doAviso) calar();
  });

  window.Aviso = { TRECHOS, passo, calar };
})();
