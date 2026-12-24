// Tela de abertura do app instalado: a marca por menos de um segundo.
(() => {
  if (!matchMedia('(display-mode:standalone)').matches && !navigator.standalone) return;
  const d = document.createElement('div');
  d.id = 'abertura';
  d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<img src="icon-192.png" alt=""><b>Passo e Prato</b>';
  document.body.append(d);
  setTimeout(() => d.remove(), 1100);
})();
