/* Aviso falado: o primeiro exercício, o próximo no descanso, a última série e o fim.
   A voz é gravada (tools/gerar-avisos.py) e toca pelo mesmo AudioContext da música.
   Usa o evento 'passo:voz' para a música baixar o volume.
   Fica quieto com o treinador por voz ligado, que já fala o próximo exercício. */
(() => {
  // exercício: [início, duração] em avisos.mp3, em segundos
  const TRECHOS = {
    agachamento: [0.0, 1.459],
    cadeira: [1.759, 2.317],
    parede: [4.377, 1.763],
    joelhos: [6.44, 2.454],
    flexao: [9.194, 1.558],
    remada: [11.052, 1.604],
    ponte: [12.956, 1.788],
    terra: [15.044, 2.806],
    afundo: [18.15, 1.667],
    desenvolvimento: [20.117, 2.28],
    prancha: [22.697, 2.057],
    pranchaj: [25.053, 2.43],
    ponte1: [27.783, 1.833],
    goblet: [29.916, 1.929],
    inseto: [32.145, 1.588],
    panturrilha: [34.033, 2.003],
    perdigueiro: [36.336, 1.417],
    marcha: [38.054, 1.501],
    caminhada: [39.855, 2.154],
    legpress: [42.309, 1.169],
    supino: [43.778, 1.751],
    puxada: [45.829, 1.503],
    remadabaixa: [47.632, 2.112],
    extensora: [50.044, 1.748],
    flexora: [52.093, 1.636],
    alongar: [54.029, 1.661],
    agachaparede: [55.989, 2.405],
    degrau: [58.694, 1.629],
    agachaafastado: [60.624, 2.379],
    pelvica: [63.303, 2.304],
    coice: [65.907, 2.654],
    flexajoelho: [68.861, 1.874],
    extensaojoelho: [71.035, 2.156],
    marchasentada: [73.49, 1.703],
    bicicleta: [75.494, 2.13],
    flexaoinclinada: [77.924, 1.672],
    supinochao: [79.895, 1.561],
    mergulho: [81.756, 1.813],
    rosca: [83.869, 1.766],
    triceps: [85.935, 2.154],
    elevacaofrontal: [88.388, 2.456],
    superman: [91.144, 2.454],
    remadaunilateral: [93.898, 2.163],
    pullover: [96.361, 2.104],
    bomdia: [98.765, 1.89],
    anjoparede: [100.955, 1.655],
    pranchaalta: [102.91, 2.281],
    escalador: [105.491, 1.34],
    abdominal: [107.131, 1.661],
    abdominalinverso: [109.092, 2.229],
    passada: [111.621, 1.708],
    bulgaro: [113.629, 2.365],
    terraunilateral: [116.294, 2.179],
    coiceempe: [118.773, 1.949],
    abducaoempe: [121.022, 2.197],
    pantsentado: [123.519, 1.879],
    salto: [125.698, 1.981],
    elevacaolateral: [127.979, 2.131],
    crucifixo: [130.41, 1.838],
    crucifixoinverso: [132.548, 2.129],
    tricepscoice: [134.977, 1.752],
    pontemarcha: [137.028, 1.629],
    elevacaopernas: [138.957, 2.129],
    tesoura: [141.386, 2.329],
    polichinelo: [144.015, 1.354],
    joelhoalto: [145.669, 2.454],
    sumopeso: [148.423, 2.254],
    agachalento: [150.977, 1.754],
    agachapanturrilha: [153.031, 2.436],
    agachafrente: [155.767, 2.554],
    agachahalter: [158.621, 2.406],
    agachadesenvolve: [161.327, 2.279],
    agachalado: [163.906, 1.985],
    afundoparado: [166.191, 1.501],
    passadapeso: [167.992, 2.125],
    recuopeso: [170.417, 2.179],
    passadajoelho: [172.896, 2.681],
    bulgaropeso: [175.877, 2.279],
    degraupeso: [178.456, 2.104],
    degraujoelho: [180.86, 2.456],
    romeno: [183.616, 2.568],
    terrasumo: [186.484, 2.042],
    bomdiapeso: [188.826, 2.53],
    balanco: [191.656, 1.712],
    dobradica: [193.669, 2.023],
    pontepeso: [195.992, 2.054],
    ponteaberta: [198.346, 2.205],
    pontecadeira: [200.852, 2.254],
    hidrante: [203.405, 2.33],
    coiceteto: [206.035, 1.935],
    pantpeso: [208.27, 2.229],
    pantuma: [210.799, 2.005],
    pontapecima: [213.104, 2.102],
    flexaoaberta: [215.506, 2.119],
    flexaofechada: [217.925, 2.042],
    flexaopes: [220.267, 2.26],
    flexaoquadril: [222.827, 2.529],
    supinoum: [225.656, 1.829],
    supinofechado: [227.785, 2.09],
    supinochaoum: [230.175, 2.229],
    crucifixochao: [232.705, 1.753],
    desenvsentado: [234.758, 2.205],
    desenvum: [237.263, 2.311],
    frontalalterna: [239.874, 2.308],
    lateralsentado: [242.482, 2.16],
    bracoemv: [244.942, 1.951],
    remadaalta: [247.193, 2.204],
    circulobraco: [249.697, 2.356],
    roscaalterna: [252.353, 1.753],
    roscaconcentrada: [254.406, 2.004],
    testa: [256.71, 1.732],
    frances: [258.742, 2.524],
    tricepsum: [261.566, 2.781],
    mergulholongo: [264.647, 3.053],
    remadaalterna: [268.0, 1.743],
    remadapalmas: [270.043, 2.329],
    remadaaberta: [272.672, 2.456],
    puxadafechada: [275.428, 1.855],
    puxadareta: [277.583, 2.456],
    remadacaboum: [280.339, 2.281],
    nadador: [282.92, 2.605],
    brucostras: [285.825, 2.764],
    abdbracos: [288.889, 2.424],
    sentarcompleto: [291.613, 1.687],
    tocapes: [293.6, 1.929],
    canoa: [295.829, 1.649],
    canivete: [297.778, 1.416],
    joelhosentado: [299.494, 2.009],
    mesa: [301.803, 2.244],
    calcanhar: [304.347, 2.61],
    bicicletaabd: [307.257, 1.86],
    pranchaperna: [309.416, 2.229],
    joelhopeito: [311.945, 2.49],
    corridaparada: [314.735, 1.681],
    calcanharbumbum: [316.716, 2.331],
    chutefrente: [319.347, 2.155],
    socos: [321.801, 1.486],
    passolado: [323.587, 1.625],
    polisemsalto: [325.512, 1.981],
    esquiador: [327.792, 1.805],
    joelhopalma: [329.897, 2.318],
    gatovaca: [332.516, 1.499],
    crianca: [334.315, 2.479],
    cobra: [337.094, 2.332],
    alongacoxa: [339.726, 2.035],
    alongaquad: [342.061, 2.318],
    alongapant: [344.679, 2.454],
    alongapeito: [347.433, 1.773],
    alongaombro: [349.506, 2.417],
    abrequadril: [352.223, 2.194],
  };
  const CHAVE = 'passo-prato-aviso';
  // começos, "Treino concluído" e nomes sozinhos: avisos-nomes.mp3
  const NOMES = window.AVISOS_NOMES ?? {};
  let ligado = true;
  const bufs = {};
  const pedidos = {};
  let fontes = [];
  let vez = 0;
  try {
    ligado = localStorage.getItem(CHAVE) !== '0';
  } catch {}

  function evento(on) {
    const e = new CustomEvent('passo:voz', { detail: on });
    e.doAviso = true;
    dispatchEvent(e);
  }

  function carregar(ctx, arquivo = 'avisos.mp3') {
    pedidos[arquivo] ??= fetch(arquivo)
      .then(r => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(a => ctx.decodeAudioData(a))
      .then(b => {
        bufs[arquivo] = b;
      })
      .catch(() => {
        delete pedidos[arquivo];
      });
    return pedidos[arquivo];
  }

  function calar() {
    vez++;
    window.Falas?.calar(true);
    if (!fontes.length) return;
    for (const f of fontes) {
      f.onended = null;
      f.stop();
    }
    fontes = [];
    evento(false);
  }

  // um quarto de segundo para a música baixar antes; as partes saem emendadas
  function tocarPartes(ctx, partes, espera) {
    let quando = ctx.currentTime + 0.25 + espera;
    fontes = partes.map(([arquivo, trecho]) => {
      const f = ctx.createBufferSource();
      const g = ctx.createGain();
      f.buffer = bufs[arquivo];
      g.gain.value = window.Falas?.volume() ?? 1;
      f.connect(g).connect(ctx.destination);
      f.start(quando, trecho[0], trecho[1]);
      quando += trecho[1] + 0.15;
      return f;
    });
    const ultima = fontes.at(-1);
    ultima.onended = () => {
      if (fontes.at(-1) !== ultima) return;
      fontes = [];
      evento(false);
    };
    evento(true);
  }

  const calado = ctx => !ligado || !ctx || window.Voz?.ligada;

  // carrega o que as partes pedem; falso se a pessoa já passou adiante
  async function prontas(ctx, partes, minha) {
    if (ctx.state !== 'running') ctx.resume();
    await Promise.all(partes.map(([arquivo]) => bufs[arquivo] || carregar(ctx, arquivo)));
    // Enquanto o arquivo carregava, a pessoa pode ter pulado, pausado ou saído.
    return minha === vez && partes.every(([arquivo]) => bufs[arquivo]);
  }

  // comeco: '_primeiro' ou '_ultima'. Sem ele, "A seguir: <nome>".
  async function falar(ctx, id, comeco) {
    calar();
    if (calado(ctx) || !id) return;
    // voz nova, quando o grupo do treino estiver gravado
    const antes = vez;
    const nova = await window.Falas?.tocar('treino', [comeco || '_proximo', id], { doAviso: true });
    if (nova !== false && nova !== undefined) return;
    if (antes !== vez || !TRECHOS[id]) return;
    const partes =
      comeco && NOMES[comeco] && NOMES[id]
        ? [
            ['avisos-nomes.mp3', NOMES[comeco]],
            ['avisos-nomes.mp3', NOMES[id]],
          ]
        : [['avisos.mp3', TRECHOS[id]]];
    const minha = vez;
    if (await prontas(ctx, partes, minha)) tocarPartes(ctx, partes, 0);
  }

  // Fim do treino, depois do som especial. Devolve true se vai falar.
  function fim(ctx) {
    calar();
    if (calado(ctx) || !NOMES._concluido) return false;
    const partes = [['avisos-nomes.mp3', NOMES._concluido]];
    const minha = vez;
    prontas(ctx, partes, minha).then(ok => ok && tocarPartes(ctx, partes, 0.8));
    return true;
  }

  function mudar(valor) {
    ligado = valor;
    try {
      localStorage.setItem(CHAVE, valor ? '1' : '0');
    } catch {}
    if (!valor) calar();
  }

  /* Chamado pelo treino a cada passo. id vem no descanso e na série leve. */
  function passo({ linha, ctx, id, comeco, pausado }) {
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
    // a voz nova tem todos os exercícios: a antiga só abre se ela faltar (ocupa muita memória)
    if (ctx && ligado && !window.Falas?.ligado()) carregar(ctx);
    falar(ctx, id, comeco);
  }

  // Se o treinador por voz começar a falar, o aviso gravado sai da frente.
  addEventListener('passo:voz', e => {
    if (e.detail && !e.doAviso) calar();
  });

  window.Aviso = { TRECHOS, passo, calar, fim };
})();
