/* Aviso "Tem versão nova": aparece quando a cópia nova já foi baixada para o aparelho (sw.js).
   Não aparece durante treino, cronômetro, janelas abertas ou enquanto a pessoa preenche algo. */
(() => {
  const sw = navigator.serviceWorker;
  if (window.claude?.use || !location.protocol.startsWith('http') || !sw) return;
  // sem cópia antes, é a primeira instalação, não uma versão nova
  let tinhaCopia = !!sw.controller;
  let botao: HTMLButtonElement | null = null;

  const digitando = () => {
    const campo = document.activeElement;
    return !!campo?.matches('textarea, input:not([type=checkbox], [type=radio])') && !!campo.value;
  };
  const ocupado = () =>
    !!document.querySelector('dialog[open]') ||
    !!window.ObjRelogio?.rodando() ||
    digitando() ||
    dirty ||
    !!scan;

  const mostrar = () => {
    botao!.hidden = ocupado();
  };

  function criar() {
    botao = document.createElement('button');
    botao.id = 'versaoNova';
    botao.textContent = 'Tem versão nova, toque para atualizar';
    botao.onclick = () => location.reload();
    document.body.append(botao);
    setInterval(mostrar, 1000);
    mostrar();
  }

  sw.addEventListener('controllerchange', () => {
    if (tinhaCopia && !botao) criar();
    tinhaCopia = true;
  });

  // o app aberto há muito tempo pergunta se o sw.js mudou
  async function conferir() {
    if (document.hidden) return;
    try {
      await (await sw.getRegistration())?.update();
    } catch {
      // sem internet: tenta de novo na próxima vez
    }
  }

  document.addEventListener('visibilitychange', conferir);
  addEventListener('online', conferir);
  setInterval(conferir, 30 * 60 * 1000);
})();
