// Tira a foto (contagem de 10 s, dá tempo de chegar ao lugar) ou usa uma do aparelho.
(() => {
  const MAX = 960;
  const GUIA: Record<string, string> = {
    frente:
      'M50 6a9 10 0 0 1 9 10c0 5-3 9-5 10l2 5 18 5 16 38-6 3-18-31-2 22 3 20-4 42-1 40-9 0-1-40' +
      '-2-30-2 30-1 40-9 0-1-40-4-42 3-20-2-22-18 31-6-3 16-38 18-5 2-5c-2-1-5-5-5-10a9 10 0 0 1 9-10z',
    lado:
      'M50 6a9 10 0 0 1 9 10l3 4-4 1c0 4-2 6-4 6l3 8c6 6 8 14 5 22l-3 14 4 20-5 42-1 40 8 4-16 0' +
      '-1-44-4-40 4-22-3-22c-3-10 0-18 6-22l1-6c-6-2-9-8-9-13a9 10 0 0 1 9-10z',
  };

  function reduzir(fonte: CanvasImageSource, w: number, h: number) {
    const k = Math.min(1, MAX / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    c.getContext('2d')!.drawImage(fonte, 0, 0, c.width, c.height);
    return c;
  }
  async function doArquivo(f: File) {
    const img = await createImageBitmap(f, { imageOrientation: 'from-image' });
    const c = reduzir(img, img.width, img.height);
    img.close();
    return c;
  }

  /* monta a câmera dentro de "onde"; devolve quem desliga */
  function abrir(
    onde: HTMLElement,
    vista: 'frente' | 'lado',
    pronta: (c: HTMLCanvasElement) => void,
  ) {
    onde.innerHTML = `
      <div class="cf-vista">
        <video playsinline muted></video>
        <svg viewBox="0 0 100 200" aria-hidden="true"><path d="${GUIA[vista]}"/></svg>
        <strong id="cfNum" role="timer" aria-live="assertive"></strong>
      </div>
      <p>${vista === 'frente' ? 'De frente, braços um pouco afastados.' : 'Agora de lado, braços soltos.'}
        Toque e vá para o lugar: dispara em 10 s.</p>
      <button class="btn" id="cfTirar" type="button">Começar a contagem</button>
      <div class="row">
        <button class="link" id="cfVirar" type="button">Trocar de câmera</button>
        <label class="link">Escolher do aparelho<input type="file" accept="image/*" id="cfArq" hidden></label>
      </div>`;
    const video = onde.querySelector('video')!;
    const num = onde.querySelector('#cfNum')!;
    let fluxo: MediaStream | null = null,
      relogio: ReturnType<typeof setInterval> | undefined,
      lado = 'user',
      fechado = false;
    const parar = () => {
      clearInterval(relogio);
      fluxo?.getTracks().forEach(t => t.stop());
      fluxo = null;
    };
    async function ligar() {
      parar();
      try {
        const f = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: lado, width: { ideal: 960 }, height: { ideal: 1280 } },
        });
        if (fechado) return f.getTracks().forEach(t => t.stop());
        fluxo = f;
        video.srcObject = f;
        video.classList.toggle('espelho', lado === 'user');
        await video.play();
      } catch (e) {
        Erros.anotar('corpo-foto.camera.ligar', e);
        num.textContent = '';
        onde.querySelector('.cf-vista')!.setAttribute('data-sem', 'Sem câmera: escolha a foto.');
      }
    }
    onde.querySelector<HTMLElement>('#cfTirar')!.onclick = () => {
      if (!fluxo) return;
      let s = 10;
      clearInterval(relogio);
      num.textContent = String(s);
      relogio = setInterval(() => {
        s--;
        num.textContent = String(s || '');
        if (s <= 3 && s > 0) navigator.vibrate?.(60);
        if (s > 0) return;
        const c = reduzir(video, video.videoWidth, video.videoHeight);
        parar();
        pronta(c);
      }, 1000);
    };
    onde.querySelector<HTMLElement>('#cfVirar')!.onclick = () => {
      lado = lado === 'user' ? 'environment' : 'user';
      ligar();
    };
    onde.querySelector<HTMLInputElement>('#cfArq')!.onchange = async (e: Event) => {
      const f = (e.target as HTMLInputElement).files?.[0];
      if (!f) return;
      try {
        const c = await doArquivo(f);
        parar();
        pronta(c);
      } catch (erro) {
        Erros.anotar('corpo-foto.camera.arquivo', erro);
        toast('Não consegui abrir essa foto.');
      }
    };
    ligar();
    return () => {
      fechado = true;
      parar();
    };
  }

  window.CorpoCamera = { abrir };
})();
