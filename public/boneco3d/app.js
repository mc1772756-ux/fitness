/* Boneco 3D no app: assume os desenhos quando o aparelho aguenta; senão fica o desenho. */
window.Boneco3D = (() => {
  const CHAVE = 'passo-prato-3d';
  const ARQUIVOS = ['base', 'movimento', 'cenario', 'contato', 'enfeites', 'sombras', 'visor'];
  const PELE = '#d99e74',
    CABELO = '#1f1a17';
  let visor = null,
    estado = 'parado';
  const lentos = [];
  const fotos = new Map();

  const ler = k => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const gravar = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
  const escolha = () => ler(CHAVE) || 'auto';
  const fraco = () => (navigator.deviceMemory || 4) < 2;
  const ligado = () => escolha() == 'sim' || (escolha() == 'auto' && !fraco());

  const repintar = () => {
    document.querySelectorAll('svg[data-fig]').forEach(pintaFig);
    /* o mapa do corpo se redesenha sozinho (design/mapa.js) */
    document.querySelectorAll('svg[data-mapa]').forEach(e => e.dispatchEvent(new Event('boneco')));
  };

  const script = nome =>
    new Promise((ok, falhou) => {
      const s = document.createElement('script');
      s.src = `boneco3d/${nome}.js`;
      s.onload = ok;
      s.onerror = falhou;
      document.head.append(s);
    });

  /* baixa só quando um boneco aparece, e só o do sexo em uso */
  async function preparar(sexo) {
    if (estado == 'carregando' || estado == 'falhou') return;
    estado = 'carregando';
    try {
      if (!visor) {
        /* os arquivos só entram uma vez: ao religar, o código já está na página */
        if (!window.B3D?.Visor) for (const nome of ARQUIVOS) await script(nome);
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
    } catch (erro) {
      console.warn('Boneco 3D indisponível:', erro.message);
      desistir();
    }
  }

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
  function rgb(texto) {
    sonda.clearRect(0, 0, 1, 1);
    sonda.fillStyle = '#000';
    sonda.fillStyle = texto;
    sonda.fillRect(0, 0, 1, 1);
    return [...sonda.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255);
  }

  function cores() {
    const raiz = getComputedStyle(document.documentElement);
    const v = (nome, padrao) => rgb(raiz.getPropertyValue(nome).trim() || padrao);
    return {
      pele: v('--tom', PELE),
      cabelo: v('--cabelo', CABELO),
      roupa: v('--roupa', '#151a24'),
      faixa: rgb('#ee4418'),
      tenis: v('--tenis', '#171b24'),
    };
  }

  const justas = new Map();

  /* enquadramento do exercício, calculado uma vez ao longo do movimento */
  function justa(id, giro, caixa) {
    const chave = [sexo(), id, giro, caixa].join();
    if (!justas.has(chave)) {
      const e = EX[id];
      const ciclo = e.ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500);
      const vezes = Array.from({ length: e.k.length * 2 }, (_, i) => (i * ciclo) / 2);
      const o = { sexo: sexo(), id, giro, caixa };
      justas.set(
        chave,
        visor.justa(
          o,
          vezes.map(t => articular(id, t)),
        ),
      );
      if (justas.size > 200) justas.delete(justas.keys().next().value);
    }
    return justas.get(chave);
  }

  /* desenha no dobro do tamanho: ao reduzir, as bordas ficam lisas.
     false: pose com número quebrado, e quem chamou deixa o desenho 2D */
  function quadro(id, t, giro, w, h, caixa) {
    const x = Math.min(2, 1800 / Math.max(w, h));
    return visor.desenhar({
      sexo: sexo(),
      art: articular(id, t),
      id,
      w: Math.round(w * x),
      h: Math.round(h * x),
      giro,
      caixa: justa(id, giro, caixa),
      cores: cores(),
      musculos: HL[id] || '',
      usando: window.Guarda?.usando() || {},
      rgb,
    });
  }

  /* desenho que se mexe: uma tela por cima do quadro */
  function aoVivo(el, id, t, giro, caixa) {
    const pai = el.parentNode;
    let tela = el.nextElementSibling;
    if (!tela?.classList.contains('boneco3d')) {
      tela = document.createElement('canvas');
      tela.className = 'boneco3d';
      tela.setAttribute('aria-hidden', 'true');
      tela.style.cssText = 'position:absolute;pointer-events:none;margin:0';
      if (getComputedStyle(pai).position == 'static') pai.style.position = 'relative';
      el.after(tela);
    }
    tamanhos.observe(el);
    const r = el.getBoundingClientRect(),
      p = pai.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(r.width * dpr),
      h = Math.round(r.height * dpr);
    /* com "Letras grandes" a página tem zoom: as medidas da tela voltam para a escala do CSS */
    const zoom = (pai.offsetWidth && Math.round((p.width / pai.offsetWidth) * 100) / 100) || 1;
    const estilo = tela.style;
    estilo.left = (r.left - p.left) / zoom - pai.clientLeft + pai.scrollLeft + 'px';
    estilo.top = (r.top - p.top) / zoom - pai.clientTop + pai.scrollTop + 'px';
    estilo.width = r.width / zoom + 'px';
    estilo.height = r.height / zoom + 'px';
    const inicio = performance.now();
    if (!quadro(id, t, giro, w, h, caixa)) {
      tela.remove();
      return false;
    }
    if (tela.width !== w || tela.height !== h) Object.assign(tela, { width: w, height: h });
    const ctx = tela.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(visor.tela, 0, 0, w, h);
    medir(performance.now() - inicio);
    el.innerHTML = '';
    return true;
  }

  /* aparelho lento: volta para o desenho e lembra disso */
  function medir(ms) {
    lentos.push(ms);
    if (lentos.length < 30) return;
    const meio = [...lentos].sort((a, b) => a - b)[15];
    lentos.length = 0;
    if (meio > 45 && escolha() == 'auto') {
      gravar(CHAVE, 'lento');
      desistir();
    }
  }

  /* miniaturas: uma foto do boneco dentro do próprio quadro */
  function foto(el, id, t, giro, caixa) {
    const [x, y, larg, alt] = caixa;
    const veste = Object.values(window.Guarda?.usando() || {}).map(i => i[0]);
    const chave = [sexo(), id, HL[id], t, giro, caixa, veste, JSON.stringify(cores())].join();
    let url = fotos.get(chave);
    if (!url) {
      const w = 220,
        h = Math.round((w * alt) / larg);
      if (!quadro(id, t, giro, w, h, caixa)) return false;
      url = visor.tela.toDataURL();
      fotos.set(chave, url);
      if (fotos.size > 80) fotos.delete(fotos.keys().next().value);
    }
    el.innerHTML = `<image href="${url}" x="${x}" y="${y}" width="${larg}" height="${alt}"/>`;
    return true;
  }

  const sexo = () => (corpo == 'm' ? 'm' : 'f');

  /* devolve true quando o 3D cuidou do quadro */
  function pintar(el, id, t, giro) {
    if (!ligado() || estado == 'falhou') return false;
    if (!visor?.corpos[sexo()]) {
      preparar(sexo());
      return false;
    }
    const caixa = el.getAttribute('viewBox').split(/\s+/).map(Number);
    try {
      return el.hasAttribute('data-live')
        ? aoVivo(el, id, t, giro, caixa)
        : foto(el, id, t, giro, caixa);
    } catch (erro) {
      console.warn('Boneco 3D falhou:', erro.message);
      desistir();
      return false;
    }
  }

  /* liga ou desliga pela tela */
  function usar(sim) {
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

  return { pintar, usar, ligado, repintar, estado: () => estado };
})();
