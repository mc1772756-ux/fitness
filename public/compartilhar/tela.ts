/* "Compartilhar treino": a porta de entrada para enviar, receber e ver os recebidos. */
function prazoTexto(r: TreinoRecebido) {
  const dias = r.dias.map(d => DS[d]).join(', ');
  if (!r.fim) return `${dias}, sem data para acabar`;
  const [, m, d] = r.fim.split('-');
  return r.fim < today() ? `${dias}, terminou` : `${dias}, até ${d}/${m}`;
}

function abrirCompartilhar() {
  if (!ready()) return;
  const lista = Recebidos.todos();
  const espera = CodigoTreino.ler(Guardado.ler(CHEGOU) || '');
  const recebidos = lista
    .map(
      r =>
        `<div class="item"><span><b>${esc(r.nome || 'Treino recebido')}</b><br>` +
        `<span class="dim">${prazoTexto(r)}</span></span><span class="row">` +
        `<button class="link" data-env="${r.id}">Enviar</button>` +
        `<button class="link" data-tirar="${r.id}">Tirar</button></span></div>`,
    )
    .join('');
  telaTreino(
    'Compartilhar treino',
    (espera ? '<button class="btn" id="ctEspera">Ver o treino que chegou</button>' : '') +
      '<details class="quanto" open><summary><h3>Enviar</h3></summary><div class="row">' +
      '<button class="ghost" data-env="A">Meu treino A</button>' +
      '<button class="ghost" data-env="B">Meu treino B</button>' +
      '<button class="ghost" id="ctMontar">Montar um</button></div></details>' +
      '<details class="quanto"><summary><h3>Receber</h3></summary><div class="row">' +
      '<button class="ghost" id="ctCamera">Ler o QR</button>' +
      '<label class="ghost drop">Ler de uma foto<input type="file" id="ctFoto" accept="image/*">' +
      '</label></div><video id="ctVideo" playsinline muted hidden ' +
      'style="width:100%;border-radius:12px;margin-top:10px"></video>' +
      '<label>Ou cole o link<input id="ctLink" autocomplete="off"></label>' +
      '<button class="ghost" id="ctAbrir">Abrir</button>' +
      '<p id="ctAviso" role="status"></p></details>' +
      (lista.length
        ? `<details class="quanto"><summary><h3>Na sua semana (${lista.length})</h3></summary>` +
          `${recebidos}</details>`
        : ''),
  );
  const abrir = (texto: string) => {
    const lido = CodigoTreino.ler(texto);
    if (lido) return receberTreino(lido, abrirCompartilhar);
    $('ctAviso').textContent = 'Isso não é um treino deste app.';
  };
  const falhou = (e: unknown) => {
    Erros.anotar('compartilhar/tela.camera', e);
    QrTreino.parar();
    if ($('ctAviso')) $('ctAviso').textContent = 'Não consegui ler. Tente uma foto ou o link.';
  };
  $('play')
    .querySelectorAll('[data-env]')
    .forEach(
      b =>
        (b.onclick = () => {
          const v = b.dataset.env!,
            r = Recebidos.achar(v);
          const itens = r ? r.itens : meuTreino(v);
          if (itens.length) mostrarQr(itens, r?.nome || '', abrirCompartilhar);
          else toast('Este treino está vazio.');
        }),
    );
  $('play')
    .querySelectorAll('[data-tirar]')
    .forEach(
      b =>
        (b.onclick = () => {
          const antes = prof?.recebidos;
          Recebidos.tirar(b.dataset.tirar!);
          abrirCompartilhar();
          toast('Treino tirado.', 'Desfazer', () =>
            save('perfil', { ...(prof || {}), recebidos: antes }),
          );
        }),
    );
  $('ctEspera') && ($('ctEspera').onclick = () => abrir(Guardado.ler(CHEGOU) || ''));
  $('ctMontar').onclick = () => montarTreino(abrirCompartilhar);
  $('ctCamera').onclick = () =>
    QrTreino.ligar($('ctVideo') as unknown as HTMLVideoElement, abrir).catch(falhou);
  $('ctFoto').onchange = (e: Event) => {
    const campo = e.target as unknown as HTMLInputElement;
    const arquivo = campo.files![0];
    campo.value = '';
    if (arquivo) QrTreino.deFoto(arquivo).then(abrir).catch(falhou);
  };
  $('ctAbrir').onclick = () => abrir($('ctLink').value);
}

/* aberto por um link de treino: guarda, limpa o endereço e mostra */
function treinoNoLink() {
  if (!location.hash.startsWith('#treino=')) return;
  const texto = location.hash.slice(1);
  history.replaceState(null, '', location.pathname + location.search + '#exercicio');
  route();
  const lido = CodigoTreino.ler(texto);
  if (!lido) return toast('Este link de treino não está completo ou não é deste app.');
  Guardado.gravar(CHEGOU, CodigoTreino.escrever(lido.nome, lido.itens));
  if ($('dlg').open) return toast('Chegou um treino. Abra Compartilhar treino.');
  receberTreino(lido, abrirCompartilhar);
}
$('compartilhar').onclick = abrirCompartilhar;
addEventListener('hashchange', treinoNoLink);
treinoNoLink();
