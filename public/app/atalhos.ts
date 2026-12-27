// Atalhos do ícone (manifest.webmanifest): leva ao botão certo. Fica a um toque, porque o
// navegador só abre a câmera e toca o som depois de um toque da pessoa.
(() => {
  const DESTINOS: Record<string, { aba: string; alvos: string }> = {
    treinar: { aba: 'exercicio', alvos: '#go, #caminhar, #mark' },
    foto: { aba: 'dieta', alvos: '#cam' },
    agua: { aba: 'dieta', alvos: '#wPlus' },
  };
  if (!location.search) return;
  const nome = new URLSearchParams(location.search).get('atalho') || '';
  const destino = DESTINOS[nome];
  if (!destino) return;
  // recarregar a página não repete o atalho
  history.replaceState(null, '', location.pathname + '#' + destino.aba);
  route();
  // espera a tela assentar (a troca de aba volta ao topo no quadro seguinte)
  setTimeout(() => {
    const alvo = document.querySelector<HTMLElement>(destino.alvos);
    if (!alvo) return;
    // o campo da foto é escondido: quem aparece é o botão em volta dele
    const botao = alvo.matches('input') ? alvo.parentElement! : alvo;
    botao.scrollIntoView({ block: 'center' });
    botao.tabIndex = botao.tabIndex < 0 ? 0 : botao.tabIndex;
    botao.focus({ focusVisible: true } as FocusOptions);
  }, 300);
})();
