// Engrenagem no canto de cima, ao lado da lupa: abre os Ajustes; outro toque volta.
(() => {
  const botao = document.createElement('a');
  botao.id = 'engrenagem';
  botao.href = '#ajustes';
  botao.setAttribute('aria-label', 'Ajustes');
  botao.innerHTML = Icones.svg('ajustes');
  document.body.append(botao);
  $('eu').innerHTML = Icones.svg('perfil');
  let antes = location.hash == '#ajustes' ? '' : location.hash;
  addEventListener('hashchange', () => {
    const aqui = location.hash == '#ajustes';
    if (!aqui) antes = location.hash;
    botao.toggleAttribute('aria-current', aqui);
  });
  botao.toggleAttribute('aria-current', location.hash == '#ajustes');
  botao.onclick = e => {
    if (location.hash != '#ajustes') return;
    e.preventDefault();
    location.hash = antes || 'inicio';
  };
})();
