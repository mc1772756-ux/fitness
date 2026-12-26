// Aba Exercício sem o Perfil preenchido: aviso com botão para configurar o treino.
(() => {
  const aviso = document.createElement('div');
  aviso.id = 'semPerfil';
  aviso.className = 'note';
  aviso.hidden = true;
  aviso.innerHTML =
    '<h3>Falta configurar seu treino</h3>' +
    '<p>Por enquanto, só exercícios leves.</p>' +
    '<button type="button" class="ghost" id="irPerfil">Configurar meu treino</button>';
  // junto do botão de começar, para aparecer já na primeira tela
  $('exBtns').before(aviso);
  aviso.querySelector('button')!.onclick = () => {
    location.hash = '#perfil';
    scrollTo(0, 0);
  };
  Design.aoPintar(() => (aviso.hidden = !pf().pend));
})();
