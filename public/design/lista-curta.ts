// Aba Exercício: a lista do dia fica fechada em "Ver os N exercícios".
(() => {
  if (Design.ler('novastelas') == '0') return;
  const lista = $('exList');
  const caixa = document.createElement('details');
  caixa.id = 'verLista';
  const titulo = document.createElement('summary');
  titulo.className = 'ghost';
  lista.before(caixa);
  caixa.append(titulo, lista, $('editar'));
  const contar = () => {
    const n = lista.querySelectorAll(':scope > details[data-ex]').length;
    const texto = n > 1 ? `Ver os ${n} exercícios` : 'Ver o treino';
    if (titulo.textContent !== texto) titulo.textContent = texto;
  };
  new MutationObserver(contar).observe(lista, { childList: true });
  Design.aoPintar(contar);
})();
