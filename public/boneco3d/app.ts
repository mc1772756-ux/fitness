/* Boneco 3D no app: assume os desenhos quando o aparelho aguenta; senão fica o desenho. */
window.Boneco3D = (() => {
  const CHAVE = 'passo-prato-3d';
  const ARQUIVOS = [
    'base',
    'natural',
    'movimento',
    'cenario',
    'contato',
    'enfeites',
    'sombras',
    'visor',
  ];
  const PELE = '#d99e74',
    CABELO = '#1f1a17';
  let visor: InstanceType<ModB3D['Visor']> | null = null,
    estado = 'parado';
  const lentos: number[] = [];
  const carregados = new Set<string>();
  let tentativas = 0;
  /* qualidade desta visita: 0 cheia, 1 sem desenhar em dobro, 2 também com menos quadros */
  let nivel = 0,
    aquecendo = 5;
  const fotos = new Map<string, string>();

  const ler = (k: string) => {
    return Guardado.ler(k);
  };
  const gravar = (k: string, v: string) => {
    Guardado.gravar(k, v);
  };
  /* 'lento' era gravado para sempre por versões antigas: agora vale como automático */
  const escolha = () => (ler(CHAVE) == 'lento' ? 'auto' : ler(CHAVE) || 'auto');
  const fraco = () => (navigator.deviceMemory || 4) < 2;
  const ligado = () => escolha() == 'sim' || (escolha() == 'auto' && !fraco());

  const repintar = () => {
    document.querySelectorAll('svg[data-fig]').forEach(pintaFig);
    /* o mapa do corpo se redesenha sozinho (design/mapa.js) */
    document.querySelectorAll('svg[data-mapa]').forEach(e => e.dispatchEvent(new Event('boneco')));
  };

  const script = (nome: string) =>
    new Promise((ok, falhou) => {
      const s = document.createElement('script');
      s.src = `boneco3d/${nome}.js`;
      s.onload = ok;
      s.onerror = falhou;
      document.head.append(s);
    });

  /* o código do 3D entra uma vez só, também para a entrada (entrada/palco.ts) */
  let entrando: Promise<void> | null = null;
  const codigo = () =>
    (entrando ||= (async () => {
      for (const nome of ARQUIVOS)
        if (!carregados.has(nome)) {
          await script(nome);
          carregados.add(nome);
        }
    })().catch(erro => {
      entrando = null;
      throw erro;
    }));

  /* baixa só quando um boneco aparece, e só o do sexo em uso */
  async function preparar(sexo: string) {
    if (estado == 'carregando' || estado == 'falhou') return;
    estado = 'carregando';
    try {
      if (!visor) {
        /* os arquivos só entram uma vez: ao religar, o código já está na página */
        await codigo();
        visor = new B3D.Visor();
        visor.tela.addEventListener('webglcontextlost', desistir);
        fotos.clear();
      }
      await visor.carregar(sexo);
      estado = 'pronto';
      /* desligaram enquanto baixava: devolve a memória */
      if (!ligado()) {
        soltar();
        estado = 'parado';
      }
      repintar();
      setTimeout(adiantar, 2500);
    } catch (erro) {
      console.warn('Boneco 3D indisponível:', (erro as Error).message);
      desistir();
      /* internet ruim: tenta de novo sozinho, sem precisar reabrir o app */
      if (++tentativas < 4) setTimeout(tentarDeNovo, 5000 * tentativas);
    }
  }

  function tentarDeNovo() {
    if (estado != 'falhou') return;
    estado = 'parado';
    repintar();
  }
  addEventListener('online', () => {
    tentativas = 0;
    tentarDeNovo();
  });

  const tirarTelas = () => document.querySelectorAll('canvas.boneco3d').forEach(c => c.remove());

  /* devolve a memória de vídeo (texturas e malhas); religar monta tudo de novo */
  function soltar() {
    visor?.tela.removeEventListener('webglcontextlost', desistir);
    visor?.soltar();
    visor = null;
  }

  function desistir() {
    estado = 'falhou';
    soltar();
    tirarTelas();
    repintar();
  }

  /* um só observador para todos: observar de novo o mesmo desenho não duplica */
  const tamanhos = new ResizeObserver(mudancas => {
    for (const { target } of mudancas)
      if (target.isConnected && target.dataset.fig) pintaFig(target);
  });

  /* cor de uma variável do tema, já resolvida, em números de 0 a 1 */
  const sonda = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const lidas = new Map<string, number[]>();
  function rgb(texto: string) {
    let cor = lidas.get(texto);
    if (!cor) lidas.set(texto, (cor = lerCor(texto)));
    return [...cor];
  }
  function lerCor(texto: string) {
    sonda!.clearRect(0, 0, 1, 1);
    sonda!.fillStyle = '#000';
    sonda!.fillStyle = texto;
    sonda!.fillRect(0, 0, 1, 1);
    return [...sonda!.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255);
  }

  function cores() {
    const raiz = getComputedStyle(document.documentElement);
    const v = (nome: string, padrao: string) => rgb(raiz.getPropertyValue(nome).trim() || padrao);
    return {
      pele: v('--tom', PELE),
      cabelo: v('--cabelo', CABELO),
      roupa: v('--roupa', '#151a24'),
      faixa: rgb('#ee4418'),
      tenis: v('--tenis', '#171b24'),
    };
  }

  const justas = new Map<string, Enquadre>();

  /* enquadramento do exercício, calculado uma vez ao longo do movimento */
  function justa(id: string, giro: number, caixa: Caixa) {
    const chave = [sexo(), id, giro, caixa].join();
    if (!justas.has(chave)) {
      const e = EX[id];
      const ciclo = e.ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500);
      const vezes = Array.from({ length: e.k.length * 2 }, (_, i) => (i * ciclo) / 2);
      const o = { sexo: sexo(), id, giro, caixa };
      justas.set(
        chave,
        visor!.justa(
          o,
          vezes.map(t => articular(id, t)),
        ),
      );
      if (justas.size > 200) justas.delete(justas.keys().next().value!);
    }
    return justas.get(chave)!;
  }

  /* desenha no dobro do tamanho (se o aparelho aguentar): ao reduzir, as bordas ficam lisas.
     false: pose com número quebrado, e quem chamou deixa o desenho 2D */
  function quadro(id: string, t: number, giro: number, w: number, h: number, caixa: Caixa) {
    const x = Math.min(nivel ? 1 : 2, 1800 / Math.max(w, h));
    return visor!.desenhar({
      sexo: sexo(),
      art: articular(id, t),
      id,
      w: Math.round(w * x),
      h: Math.round(h * x),
      giro,
      ...justa(id, giro, caixa),
      cores: cores(),
      musculos: HL[id] || '',
      usando: window.Guarda?.usando() || {},
      rgb,
    });
  }

  /* a tela de cada desenho: outros elementos podem entrar entre os dois */
  const telas = new WeakMap<Element, HTMLCanvasElement>();

  /* desenho que se mexe: uma tela por cima do quadro */
  function aoVivo(el: Element, id: string, t: number, giro: number, caixa: Caixa) {
    const pai = el.parentNode as HTMLElement;
    let tela = telas.get(el);
    if (tela?.parentNode != pai) {
      tela = document.createElement('canvas');
      tela.className = 'boneco3d';
      tela.setAttribute('aria-hidden', 'true');
      tela.style.cssText = 'position:absolute;pointer-events:none;margin:0';
      if (getComputedStyle(pai).position == 'static') pai!.style.position = 'relative';
      el.after(tela);
      telas.set(el, tela);
    }
    tamanhos.observe(el);
    /* aparelho apertado: mantém o quadro anterior um pouco mais */
    const pose = [sexo(), id, giro].join();
    if (nivel == 2 && tela.dataset.pose == pose && performance.now() < +tela.dataset.ate) {
      el.innerHTML = '';
      return true;
    }
    const r = el.getBoundingClientRect(),
      p = pai!.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const dpr = Math.min(devicePixelRatio || 1, nivel ? 1.5 : 2);
    const w = Math.round(r.width * dpr),
      h = Math.round(r.height * dpr);
    /* com "Letras grandes" a página tem zoom: as medidas da tela voltam para a escala do CSS */
    const zoom = (pai!.offsetWidth && Math.round((p.width / pai!.offsetWidth) * 100) / 100) || 1;
    const estilo = tela.style;
    estilo.left = (r.left - p.left) / zoom - pai!.clientLeft + pai!.scrollLeft + 'px';
    estilo.top = (r.top - p.top) / zoom - pai!.clientTop + pai!.scrollTop + 'px';
    estilo.width = r.width / zoom + 'px';
    estilo.height = r.height / zoom + 'px';
    const inicio = performance.now();
    if (!quadro(id, t, giro, w, h, caixa)) {
      tela.remove();
      return false;
    }
    if (tela.width !== w || tela.height !== h) Object.assign(tela, { width: w, height: h });
    const ctx = tela.getContext('2d');
    ctx!.clearRect(0, 0, w, h);
    ctx!.imageSmoothingQuality = 'high';
    ctx!.drawImage(visor!.tela, 0, 0, w, h);
    const custo = performance.now() - inicio;
    tela.dataset.pose = pose;
    tela.dataset.ate = inicio + custo * 3;
    medir(custo);
    el.innerHTML = '';
    return true;
  }

  /* aparelho lento (ou em economia de bateria): baixa a qualidade antes de desistir.
     Nada fica gravado: na próxima abertura ele tenta de novo com tudo. */
  function medir(ms: number) {
    if (aquecendo > 0) return aquecendo--;
    lentos.push(ms);
    if (lentos.length < 30) return;
    const meio = [...lentos].sort((a, b) => a - b)[15];
    lentos.length = 0;
    if (meio > 40 && nivel < 2) nivel++;
    else if (meio > 180 && escolha() == 'auto') desistir();
  }

  /* miniaturas: uma foto do boneco dentro do próprio quadro */
  function foto(el: Element, id: string, t: number, giro: number, caixa: Caixa) {
    const [x, y, larg, alt] = caixa;
    const veste = Object.values(window.Guarda?.usando() || {}).map(i => i[0]);
    const chave = [sexo(), id, HL[id], t, giro, caixa, veste, JSON.stringify(cores())].join();
    let url = fotos.get(chave);
    if (!url) {
      const w = 220,
        h = Math.round((w * alt) / larg);
      if (!quadro(id, t, giro, w, h, caixa)) return false;
      url = visor!.tela.toDataURL();
      fotos.set(chave, url!);
      if (fotos.size > 80) fotos.delete(fotos.keys().next().value!);
    }
    el.innerHTML = `<image href="${url}" x="${x}" y="${y}" width="${larg}" height="${alt}"/>`;
    return true;
  }

  const sexo = () => (corpo == 'm' ? 'm' : 'f');

  const FOLGA = 300;
  function perto(el: Element) {
    if (!el.getClientRects().length) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > -FOLGA && r.top < innerHeight + FOLGA;
  }

  /* miniaturas que esperam: desenhadas uma de cada vez, depois de a tela aparecer ou com o app
     parado, para nem a abertura nem a troca de aba esperarem o 3D */
  const esperando = new Set<SVGElement>(),
    fila = new Set<SVGElement>();
  let daFila = false;
  function proximo() {
    const [el] = fila;
    if (!el) return;
    fila.delete(el);
    daFila = true;
    try {
      if (el.dataset.mapa !== undefined) el.dispatchEvent(new Event('boneco'));
      else if (el.dataset.fig) pintaFig(el);
    } finally {
      daFila = false;
    }
    if (fila.size) setTimeout(proximo, 40);
  }
  function enfileirar(el: SVGElement) {
    aparecer.unobserve(el);
    esperando.delete(el);
    if (!fila.size) setTimeout(proximo, 60);
    fila.add(el);
  }
  const aparecer = new IntersectionObserver(
    vistos => {
      for (const v of vistos) if (v.isIntersecting) enfileirar(v.target as SVGElement);
    },
    { rootMargin: FOLGA + 'px' },
  );
  function esperar(el: SVGElement) {
    esperando.add(el);
    aparecer.observe(el);
  }
  /* passado o aperto da abertura, desenha o que ficou para trás */
  const adiantar = () => [...esperando].filter(el => el.isConnected).forEach(enfileirar);

  /* devolve true quando o 3D cuidou do quadro */
  function pintar(el: Element, id: string, t: number, giro: number) {
    if (!ligado() || estado == 'falhou') return false;
    if (!visor?.corpos[sexo()]) {
      preparar(sexo());
      return false;
    }
    /* miniatura fora da tela: fica o desenho 2D até ela aparecer, para não pesar a abertura */
    if (!daFila && !el.hasAttribute('data-live') && !perto(el)) {
      esperar(el as SVGElement);
      return false;
    }
    const caixa = el.getAttribute('viewBox')!.split(/\s+/).map(Number);
    try {
      return el.hasAttribute('data-live')
        ? aoVivo(el, id, t, giro, caixa)
        : foto(el, id, t, giro, caixa);
    } catch (erro) {
      console.warn('Boneco 3D falhou:', (erro as Error).message);
      desistir();
      return false;
    }
  }

  /* liga ou desliga pela tela */
  function usar(sim: boolean) {
    gravar(CHAVE, sim ? 'sim' : 'nao');
    if (estado != 'carregando') {
      if (estado == 'falhou' || !sim) {
        soltar();
        estado = 'parado';
      }
    }
    if (!sim) tirarTelas();
    repintar();
  }

  return { pintar, usar, ligado, repintar, codigo, estado: () => estado };
})();
