/* Avisos do download para usar sem internet: a pergunta das músicas e a falta de espaço.
   Um cartão pequeno embaixo; espera a pessoa sair de treino, tutorial ou outra janela. */
window.AvisoBaixar = (() => {
  let caixa: HTMLDivElement | null = null,
    mostrouEspaco = false;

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
      cartao(`Baixar as músicas de caminhada e corrida para ouvir sem internet? São ${mb} MB.`, [
        ['Baixar agora', true],
        ['Agora não', false],
      ]),
    semEspaco(mb: number) {
      if (mostrouEspaco) return;
      mostrouEspaco = true;
      cartao(
        `Falta espaço no celular para usar tudo sem internet. ` +
          `Libere uns ${mb} MB e abra o app de novo.`,
        [['Entendi', true]],
      );
    },
  };
})();
