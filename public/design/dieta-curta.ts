// Dieta mais curta: um botão principal, o resto em "Outras formas", e o prato sem legendas.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const linha = document.querySelector('#dieta .row.modos')!;
  const outros = document.createElement('details');
  outros.id = 'outrosModos';
  outros.innerHTML = '<summary class="ghost">Outras formas</summary><div></div>';
  outros
    .querySelector('div')!
    .append(...[...linha.children].filter(e => !e.classList.contains('btn')));
  linha.append(outros);
  document.documentElement.classList.add('curto');

  // o texto de "Como montar o prato" passa a abrir no "?" do título
  const como = [...document.querySelectorAll('#dieta details.ajuda')].find(d =>
    d.textContent.includes('Como montar o prato'),
  );
  if (como) {
    como.id = 'comoPrato';
    como.open = true;
  }
  // só o prato, sem os textos em volta
  $('plate').setAttribute('viewBox', '90 5 220 220');
})();
