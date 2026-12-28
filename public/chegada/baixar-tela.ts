/* Primeira tela de quem abre pelo navegador: pergunta se quer baixar o app e ensina como.
   Aparece uma vez, antes das boas-vindas. "ip" e "IOS" vêm de app/instalar.ts. */
(() => {
  const CHAVE = 'passo-prato-baixar';
  let dlg: HTMLDialogElement | null = null;

  const instaladoAqui = () =>
    matchMedia('(display-mode:standalone)').matches || !!navigator.standalone;
  const precisa = () =>
    /^https?:$/.test(location.protocol) &&
    !window.claude &&
    !instaladoAqui() &&
    !Guardado.ler(CHAVE);

  const q = (s: string) => dlg!.querySelector(s) as HTMLElement;

  function mostrar(titulo: string, onde: string) {
    q('h2').textContent = titulo;
    q('#btTexto').textContent = onde;
    q('#btSim').hidden = true;
    q('#btNao').textContent = 'Continuar no navegador';
  }

  function instruir() {
    const guia = window.BaixarPassos.para(navigator.userAgent, IOS());
    mostrar('Siga os passos', guia.onde);
    q('#btPassos').innerHTML = guia.passos
      .map(p => `<li>${p.svg}<span>${p.texto}</span></li>`)
      .join('');
    q('#btPassos').hidden = false;
    q('#btAjuda').innerHTML =
      `<summary>Não achou o botão?</summary>` + guia.ajuda.map(t => `<p>${t}</p>`).join('');
    q('#btAjuda').hidden = !guia.ajuda.length;
  }

  function pronto() {
    mostrar('Pronto, baixado!', 'Abra pelo ícone Passo e Prato na tela do aparelho.');
    q('#btPassos').hidden = true;
    q('#btAjuda').hidden = true;
  }

  /* o navegador liberou a instalação depois dos passos: um toque resolve */
  function liberou() {
    if (!dlg?.isConnected) return;
    q('#btSim').textContent = 'Instalar agora';
    q('#btSim').hidden = false;
  }

  async function sim() {
    if (!ip) return instruir();
    const convite = ip;
    ip = null;
    convite.prompt();
    const r = await convite.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (r.outcome === 'accepted') pronto();
    else instruir();
  }

  function fechar() {
    Guardado.gravar(CHAVE, '1');
    /* acabou de responder: a barra de instalar não insiste por uns dias */
    adia();
    barra();
  }

  window.TelaBaixar = {
    /* verdadeiro: a tela está na frente e chama "depois" quando fechar */
    antes(depois: () => void) {
      if (dlg?.open) return true;
      if (!precisa()) return false;
      dlg = document.createElement('dialog');
      dlg.id = 'baixarTela';
      dlg.setAttribute('aria-labelledby', 'btTitulo');
      dlg.innerHTML =
        `<div class="bt-caixa"><img src="icon-192.png" alt="">` +
        `<h2 id="btTitulo">Quer baixar o app?</h2>` +
        `<p id="btTexto">É grátis, sem loja e sem cadastro. Abre em tela cheia ` +
        `e seus dados ficam só no aparelho.</p>` +
        `<ol id="btPassos" hidden></ol>` +
        `<details id="btAjuda" class="ajuda" hidden></details>` +
        `<button type="button" class="btn" id="btSim">Sim, baixar</button>` +
        `<button type="button" class="link" id="btNao">Agora não</button></div>`;
      document.body.append(dlg);
      q('#btSim').onclick = sim;
      q('#btNao').onclick = () => dlg!.close();
      dlg.addEventListener('close', () => {
        dlg!.remove();
        fechar();
        depois();
      });
      addEventListener('beforeinstallprompt', liberou);
      addEventListener('appinstalled', () => dlg?.isConnected && pronto());
      dlg.showModal();
      return true;
    },
  };
})();
