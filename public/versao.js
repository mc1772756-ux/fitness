/* Aviso "Tem versão nova": compara a versão publicada com a que estava no ar quando o app abriu.
   Não aparece durante treino, cronômetro, janelas abertas ou enquanto a pessoa preenche algo. */
(() => {
  if (window.claude?.use || !location.protocol.startsWith('http')) return;
  let aberta = '';
  let botao = null;

  const ocupado = () =>
    !!document.querySelector('dialog[open]') || !!window.ObjRelogio?.rodando() || dirty || !!scan;

  const mostrar = () => {
    botao.hidden = ocupado();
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

  async function conferir() {
    if (botao || document.hidden) return;
    try {
      const res = await fetch('api/versao', { cache: 'no-store' });
      if (!res.ok) return;
      const { v } = await res.json();
      if (!v) return;
      if (!aberta) aberta = v;
      else if (v !== aberta && !botao) criar();
    } catch {
      // sem internet: tenta de novo na próxima vez
    }
  }

  document.addEventListener('visibilitychange', conferir);
  addEventListener('online', conferir);
  setInterval(conferir, 30 * 60 * 1000);
  conferir();
})();
