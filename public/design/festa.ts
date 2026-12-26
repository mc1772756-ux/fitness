// Comemoração quando a pessoa fecha a semana, bate a maior sequência ou chega a um número redondo de treinos.
(() => {
  const MARCOS = [1, 10, 25, 50, 100, 200, 365];
  const semanas = () => {
    const dias = new Set(treinosFeitos().map(t => segD(t.date!)));
    let maior = 0;
    for (const s of dias) {
      if (dias.has(somaD(s, -7))) continue;
      let n = 1;
      while (dias.has(somaD(s, 7 * n))) n += 1;
      maior = Math.max(maior, n);
    }
    return maior;
  };
  function conquistas() {
    const total = treinosFeitos().length,
      de = segD(today()),
      lista = [];
    for (const m of MARCOS)
      if (total >= m)
        lista.push([
          `t${m}`,
          m == 1 ? 'Primeiro treino!' : `${m} treinos!`,
          'Feito, um dia de cada vez.',
        ]);
    const n = weekPlan().n,
      naSemana = new Set(
        treinosFeitos()
          .filter(t => t.date! >= de && t.date! <= somaD(de, 6))
          .map(t => t.date),
      ).size;
    if (n && naSemana >= n)
      lista.push([`s${de}`, 'Semana fechada!', `${naSemana} de ${n} treinos feitos.`]);
    const r = semanas();
    for (let i = 2; i <= r; i++)
      lista.push([`r${i}`, `Recorde: ${i} semanas!`, 'Sua maior sequência até hoje.']);
    return lista;
  }
  let pronto = false;
  /* a memória cobre o aparelho que não deixa gravar: a festa não se repete */
  const mostradas = new Set();
  const vistas = () => new Set([...mostradas, ...Design.ler('festas').split(',').filter(Boolean)]);
  Design.aoPintar(() => {
    const v = vistas(),
      novas = conquistas().filter(c => !v.has(c[0]));
    const primeira = !pronto && !Design.ler('festas');
    pronto = true;
    if (!novas.length) return;
    for (const c of novas) {
      v.add(c[0]);
      mostradas.add(c[0]);
    }
    Design.gravar('festas', [...v].join(','));
    if (!primeira) esperar(novas.at(-1)!); // o que já existia antes não vira festa
  });
  // Só mostra depois que o treino e a pergunta de como foi saírem da tela
  function esperar(c: string[]) {
    if ($('dlg').open) {
      $('dlg').addEventListener('close', () => setTimeout(() => esperar(c), 200), { once: true });
      return;
    }
    mostrar(c);
  }
  async function imagem([, titulo, frase]: string[]) {
    const t = document.createElement('canvas');
    t.width = t.height = 1080;
    const g = t.getContext('2d');
    g!.fillStyle = '#ff4a1c';
    g!.fillRect(0, 0, 1080, 1080);
    g!.fillStyle = '#0d0f14';
    g!.beginPath();
    g!.moveTo(0, 780);
    g!.lineTo(1080, 640);
    g!.lineTo(1080, 1080);
    g!.lineTo(0, 1080);
    g!.fill();
    g!.textAlign = 'center';
    const escrever = (s: string, y: number, px: number, cor: string) => {
      g!.fillStyle = cor;
      do {
        g!.font = `900 ${px}px Archivo, Arial, sans-serif`;
        px -= 4;
      } while (g!.measureText(s).width > 960);
      g!.fillText(s, 540, y);
    };
    escrever(titulo, 400, 150, '#0d0f14');
    escrever(frase, 500, 56, '#0d0f14');
    escrever('Passo e Prato', 940, 90, '#ffffff');
    return new Promise<Blob | null>(ok => t.toBlob(ok, 'image/png'));
  }
  function mostrar(c: string[]) {
    $('festa')?.remove();
    const d = document.createElement('dialog');
    d.id = 'festa';
    const fitas = Array.from(
      { length: 36 },
      (_, i) =>
        `<i style="left:${(i * 29) % 100}%;background:` +
        `${['#fff', '#0d0f14', '#ffc21a', '#00bd96'][i % 4]};animation-delay:` +
        `${(i % 9) / 10}s"></i>`,
    ).join('');
    d.innerHTML =
      `<div class="fitas" aria-hidden="true">${fitas}</div><h2>${c[1]}</h2><p>${c[2]}</p>` +
      ('<div class="row"><button class="btn" id="festaEnviar">Enviar imagem ' +
        'aos amigos</button><button class="link" id="festaFechar">' +
        'Fechar</button></div>');
    document.body.append(d);
    d.showModal();
    navigator.vibrate?.([80, 60, 160]);
    d.querySelector('#festaFechar')!.onclick = () => d.close();
    d.addEventListener('close', () => d.remove());
    d.querySelector('#festaEnviar')!.onclick = async () => {
      const blob = (await imagem(c))!,
        arq = new File([blob], 'conquista.png', { type: 'image/png' });
      try {
        if (navigator.canShare?.({ files: [arq] })) {
          await navigator.share({ files: [arq] });
          return;
        }
      } catch (e: any) {
        if (e.name == 'AbortError') return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = arq.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
  }
})();
