// Aba Sono: sons de fundo e cronômetro de cochilo. Tudo é gerado no aparelho e toca como um
// áudio comum, para continuar com a tela bloqueada.
(() => {
  const SONS: Record<string, string> = { chuva: 'Chuva', mar: 'Mar', ventilador: 'Ventilador' };
  // minutos de cochilo que a pessoa pode escolher
  const COCHILOS = [10, 20, 30];

  // WAV mono: amostras de -1 a 1 em 16 bits
  function wav(dados: Float32Array, taxa: number, bits: number) {
    const n = dados.length,
      largura = bits / 8,
      b = new ArrayBuffer(44 + n * largura),
      v = new DataView(b);
    const texto = (p: number, s: string) =>
      [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    texto(0, 'RIFF');
    v.setUint32(4, 36 + n * largura, true);
    texto(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, taxa, true);
    v.setUint32(28, taxa * largura, true);
    v.setUint16(32, largura, true);
    v.setUint16(34, bits, true);
    texto(36, 'data');
    v.setUint32(40, n * largura, true);
    for (let i = 0; i < n; i++) {
      const x = Math.max(-1, Math.min(1, dados[i]));
      if (bits === 8) v.setUint8(44 + i, Math.round(128 + 127 * x));
      else v.setInt16(44 + i * 2, Math.round(32767 * x), true);
    }
    return new Blob([b], { type: 'audio/wav' });
  }

  // 30 segundos que se repetem sem emenda: o fim é misturado no começo
  function ruido(tipo: string, taxa = 22050) {
    const n = 30 * taxa,
      sobra = taxa,
      x = new Float32Array(n + sobra);
    let grave = 0,
      medio = 0;
    for (let i = 0; i < x.length; i++) {
      const branco = Math.random() * 2 - 1;
      grave = (grave + 0.02 * branco) / 1.02;
      medio += 0.35 * (branco - medio);
      if (tipo === 'chuva') {
        const gota = Math.random() < 0.0008 ? (Math.random() - 0.5) * 0.9 : 0;
        x[i] = (medio - grave) * 0.28 + gota;
      } else if (tipo === 'mar') {
        const onda = 0.25 + 0.75 * Math.sin((Math.PI * i) / taxa / 10) ** 2;
        x[i] = (grave * 2.6 + medio * 0.08) * onda;
      } else {
        const motor = Math.sin((2 * Math.PI * 100 * i) / taxa) * 0.035;
        x[i] = grave * 1.8 + medio * 0.05 + motor;
      }
    }
    for (let i = 0; i < sobra; i++) {
      const p = i / sobra;
      x[i] = x[i] * p + x[n + i] * (1 - p);
    }
    return wav(x.subarray(0, n), taxa, 16);
  }

  // silêncio pelo tempo escolhido e, no fim, o alarme: toca mesmo com a tela bloqueada
  function alarme(segundos: number, taxa = 8000) {
    const x = new Float32Array((segundos + 20) * taxa);
    const dura = taxa / 2;
    const rampa = taxa / 100; // 10 ms: sem isso cada bipe estala
    for (let s = 0; s < 20; s++) {
      // começa baixo e cresce nos primeiros 10 segundos, para acordar sem susto
      const forca = 0.5 * Math.min(1, 0.3 + (0.7 * s) / 10);
      for (let i = 0; i < dura; i++) {
        const borda = Math.min(1, i / rampa, (dura - i) / rampa);
        x[(segundos + s) * taxa + i] = Math.sin((2 * Math.PI * 660 * i) / taxa) * forca * borda;
      }
    }
    return wav(x, taxa, 8);
  }

  // cada parte da aba deixa aqui como se desligar, para só um áudio tocar por vez
  const desligar: Record<string, () => void> = {};
  const parar = () => Object.values(desligar).forEach(f => f());
  const calar = () => {
    parar();
    window.Musicas?.parar();
    window.parar?.();
  };
  const relogio = (s: number) =>
    String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  function tocar(audio: HTMLAudioElement, blob: Blob) {
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(blob);
    return audio.play()?.catch((e: unknown) => Erros.anotar('sono-sons.tocar', e));
  }

  function sons(caixa: Element) {
    caixa.innerHTML =
      `<div class="row" role="group" aria-label="Sons de fundo">${Object.entries(SONS)
        .map(
          ([k, l]) =>
            `<button type="button" class="ghost" data-som="${k}" aria-pressed="false">` +
            `${l}</button>`,
        )
        .join('')}</div>` +
      `<label style="max-width:260px">Desligar depois de<select id="snTempo">` +
      `<option value="15">15 minutos</option><option value="30" selected>30 minutos</option>` +
      `<option value="60">1 hora</option></select></label>` +
      `<p class="small" id="snSomEstado" aria-live="polite"></p><audio id="snAudio" loop></audio>`;
    const audio = caixa.querySelector('audio')!,
      estado = caixa.querySelector('#snSomEstado')!,
      tempo = caixa.querySelector('#snTempo')!;
    let atual = '',
      fim = 0,
      espera: number | undefined;
    const marcar = () =>
      caixa.querySelectorAll('[data-som]').forEach(b => {
        const ligado = b.dataset.som === atual;
        b.className = ligado ? 'btn' : 'ghost';
        b.setAttribute('aria-pressed', ligado);
      });
    const pararSom = () => {
      clearTimeout(espera);
      atual = '';
      audio.pause();
      estado.textContent = '';
      marcar();
    };
    const conferir = () => {
      if (!atual) return;
      const falta = Math.round((fim - Date.now()) / 1000);
      if (falta <= 0) return pararSom();
      audio.volume = Math.min(1, falta / 60);
      estado.textContent = `${SONS[atual]} tocando. Desliga em ${Math.ceil(falta / 60)} min.`;
    };
    const agendar = () => {
      fim = Date.now() + tempo.value * 60000;
      clearTimeout(espera);
      espera = setTimeout(pararSom, tempo.value * 60000);
      conferir();
    };
    desligar.sons = pararSom;
    // com a tela bloqueada o relógio da página pode atrasar; o próprio áudio avisa o tempo
    audio.ontimeupdate = conferir;
    tempo.onchange = () => atual && agendar();
    caixa.onclick = e => {
      const k = e.target!.closest('[data-som]')?.dataset.som;
      if (!k) return;
      if (k === atual) return pararSom();
      calar();
      atual = k;
      audio.volume = 1;
      tocar(audio, ruido(k));
      marcar();
      agendar();
    };
  }

  // Cochilo tarde demais: depois das 15h ou a menos de 8 horas da hora de deitar
  const tarde = (agora: number, deitar: number) =>
    agora >= 15 * 60 || (deitar - agora + 1440) % 1440 < 8 * 60;

  function cochilo(caixa: Element, horaDeDeitar: () => number) {
    let dura = +(Guardado.ler('passo-prato-cochilo') || 20);
    if (!COCHILOS.includes(dura)) dura = 20;
    const rotulo = () => `Começar cochilo de ${dura} minutos`;
    caixa.innerHTML =
      `<p class="small" id="snCocAviso"></p>` +
      `<div class="row" role="group" aria-label="Tempo do cochilo">${COCHILOS.map(
        m => `<button type="button" data-cochilo="${m}">${m} min</button>`,
      ).join('')}</div>` +
      `<p class="small dim" id="snCocLongo">Com 30 minutos dá para acordar meio grogue.</p>` +
      `<div class="clock" id="snCocRelogio" style="font-size:72px"></div>` +
      `<div class="row"><button type="button" class="ghost" id="snCocIr">` +
      `</button></div><audio id="snCocAudio"></audio>`;
    const audio = caixa.querySelector('audio')!,
      botao = caixa.querySelector('#snCocIr')!,
      mostrador = caixa.querySelector('#snCocRelogio')!;
    let ligado = false;
    const parar = () => {
      ligado = false;
      audio.pause();
      mostrador.textContent = relogio(dura * 60);
      botao.textContent = rotulo();
    };
    const escolhas = caixa.querySelectorAll<HTMLElement>('[data-cochilo]');
    const marcar = () => {
      escolhas.forEach(b => {
        const sim = +b.dataset.cochilo! === dura;
        b.className = sim ? 'btn' : 'ghost';
        b.setAttribute('aria-pressed', String(sim));
      });
      caixa.querySelector<HTMLElement>('#snCocLongo')!.hidden = dura !== 30;
    };
    escolhas.forEach(
      b =>
        (b.onclick = () => {
          dura = +b.dataset.cochilo!;
          Guardado.gravar('passo-prato-cochilo', String(dura));
          marcar();
          parar();
        }),
    );
    marcar();
    parar();
    audio.ontimeupdate = () => {
      if (!ligado) return;
      const falta = Math.max(0, Math.ceil(dura * 60 - audio.currentTime));
      mostrador.textContent = relogio(falta);
      if (!falta) botao.textContent = 'Acordei, parar o alarme';
    };
    audio.onended = parar;
    desligar.cochilo = parar;
    botao.onclick = () => {
      if (ligado) return parar();
      calar();
      ligado = true;
      botao.textContent = 'Parar';
      tocar(audio, alarme(dura * 60));
    };
    const avisar = () => {
      const d = new Date();
      const atrasado = tarde(d.getHours() * 60 + d.getMinutes(), horaDeDeitar());
      caixa.querySelector('#snCocAviso')!.innerHTML = atrasado
        ? '<b>Já está tarde para cochilar:</b> pode atrapalhar o sono desta noite.'
        : 'Prefira o começo da tarde. Deixe o volume alto para ouvir o alarme.';
    };
    avisar();
    return avisar;
  }

  globalThis.SonoSons = { sons, cochilo, tarde, parar };
})();
