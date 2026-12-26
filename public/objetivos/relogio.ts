// Cronômetro de intervalos: conta pelo relógio do aparelho e avisa a cada troca.
(() => {
  let t: ReturnType<typeof setInterval> | undefined | null = null,
    som = null,
    trava: WakeLockSentinel | null = null,
    vez = 0;

  const tempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Onde estamos depois de x segundos.
  function posicao(blocos: Trecho[], x: number) {
    let soma = 0;
    for (let i = 0; i < blocos.length; i++) {
      soma += blocos[i][1];
      if (x < soma) return { i, resta: Math.ceil(soma - x) };
    }
    return { i: blocos.length, resta: 0 };
  }

  function avisar() {
    navigator.vibrate?.([300, 150, 300]);
    try {
      if (Guardado.ler('passo-prato-som') === '0') return;
      som ??= new AudioContext();
      som.resume();
      const o = som.createOscillator(),
        g = som.createGain();
      o.frequency.value = 880;
      /* sobe e desce aos poucos: ligar e cortar no volume cheio estala */
      const t = som.currentTime;
      const alto = 0.16 * (window.Extra?.vol('avisos') ?? 1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(alto, t + 0.01);
      g.gain.setValueAtTime(alto, t + 0.42);
      g.gain.linearRampToValueAtTime(0, t + 0.5);
      o.connect(g).connect(som.destination);
      o.start(t);
      o.stop(t + 0.52);
    } catch (e) {
      Erros.anotar('objetivos/relogio.avisar', e);
    }
  }

  async function telaAcesa() {
    const minha = vez;
    try {
      const nova = await navigator.wakeLock?.request('screen');
      // Se o cronômetro parou enquanto o pedido esperava, solta na hora.
      if (minha !== vez) nova?.release().catch(e => Erros.anotar('objetivos/relogio.telaAcesa', e));
      else trava = nova;
    } catch (e) {
      Erros.anotar('objetivos/relogio.telaAcesa', e);
    }
  }

  function parar() {
    clearInterval(t!);
    t = null;
    vez++;
    trava?.release().catch(e => Erros.anotar('objetivos/relogio.parar', e));
    trava = null;
  }

  function montar(caixa: Element, blocos: Trecho[], fim: () => void) {
    parar();
    caixa.innerHTML =
      '<p class="tip" data-q role="status"></p>' +
      '<p data-r style="font-size:56px;font-weight:800;line-height:1.1"></p>' +
      '<p class="dim small" data-p></p>' +
      '<div class="row"><button class="ghost" data-pausa>Pausar</button>' +
      '<button class="link" data-pula>Pular trecho</button></div>';
    const el = (n: string) => caixa.querySelector(`[data-${n}]`);
    let ini = Date.now(),
      parado = 0,
      anterior = -1;
    const tic = () => {
      if (!caixa.isConnected) return parar();
      const x = ((parado || Date.now()) - ini) / 1000;
      const { i, resta } = posicao(blocos, x);
      if (i >= blocos.length) {
        parar();
        avisar();
        return fim();
      }
      if (i !== anterior) {
        el('q')!.textContent = blocos[i][0];
        const prox = blocos[i + 1];
        el('p')!.textContent = prox
          ? `Depois: ${prox[0].toLowerCase()} ${tempo(prox[1])}`
          : 'Último trecho.';
        if (anterior >= 0) avisar();
        anterior = i;
      }
      el('r')!.textContent = tempo(resta);
    };
    el('pausa')!.onclick = () => {
      if (parado) {
        ini += Date.now() - parado;
        parado = 0;
      } else parado = Date.now();
      el('pausa')!.textContent = parado ? 'Continuar' : 'Pausar';
    };
    el('pula')!.onclick = () => {
      ini -= posicao(blocos, ((parado || Date.now()) - ini) / 1000).resta * 1000;
      tic();
    };
    try {
      som ??= new AudioContext();
    } catch (e) {
      Erros.anotar('objetivos/relogio.montar', e);
    }
    telaAcesa();
    t = setInterval(tic, 250);
    tic();
  }

  const rodando = () => t !== null;

  globalThis.ObjRelogio = { montar, parar, rodando, posicao, tempo };
})();
