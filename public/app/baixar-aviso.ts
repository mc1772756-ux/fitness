/* O toque único do download, só onde o navegador não informa se é Wi-Fi (iPhone e computador).
   Um cartão pequeno embaixo; espera a pessoa sair de treino, tutorial ou outra janela. */
window.AvisoBaixar = (() => {
  let caixa: HTMLDivElement | null = null;

  const livre = async () => {
    while (document.querySelector('dialog[open]')) await new Promise(ok => setTimeout(ok, 2000));
  };

  /* botoes: [texto, valor]; devolve o valor do botão tocado */
  async function cartao(texto: string, botoes: (string | boolean)[][]) {
    await livre();
    caixa?.remove();
    const el = (caixa = document.createElement('div'));
    el.id = 'baixarAviso';
    el.setAttribute('role', 'alert');
    el.append(Object.assign(document.createElement('p'), { textContent: texto }));
    return new Promise(ok => {
      for (const [rotulo, valor] of botoes) {
        const b = Object.assign(document.createElement('button'), {
          type: 'button',
          textContent: rotulo,
        });
        b.onclick = () => {
          el.remove();
          ok(valor);
        };
        el.append(b);
      }
      document.body.append(el);
    });
  }

  return {
    perguntar: (mb: number) =>
      cartao(`No Wi-Fi? Toque para baixar ${mb} MB e usar tudo sem internet.`, [
        ['Baixar', true],
        ['Agora não', false],
      ]),
  };
})();
