// Acervo de audiolivros: só abre a partir da caminhada.
const duracao = (s: number) => {
  const m = Math.max(1, Math.round(s / 60));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
};
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const linhaLivro = (nome: string, info: string, botoes: string) =>
  `<div class="livro-linha"><div><span>${nome}</span><small>${info}</small></div>${botoes}</div>`;
const botaoLivro = (texto: string, dados: string, cheio?: boolean) =>
  `<button class="${cheio ? 'btn' : 'ghost'}" ${dados}>${texto}</button>`;

let amostra: HTMLAudioElement | null = null;
function pararAmostra() {
  amostra?.pause();
  amostra = null;
}
$('dlg').addEventListener('close', pararAmostra);

function quadroLivros(titulo: string, corpo: string, voltar: () => void, rotulo: string) {
  pararAmostra();
  $('play').innerHTML =
    '<div class="row" style="justify-content:flex-end">' +
    `<button class="link" id="quit">${rotulo}</button></div>` +
    `<div class="in livros"><h2>${titulo}</h2>${corpo}</div>`;
  if (!$('dlg').open) $('dlg').showModal();
  $('quit').onclick = voltar;
}

function telaLivros(dt: string, min: number) {
  /* a lista chega por último: nos primeiros segundos pode não estar aqui */
  if (!window.ACERVO) return toast('Preparando o app…');
  const { ultimo } = Estante.lido();
  const atual = ultimo ? Estante.livro(ultimo) : undefined;
  let corpo = '<p>Baixe só o que quiser. Depois toca sem internet.</p>';
  if (atual) {
    const { c, s } = Estante.marca(atual[0]);
    corpo +=
      '<b>Continuar ouvindo</b>' +
      linhaLivro(
        esc(atual[1]),
        `capítulo ${c + 1} de ${atual[5].length} · parou em ${relogio(s)}`,
        botaoLivro('Abrir', `data-livro="${atual[0]}"`, true),
      );
  }
  corpo +=
    '<input type="search" id="livroQ" placeholder="Pesquisar livro ou autor" ' +
    'aria-label="Pesquisar livro ou autor" autocomplete="off">' +
    '<p class="small dim" id="livroNada" hidden>Nenhum livro com esse nome.</p>';
  ACERVO.categorias.forEach((nome, i) => {
    const daqui = ACERVO.livros.filter(l => l[3] === i);
    corpo +=
      `<details data-cat><summary><b>${nome}</b> · ${daqui.length}</summary>` +
      daqui
        .map(l => {
          const total = l[5].reduce((n, x) => n + x[2], 0);
          const sotaque = l[4] ? ' · sotaque do Brasil' : '';
          return linhaLivro(
            esc(l[1]),
            `${esc(l[2])} · ${duracao(total)}${sotaque}`,
            botaoLivro('Ver', `data-livro="${l[0]}"`),
          );
        })
        .join('') +
      '</details>';
  });
  quadroLivros('Caminhar com um livro', corpo, () => $('dlg').close(), 'Fechar');
  for (const b of $('play').querySelectorAll<HTMLElement>('[data-livro]'))
    b.onclick = () => telaLivro(dt, min, b.dataset.livro!);
  $('livroQ').oninput = filtrarLivros;
}

/* mostra só os livros cujo título ou autor batem, já abertos */
function filtrarLivros() {
  const termos = limpoBusca($('livroQ').value).split(/\s+/).filter(Boolean);
  let total = 0;
  for (const cat of $('play').querySelectorAll<HTMLDetailsElement>('[data-cat]')) {
    let daqui = 0;
    for (const linha of cat.querySelectorAll<HTMLElement>('.livro-linha')) {
      const texto = limpoBusca(linha.querySelector('div')!.textContent!);
      linha.hidden = !termos.every(t => texto.includes(t));
      if (!linha.hidden) daqui++;
    }
    cat.hidden = !daqui;
    cat.open = !!termos.length && daqui > 0;
    total += daqui;
  }
  $('livroNada').hidden = total > 0;
}

async function telaLivro(dt: string, min: number, id: string) {
  const l = Estante.livro(id)!;
  const marca = Estante.marca(id);
  const tem = await Promise.all(l[5].map((_, c) => Estante.guardado(id, c)));
  const caps = l[5].map(([, nome, seg, kb], c) => {
    const aqui = c === marca.c && marca.s ? ` · parou em ${relogio(marca.s)}` : '';
    const botoes = tem[c]
      ? botaoLivro('Caminhar', `data-ir="${c}"`, c === marca.c) +
        botaoLivro('Apagar', `data-apagar="${c}"`)
      : botaoLivro('Baixar', `data-baixar="${c}"`);
    const mb = Math.max(1, Math.round(kb / 1024));
    return linhaLivro(esc(nome), `${duracao(seg)} · ${mb} MB${aqui}`, botoes);
  });
  quadroLivros(
    esc(l[1]),
    `<p>${esc(l[2])} · leitura voluntária do LibriVox</p>` +
      botaoLivro('Ouvir um trecho', 'id="trecho"') +
      `<div>${caps.join('')}</div>`,
    () => telaLivros(dt, min),
    'Voltar',
  );
  /* o trecho vem da internet, sem guardar, para a pessoa conhecer a voz antes de baixar */
  $('trecho').onclick = () => {
    if (amostra) {
      pararAmostra();
      $('trecho').textContent = 'Ouvir um trecho';
      return;
    }
    amostra = new Audio(Estante.endereco(id, 0));
    amostra.play().catch(() => toast('Não deu para tocar. Confira a internet.'));
    $('trecho').textContent = 'Parar o trecho';
  };
  const cada = (nome: string, fazer: (b: HTMLButtonElement, c: number) => void) => {
    for (const b of $('play').querySelectorAll<HTMLButtonElement>(`[data-${nome}]`))
      b.onclick = () => fazer(b, +b.dataset[nome]!);
  };
  cada('baixar', async (b, c) => {
    b.disabled = true;
    b.textContent = 'Baixando…';
    const ok = await Estante.baixar(id, c);
    if (!ok) toast('Não deu para baixar. Confira a internet e o espaço do aparelho.');
    if ($('dlg').open && b.isConnected) telaLivro(dt, min, id);
  });
  cada('apagar', (b, c) =>
    confirmar(b, 'Apagar mesmo?', async () => {
      await Estante.apagar(id, c);
      if (b.isConnected) telaLivro(dt, min, id);
    }),
  );
  cada('ir', (_, c) => {
    pararAmostra();
    Estante.marcar(id, c, c === marca.c ? marca.s : 0);
    caminhadaGuiada(dt, min, id);
  });
}
