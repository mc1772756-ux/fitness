// Engrenagem no canto de cima, ao lado da lupa: abre os Ajustes; outro toque volta.
(() => {
  const botao = document.createElement('a');
  botao.id = 'engrenagem';
  botao.href = '#ajustes';
  botao.setAttribute('aria-label', 'Ajustes');
  botao.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/>' +
    '<circle cx="12" cy="12" r="7"/>' +
    '<path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100' +
    'M19.100 4.900 17 7M7 17l-2.100 2.100"/></svg>';
  document.body.append(botao);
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
    location.hash = antes || 'exercicio';
  };
})();
