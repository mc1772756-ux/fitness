/* Pesquisa por nome nas listas longas: escreve, toca no nome e pronto.
   Com "só pesquisa", o campo "Escolher…" fica escondido e "Ver todos" mostra a lista. */
const limpoBusca = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const pesquisaHTML = (texto: string, soPesquisa?: boolean) =>
  `<div class="pesquisa${soPesquisa ? ' so' : ''}"><input type="search" placeholder="${texto}" ` +
  `aria-label="${texto}" autocomplete="off">` +
  (soPesquisa ? '<button type="button" class="link" data-todos>Ver todos</button>' : '') +
  '<ul></ul></div>';
(() => {
  /* nome, músculos e apelidos: a rosca não traz "bíceps" no nome */
  const palavras = (id: string, nome: string) => {
    const m = EX[id]?.m || '';
    const grupos = [...(HL[id] || '')].map(g => GRUPOS[g]).join(' ');
    const apelidos = [
      /^Rosca/.test(nome) ? 'bíceps' : '',
      /trás dos braços/.test(m) ? 'tríceps' : '',
      /[tgk]/.test(HL[id] || '') ? 'pernas' : '',
    ];
    return limpoBusca(`${nome} ${m} ${grupos} ${apelidos.join(' ')}`);
  };
  const listaDe = (caixa: Element) => caixa.nextElementSibling?.querySelector('select');

  function mostrar(caixa: Element, todos: boolean) {
    const lista = listaDe(caixa);
    if (!lista) return;
    const campo = caixa.querySelector('input')!;
    const termos = limpoBusca(campo.value).split(/\s+/).filter(Boolean);
    const achados = [...lista.options].filter(o => {
      if (!o.value || (!termos.length && !todos)) return false;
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
  }

  document.addEventListener('input', e => {
    const caixa = (e.target as Element).closest?.('.pesquisa');
    if (caixa) mostrar(caixa, false);
  });

  /* na captura: a tela se redesenha ao escolher, então o clique para aqui */
  document.addEventListener(
    'click',
    e => {
      const botao = (e.target as Element).closest<HTMLElement>('[data-acha],[data-todos]');
      const caixa = botao?.closest('.pesquisa');
      const lista = caixa && listaDe(caixa);
      if (!lista) return;
      e.stopPropagation();
      if ('todos' in botao!.dataset) {
        const aberta = !!caixa!.querySelector('[data-acha]');
        caixa!.querySelector('input')!.value = '';
        if (aberta) caixa!.querySelector('ul')!.innerHTML = '';
        else mostrar(caixa!, true);
        return;
      }
      lista.value = botao!.dataset.acha!;
      lista.dispatchEvent(new Event('change', { bubbles: true }));
    },
    true,
  );
})();
