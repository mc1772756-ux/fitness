/* Preparo ilustrado: os desenhos só são baixados quando a pessoa abre "Como fazer". */
(() => {
  const ARQUIVOS: any = ['utensilios', 'cenas', 'passos'];
  let carga;

  const baixar = (nome: any) =>
    new Promise((ok, erro) => {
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
    (carga ||= ARQUIVOS.reduce(
      (fila: any, n: any) => fila.then(() => baixar(n)),
      Promise.resolve(),
    ).catch((e: any) => {
      carga = null;
      throw e;
    }));

  const desenhar = (caixa: any) => {
    const { nome, ing, prep } = caixa.dataset;
    const lista = document.createElement('ol');
    lista.className = 'passos';
    for (const { texto, svg } of window.Pratos.passos(prep, ing, nome)) {
      const item = document.createElement('li');
      item.innerHTML = svg;
      item.append(texto);
      lista.append(item);
    }
    caixa.querySelector('.texto-preparo').hidden = true;
    caixa.append(lista);
  };

  /* "toggle" não sobe pela página, por isso é ouvido na descida. */
  document.addEventListener(
    'toggle',
    e => {
      const caixa: any = e.target;
      if (!caixa!.matches?.('details.preparo') || !caixa!.open || caixa!.dataset.pronto) return;
      caixa!.dataset.pronto = '1';
      carregar()
        .then(() => desenhar(caixa))
        .catch(() => delete caixa!.dataset.pronto);
    },
    true,
  );
})();
