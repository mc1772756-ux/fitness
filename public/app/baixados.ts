/* Ajustes, "Baixado no aparelho": o que já desceu, e o botão de apagar ou baixar de novo.
   A IA tem o botão dela em "Entender melhor" (entende/tela.js). */
(() => {
  const caixa = document.getElementById('baixadosL');
  if (!caixa || !window.Baixar) return;
  const G = window.BaixarGrupos;
  const GRUPOS = [
    { g: 'pacote', nome: 'Vozes, instrumentos, boneco e câmera', mb: 30 },
    { g: 'musicas', nome: 'Músicas de caminhada e corrida', mb: 30 },
  ] as const;
  const ocupado = new Set<string>();

  /* tira o grupo de todos os caches onde ele possa estar */
  async function apagar(g: 'pacote' | 'musicas') {
    G.marcar(g, 'sim');
    const urls = await G[g]();
    for (const url of urls) {
      for (const nome of await caches.keys()) {
        if (!/^passo-prato-(sons|audio|3d|camera)/.test(nome)) continue;
        await (await caches.open(nome)).delete(url, { ignoreSearch: true });
      }
    }
  }

  async function linha({ g, nome, mb }: (typeof GRUPOS)[number]) {
    const urls = await G[g]();
    let tem = 0;
    for (const url of urls) if (await G.guardado(url)) tem++;
    const li = document.createElement('li');
    const texto = document.createElement('span');
    const estado = ocupado.has(g)
      ? 'Baixando…'
      : tem === urls.length
        ? `Baixado (${mb} MB)`
        : G.apagado(g)
          ? 'Apagado'
          : tem
            ? `Baixado ${tem} de ${urls.length}`
            : `Ainda não baixado (${mb} MB)`;
    texto.append(nome, Object.assign(document.createElement('small'), { textContent: estado }));
    const b = Object.assign(document.createElement('button'), {
      type: 'button',
      className: 'ghost',
      textContent: tem && !ocupado.has(g) ? 'Apagar' : 'Baixar',
      disabled: ocupado.has(g),
    });
    b.onclick = async () => {
      ocupado.add(g);
      b.disabled = true;
      try {
        if (b.textContent === 'Apagar') await apagar(g);
        else {
          b.textContent = 'Baixando…';
          await window.Baixar!.agora(g);
        }
      } catch (e) {
        Erros.anotar('app.baixados.botao', e);
      }
      ocupado.delete(g);
      await pintar();
    };
    li.append(texto, b);
    return li;
  }

  let vez = 0;
  async function pintar() {
    const minha = ++vez;
    const linhas = await Promise.all(GRUPOS.map(linha));
    if (minha === vez) caixa!.replaceChildren(...linhas);
  }

  const det = caixa.closest('details')!;
  det.addEventListener('toggle', () => {
    if (det.open) pintar().catch(e => Erros.anotar('app.baixados.pintar', e));
  });
})();
