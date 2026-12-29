/* QR do treino: desenha e lê, com o mesmo ZXing do código de barras (tudo no aparelho). */
const QrTreino = {
  fluxo: null as MediaStream | null,
  relogio: 0,
  pedido: 0,

  /* o texto é pedido só depois de o leitor carregar: vale o último nome digitado */
  async desenhar(tela: HTMLCanvasElement, texto: () => string) {
    await Leitor.biblioteca();
    const Z = window.ZXing;
    const dicas = new Map([[Z.EncodeHintType.MARGIN, 3]]);
    const m = new Z.QRCodeWriter().encode(texto(), Z.BarcodeFormat.QR_CODE, 0, 0, dicas);
    const lado = m.getWidth(),
      ponto = Math.max(3, Math.floor(600 / lado));
    tela.width = tela.height = lado * ponto;
    const g = tela.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, tela.width, tela.height);
    g.fillStyle = '#000';
    for (let y = 0; y < lado; y++)
      for (let x = 0; x < lado; x++)
        if (m.get(x, y)) g.fillRect(x * ponto, y * ponto, ponto, ponto);
  },

  decodificar(tela: HTMLCanvasElement): string {
    const Z = window.ZXing;
    const dicas = new Map<unknown, unknown>([
      [Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.QR_CODE]],
      [Z.DecodeHintType.TRY_HARDER, true],
    ]);
    try {
      const luz = new Z.HTMLCanvasElementLuminanceSource(tela);
      const bitmap = new Z.BinaryBitmap(new Z.HybridBinarizer(luz));
      return new Z.MultiFormatReader().decode(bitmap, dicas).getText();
    } catch {
      return '';
    }
  },

  async ligar(video: HTMLVideoElement, achou: (texto: string) => void) {
    this.parar();
    const vez = ++this.pedido;
    await Leitor.biblioteca();
    const fluxo = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    });
    /* a tela fechou enquanto a câmera abria */
    if (vez != this.pedido) return fluxo.getTracks().forEach(t => t.stop());
    this.fluxo = fluxo;
    video.srcObject = fluxo;
    video.hidden = false;
    await video.play();
    const olhar = () => {
      this.relogio = setTimeout(() => {
        if (!this.fluxo) return;
        if (!video.isConnected || document.hidden) return this.parar();
        const w = video.videoWidth,
          h = video.videoHeight;
        const texto = w ? this.decodificar(Leitor.desenhar(video, w, h)) : '';
        if (!texto) return olhar();
        this.parar();
        achou(texto);
      }, 250);
    };
    olhar();
  },

  parar() {
    this.pedido++;
    clearTimeout(this.relogio);
    this.fluxo?.getTracks().forEach(t => t.stop());
    this.fluxo = null;
  },

  async deFoto(arquivo: File) {
    await Leitor.biblioteca();
    const imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
    return this.decodificar(Leitor.desenhar(imagem, imagem.width, imagem.height));
  },
};
