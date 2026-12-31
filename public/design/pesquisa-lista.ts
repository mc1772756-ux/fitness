/* Pesquisa nas listas longas de exercícios: escreve, toca no nome e pronto.
   Fica antes do campo "Escolher…", que continua igual. */
const pesquisaHTML = () =>
  '<div class="pesquisa"><input type="search" placeholder="Pesquisar exercício" ' +
  'aria-label="Pesquisar exercício" autocomplete="off"><ul></ul></div>';
(() => {
  const limpo = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  /* nome, músculos e apelidos: a rosca não traz "bíceps" no nome */
  const palavras = (id: string, nome: string) => {
    const m = EX[id]?.m || '';
    const grupos = [...(HL[id] || '')].map(g => GRUPOS[g]).join(' ');
    const apelidos = [
      /^Rosca/.test(nome) ? 'bíceps' : '',
      /trás dos braços/.test(m) ? 'tríceps' : '',
      /[tgk]/.test(HL[id] || '') ? 'pernas' : '',
    ];
    return limpo(`${nome} ${m} ${grupos} ${apelidos.join(' ')}`);
  };
  const listaDe = (caixa: Element) => caixa.nextElementSibling?.querySelector('select');

  document.addEventListener('input', e => {
    const campo = e.target as HTMLInputElement;
    const caixa = campo.closest?.('.pesquisa');
    const lista = caixa && listaDe(caixa);
    if (!lista) return;
    const termos = limpo(campo.value).split(/\s+/).filter(Boolean);
    const achados = [...lista.options].filter(o => {
      if (!o.value || !termos.length) return false;
      const texto = palavras(o.value, o.text);
      return termos.every(t => texto.includes(t));
    });
    caixa.querySelector('ul')!.innerHTML = achados.length
      ? achados
          .map(o => `<li><button type="button" data-acha="${o.value}">${o.text}</button></li>`)
          .join('')
      : termos.length
        ? '<li class="small dim">Nada encontrado para o seu perfil.</li>'
        : '';
  });

  /* na captura: a tela se redesenha ao escolher, então o clique para aqui */
  document.addEventListener(
    'click',
    e => {
      const botao = (e.target as Element).closest<HTMLElement>('[data-acha]');
      const lista = botao && listaDe(botao.closest('.pesquisa')!);
      if (!lista) return;
      e.stopPropagation();
      lista.value = botao!.dataset.acha!;
      lista.dispatchEvent(new Event('change', { bubbles: true }));
    },
    true,
  );
})();
