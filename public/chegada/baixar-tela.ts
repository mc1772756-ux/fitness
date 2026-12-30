/* Primeira tela de quem abre pelo navegador: pergunta se quer baixar o app e ensina como.
   Aparece uma vez, antes das boas-vindas. Abre assim que chega, antes do resto do app. */
(() => {
  const CHAVE = 'passo-prato-baixar';
  let dlg: HTMLDialogElement | null = null;
  /* o convite do Android pode chegar antes de app/instalar.ts */
  let convite: ConviteInstalar | null = null;
  /* o que abrir ao fechar; só existe quando o app já terminou de chegar */
  let seguir: (() => void) | null = null;

  const instaladoAqui = () =>
    matchMedia('(display-mode:standalone)').matches || !!navigator.standalone;
  const precisa = () =>
    /^https?:$/.test(location.protocol) &&
    !window.claude &&
    !instaladoAqui() &&
    !Guardado.ler(CHAVE);

  /* a mesma conta das boas-vindas: nunca preencheu nem registrou nada */
  const pessoaNova = () => {
    /* armazenamento bloqueado: não dá para saber, então não abre antes do app */
    if (Guardado.ler('passo-prato-v1', 'bloqueado') === 'bloqueado') return false;
    const d = Guardado.lerJson<{ prof?: unknown; docs?: object }>('passo-prato-v1', {});
    return !d.prof && !Object.keys(d.docs || {}).length && !Guardado.ler('passo-prato-bv');
  };
  const iphone = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);

  /* quem fechou antes de o app chegar vê que ele está a caminho */
  function preparando(sim: boolean) {
    const t = document.getElementById('toast');
    if (!t) return;
    if (sim) t.textContent = 'Preparando o app…';
    if (t.textContent === 'Preparando o app…') t.hidden = !sim;
  }

  const q = (s: string) => dlg!.querySelector(s) as HTMLElement;

  function mostrar(titulo: string, onde: string) {
    q('h2').textContent = titulo;
    q('#btTexto').textContent = onde;
    q('#btSim').hidden = true;
    q('#btNao').textContent = 'Continuar no navegador';
  }

  function instruir() {
    const guia = window.BaixarPassos.para(navigator.userAgent, iphone());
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
  function liberou(e: Event) {
    e.preventDefault();
    convite = e as ConviteInstalar;
    if (!dlg?.isConnected) return;
    q('#btSim').textContent = 'Instalar agora';
    q('#btSim').hidden = false;
  }

  async function sim() {
    const c = convite;
    if (!c) return instruir();
    convite = null;
    /* o convite só vale uma vez: a barra de instalar também esquece */
    if (typeof ip !== 'undefined') ip = null;
    c.prompt();
    const r = await c.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (r.outcome === 'accepted') pronto();
    else instruir();
  }

  function fechar() {
    Guardado.gravar(CHAVE, '1');
    /* acabou de responder: a barra de instalar não insiste por uns dias */
    Guardado.gravar('passo-prato-instalar', new Date().toISOString());
    if (typeof barra === 'function') barra();
  }

  function abrir() {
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
      if (seguir) seguir();
      else preparando(true);
    });
    addEventListener('appinstalled', () => dlg?.isConnected && pronto());
    dlg.showModal();
  }

  addEventListener('beforeinstallprompt', liberou);
  if (precisa() && pessoaNova()) abrir();

  window.TelaBaixar = {
    convite: () => convite,
    /* verdadeiro: a tela está na frente e chama "depois" quando fechar */
    antes(depois: () => void) {
      preparando(false);
      seguir = depois;
      if (dlg?.open) return true;
      if (!precisa()) return false;
      abrir();
      return true;
    },
  };
})();
