// Faixa do alto: o nome da aba (no Início, o dia). Ao descer sai; ao subir volta na cor da aba.
(() => {
  const faixa = document.createElement('p');
  faixa.id = 'topo';
  document.body.append(faixa);
  const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const NOMES: Record<string, string> = {
    exercicio: 'Exercício',
    dieta: 'Dieta',
    dormir: 'Sono',
    perfil: 'Perfil',
    ajustes: 'Ajustes',
    agenda: 'Agenda',
  };
  function pintar() {
    const hoje = new Date();
    faixa.textContent = NOMES[tab] || `${DIAS[hoje.getDay()]}, ${hoje.getDate()}`;
  }
  addEventListener('scroll', () => faixa.classList.toggle('solido', scrollY > 24), {
    passive: true,
  });
  addEventListener('hashchange', () => setTimeout(pintar));
  Design.aoPintar(pintar);
  pintar();
})();
