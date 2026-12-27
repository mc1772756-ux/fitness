// Imagem para compartilhar. Só treinos, minutos e recordes: peso e saúde nunca entram.
(() => {
  function desenhar(titulo: string, r: MesRetro, frase: string) {
    const t = document.createElement('canvas');
    t.width = t.height = 1080;
    const g = t.getContext('2d')!;
    g.fillStyle = '#ff4a1c';
    g.fillRect(0, 0, 1080, 1080);
    g.fillStyle = '#0d0f14';
    g.fillRect(0, 900, 1080, 180);
    g.textAlign = 'center';
    const fonte = (px: number) => (g.font = `900 ${px}px Archivo, Arial, sans-serif`);
    const escrever = (s: string, y: number, px: number, cor = '#0d0f14') => {
      g.fillStyle = cor;
      do fonte(px--);
      while (g.measureText(s).width > 960);
      g.fillText(s, 540, y);
    };
    escrever(titulo, 150, 90);
    const numeros = [
      [r.treinos, r.treinos == 1 ? 'treino' : 'treinos'],
      [r.minutos, 'minutos'],
      [r.recordes.length, r.recordes.length == 1 ? 'recorde' : 'recordes'],
    ];
    numeros.forEach(([n, nome], i) => {
      escrever(String(n), 310 + i * 160, 130, '#ffffff');
      escrever(String(nome), 360 + i * 160, 44);
    });
    // a frase quebra em linhas
    fonte(44);
    const linhas = [''];
    for (const p of frase.split(' ')) {
      const nova = `${linhas.at(-1)} ${p}`.trim();
      if (g.measureText(nova).width > 940) linhas.push(p);
      else linhas[linhas.length - 1] = nova;
    }
    linhas.forEach((l, i) => escrever(l, 840 + i * 52 - (linhas.length - 1) * 52, 44));
    escrever('Passo e Prato', 1020, 80, '#ffffff');
    return new Promise<Blob | null>(ok => t.toBlob(ok, 'image/png'));
  }

  async function enviar(titulo: string, r: MesRetro, frase: string) {
    const blob = (await desenhar(titulo, r, frase))!;
    const arquivo = new File([blob], 'retrospectiva.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo] });
        return;
      } catch (e: any) {
        if (e.name == 'AbortError') return;
        Erros.anotar('retro/imagem.enviar', e);
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = arquivo.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  window.RetroImagem = { desenhar, enviar };
})();
