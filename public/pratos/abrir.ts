/* Preparo ilustrado: os desenhos só são baixados quando a pessoa abre "Como fazer". */
(() => {
  const ARQUIVOS = ['utensilios', 'cenas', 'passos'];
  let carga: Promise<unknown> | null;

  const baixar = (nome: string) =>
    new Promise<unknown>((ok, erro) => {
      const s = document.createElement('script');
      s.src = `pratos/${nome}.js`;
      s.onload = ok;
      s.onerror = () => {
        s.remove();
        erro(new Error(nome));
      };
      document.head.appendChild(s);
    });

  /* Em ordem: cada arquivo usa o anterior. Se a rede falhar, tenta de novo na próxima vez. */
  const carregar = () =>
    (carga ||= ARQUIVOS.reduce<Promise<unknown>>(
      (fila, n) => fila.then(() => baixar(n)),
      Promise.resolve(),
    ).catch((e: unknown) => {
      carga = null;
      throw e;
    }));

  const desenhar = (caixa: HTMLElement) => {
    const { nome, ing, prep } = caixa.dataset;
    const lista = document.createElement('ol');
    lista.className = 'passos';
    const passos = window.Pratos.passos(prep, ing, nome);
    for (const { texto, svg } of passos) {
      const item = document.createElement('li');
      item.innerHTML = svg;
      item.append(texto);
      lista.append(item);
    }
    caixa.querySelector('.texto-preparo')!.hidden = true;
    const cozinhar = document.createElement('button');
    cozinhar.type = 'button';
    cozinhar.className = 'ghost abre-cozinha';
    cozinhar.textContent = 'Modo cozinha';
    cozinhar.onclick = e => {
      /* o cardápio trata todo botão dele como "Comi isso" ou "Trocar" */
      e.stopPropagation();
      const ingredientes = caixa.querySelector('summary + p')!.textContent!;
      window.Cozinha.abrir(nome!, passos, ingredientes);
    };
    caixa.append(cozinhar, lista);
  };

  /* "toggle" não sobe pela página, por isso é ouvido na descida. */
  document.addEventListener(
    'toggle',
    e => {
      const caixa = e.target as HTMLElement;
      if (!caixa!.matches?.('details.preparo') || !caixa!.open || caixa!.dataset.pronto) return;
      caixa!.dataset.pronto = '1';
      carregar()
        .then(() => desenhar(caixa))
        .catch(() => delete caixa!.dataset.pronto);
    },
    true,
  );
})();
