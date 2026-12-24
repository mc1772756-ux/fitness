// Aba Exercício sem o Perfil preenchido: aviso com botão para configurar o treino.
(() => {
  const aviso = document.createElement('div');
  aviso.id = 'semPerfil';
  aviso.className = 'note';
  aviso.hidden = true;
  aviso.innerHTML =
    '<h2>Falta configurar seu treino</h2>' +
    '<p>Sem os seus dados, o app mostra só exercícios leves. ' +
    'Responda no Perfil: idade, peso, objetivo e onde você treina.</p>' +
    '<button type="button" class="btn" id="irPerfil">Configurar meu treino</button>';
  document.querySelector('#exercicio > .wrap').prepend(aviso);
  aviso.querySelector('button').onclick = () => {
    location.hash = '#perfil';
    scrollTo(0, 0);
  };
  Design.aoPintar(() => (aviso.hidden = !pf().pend));
})();
